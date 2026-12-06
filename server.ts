import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "15mb" }));

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "ORIA IUT de Douala" });
});

app.post("/api/ocr/extract", async (req, res) => {
  try {
    const { imageBase64, mimeType, fileName, rawText } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      fileName?: string;
      rawText?: string;
    };

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Clé API Gemini non configurée côté serveur. Vérifiez le panneau Secrets.",
      });
      return;
    }

    if (imageBase64 && mimeType) {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text:
                "Tu es un assistant OCR académique pour l'IUT de Douala. Extrais fidèlement le contenu pédagogique de ce support de cours (" +
                (fileName || "document") +
                ") en français structuré (titre du chapitre, notions clés et définitions). Réponds en JSON.",
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Titre court du cours ou chapitre." },
              extractedText: {
                type: Type.STRING,
                description: "Synthèse structurée et fidèle des notions extraites du support.",
              },
              topics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Liste de 3 à 5 notions clés identifiées.",
              },
            },
            required: ["title", "extractedText", "topics"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
      return;
    }

    if (rawText && rawText.trim().length > 0) {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents:
          "Tu es un assistant pédagogique pour l'IUT de Douala. Structure fidèlement ce support de cours sans inventer de faits extérieurs :\n\n" +
          rawText.slice(0, 12000),
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              extractedText: { type: Type.STRING },
              topics: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["title", "extractedText", "topics"],
          },
        },
      });
      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json(parsed);
      return;
    }

    res.status(400).json({ error: "Aucun fichier, image ou texte de cours fourni." });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur lors de l'extraction OCR.";
    res.status(500).json({ error: message });
  }
});

app.post("/api/quiz/generate", async (req, res) => {
  try {
    const { sourceText, title, filiere, count } = req.body as {
      sourceText?: string;
      title?: string;
      filiere?: string;
      count?: number;
    };

    if (!sourceText || sourceText.trim().length < 15) {
      res.status(400).json({ error: "Le contenu source du cours est trop court pour générer un quiz." });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Clé API Gemini non configurée côté serveur. Vérifiez le panneau Secrets.",
      });
      return;
    }

    const questionCount = Math.min(Math.max(Number(count) || 10, 4), 20);

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Génère exactement ${questionCount} questions QCM universitaires en français pour la filière ${filiere || "MMI 2"} à l'IUT de Douala, basées STRICTEMENT sur le cours suivant ("${title || "Support de cours"}"):\n\n${sourceText.slice(0, 12000)}`,
      config: {
        systemInstruction:
          "Tu es un enseignant de l'IUT de Douala. Chaque question doit comporter exactement 4 choix distincts (opts), un index de bonne réponse (correct entre 0 et 3), et une explication pédagogique courte (exp) fidèle au texte source.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              q: { type: Type.STRING, description: "Énoncé clair de la question." },
              opts: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactement 4 options de réponse.",
              },
              correct: {
                type: Type.INTEGER,
                description: "Index de la bonne réponse (0, 1, 2 ou 3).",
              },
              exp: {
                type: Type.STRING,
                description: "Explication pédagogique basée sur le cours.",
              },
            },
            required: ["q", "opts", "correct", "exp"],
          },
        },
      },
    });

    const questions = JSON.parse((response.text ?? "[]").trim());
    res.json({ questions, title: title || "Quiz généré par IA" });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur lors de la génération du quiz.";
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== "production") {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`ORIA server running on http://0.0.0.0:${port}`);
  });
}

startServer();
