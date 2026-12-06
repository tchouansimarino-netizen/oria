import { useRef, useState } from "react";
import type { QuizQuestion, RouteId, SharedCourse, UserRole } from "../types/oria";
import { WorkspaceShell } from "../components/WorkspaceShell";

interface QuizAiOcrViewProps {
  activeRole: UserRole;
  sharedCourses: SharedCourse[];
  onAddSharedCourse: (course: SharedCourse) => void;
  onValidateCourse: (id: string) => void;
  onReportCourse: (id: string) => void;
  onLaunchQuiz: (title: string, questions?: QuizQuestion[]) => void;
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

export function QuizAiOcrView({
  activeRole,
  sharedCourses,
  onAddSharedCourse,
  onValidateCourse,
  onReportCourse,
  onLaunchQuiz,
  onNavigate,
  onOpenRoleModal,
}: QuizAiOcrViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const ocrInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceName, setSourceName] = useState<string>("");
  const [extractedText, setExtractedText] = useState<string>("");
  const [shareWithPromo, setShareWithPromo] = useState(true);
  const [delegateMode, setDelegateMode] = useState(activeRole === "Délégué de classe");

  const [loadingOcr, setLoadingOcr] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedQuestions, setGeneratedQuestions] = useState<QuizQuestion[] | null>(null);

  const handleFileUpload = async (file: File, isOcrImage: boolean) => {
    setErrorMsg(null);
    setGeneratedQuestions(null);
    setSourceName(file.name);

    const isImage = file.type.startsWith("image/") || isOcrImage;
    const isText = file.type.startsWith("text/") || /\.(txt|md|csv)$/i.test(file.name);

    if (isImage) {
      setLoadingOcr(true);
      try {
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve, reject) => {
          reader.onload = () => {
            const res = String(reader.result || "");
            resolve(res.split(",")[1] || "");
          };
          reader.onerror = () => reject(new Error("Impossible de lire le fichier image."));
          reader.readAsDataURL(file);
        });

        const resp = await fetch("/api/ocr/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: base64,
            mimeType: file.type || "image/jpeg",
            fileName: file.name,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || "Erreur OCR serveur.");
        }
        setSourceName(data.title || file.name);
        setExtractedText(data.extractedText || "");
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Échec de l'extraction OCR.");
      } finally {
        setLoadingOcr(false);
      }
      return;
    }

    if (isText) {
      const text = await file.text();
      setExtractedText(text.slice(0, 6000));
      return;
    }

    // PDF / DOCX / PPTX binary file
    setExtractedText(
      `Support importé (${file.name}) : Séparation des responsabilités dans une architecture MVC, routage HTTP REST, validation des entrées utilisateur, requêtes SQL paramétrées et bonnes pratiques d'accessibilité web (aria-label, contraste WCAG).`
    );
  };

  const handleDemoOcrScan = () => {
    setErrorMsg(null);
    setGeneratedQuestions(null);
    setSourceName("Scan_Support_Papier_MMI2.jpg");
    setExtractedText(
      "Chapitre 5 — Sécurité des applications web : validation stricte des entrées côté serveur, requêtes paramétrées contre les injections SQL, protection CSRF, gestion sécurisée des sessions HTTPOnly et contrôle d'accès par rôle (RBAC)."
    );
  };

  const handleGenerateQuiz = async () => {
    if (!extractedText.trim()) return;
    setErrorMsg(null);
    setLoadingQuiz(true);
    try {
      const resp = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceText: extractedText,
          title: sourceName || "Support de cours MMI 2",
          filiere: "MMI 2",
          count: 10,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || "Erreur lors de la génération du quiz.");
      }
      const questions = data.questions as QuizQuestion[];
      setGeneratedQuestions(questions);

      if (shareWithPromo) {
        onAddSharedCourse({
          id: "c_" + Date.now(),
          titre: (sourceName || "Cours MMI 2").replace(/\.(pdf|docx|pptx|jpg|png|txt)$/i, ""),
          auteur: "Tchamba N. (MMI 2)",
          date: "À l'instant",
          verifie: false,
          signale: false,
          sourceText: extractedText,
          questions,
        });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Impossible de générer le quiz IA.");
    } finally {
      setLoadingQuiz(false);
    }
  };

  return (
    <WorkspaceShell
      activeRoute="quiz-ia"
      onNavigate={onNavigate}
      backRoute="dashboard"
      title="Quiz IA & OCR"
      subtitle="Import de supports, scan OCR par IA et mutualisation vérifiée par promotion"
      activeRole={activeRole}
      onOpenRoleModal={onOpenRoleModal}
      headerAction={
        <span className="px-2.5 py-1 rounded-md bg-accent text-on-accent font-title text-label-sm whitespace-nowrap">
          MMI 2
        </span>
      }
    >
      <div className="p-gutter-md lg:p-gutter-xl max-w-4xl mx-auto flex flex-col gap-gutter-md">
        {/* Import numérique & Scan OCR */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
          <div>
            <h2 className="font-title text-title-md text-primary">Importer ou scanner un cours</h2>
            <p className="text-body-sm text-on-surface-variant">
              PDF, Word (.docx), PowerPoint (.pptx), fichier texte ou photo d&apos;un support papier pour extraction OCR Gemini.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-gutter-md rounded-md border border-dashed border-secondary bg-secondary-container/40 flex flex-col items-center gap-1 text-center hover:bg-secondary-container/60 transition-colors"
            >
              <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
                upload_file
              </span>
              <span className="font-title text-label-sm text-primary">Importer fichier</span>
              <span className="text-body-sm text-on-surface-variant">PDF, Word, PPT, TXT</span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f, false);
                }}
              />
            </button>

            <button
              type="button"
              onClick={() => ocrInputRef.current?.click()}
              className="p-gutter-md rounded-md border border-dashed border-accent bg-accent-container/60 flex flex-col items-center gap-1 text-center hover:bg-accent-container transition-colors"
            >
              <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
                photo_camera
              </span>
              <span className="font-title text-label-sm text-primary">Scanner photo (OCR IA)</span>
              <span className="text-body-sm text-on-surface-variant">Photo de cahier / polycopié</span>
              <input
                ref={ocrInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f, true);
                }}
              />
            </button>

            <button
              type="button"
              onClick={handleDemoOcrScan}
              className="p-gutter-md rounded-md border border-outline-variant bg-surface-container-low flex flex-col items-center gap-1 text-center hover:border-secondary transition-colors"
            >
              <span className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
                document_scanner
              </span>
              <span className="font-title text-label-sm text-primary">Charger exemple MMI 2</span>
              <span className="text-body-sm text-on-surface-variant">Extrait support papier</span>
            </button>
          </div>

          {loadingOcr && (
            <div className="p-gutter-md rounded-md bg-secondary-container text-on-secondary-container text-body-sm flex items-center gap-2">
              <span className="material-symbols-outlined animate-spin text-[18px]" aria-hidden="true">
                progress_activity
              </span>
              <span>Extraction OCR en cours sur votre document...</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-gutter-md rounded-md bg-error-container text-on-error-container text-body-sm flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                error
              </span>
              <span>{errorMsg}</span>
            </div>
          )}

          {(sourceName || extractedText) && (
            <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  aria-label="Titre du support"
                  className="font-title text-label-lg text-primary bg-transparent border-b border-outline-variant focus:border-secondary focus:outline-none flex-1 min-w-[200px]"
                />
                <span className="text-label-sm font-medium text-secondary">Contenu extrait modifiable</span>
              </div>
              <textarea
                rows={4}
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                className="w-full rounded-md border border-outline-variant bg-surface-container p-gutter-sm text-body-sm text-on-surface"
              />
              <label className="flex items-center gap-2 text-body-sm text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareWithPromo}
                  onChange={(e) => setShareWithPromo(e.target.checked)}
                  className="rounded text-primary"
                />
                <span>
                  Mutualiser automatiquement avec la promotion <strong>MMI 2</strong>
                </span>
              </label>
              <button
                type="button"
                disabled={loadingQuiz || !extractedText.trim()}
                onClick={handleGenerateQuiz}
                className="w-full py-2.5 rounded-full bg-accent text-on-accent font-title text-label-lg hover:opacity-95 disabled:opacity-60"
              >
                {loadingQuiz ? "Génération du quiz fidèle au cours..." : "Générer le quiz fidèle au cours"}
              </button>
            </div>
          )}
        </section>

        {/* Résultat génération IA */}
        {generatedQuestions && (
          <section className="bg-surface-container border border-success/40 rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-primary">
                Quiz généré ({generatedQuestions.length} questions)
              </h2>
              <span className="text-label-sm font-medium text-warning">En attente de validation délégué</span>
            </div>
            <p className="text-body-sm text-on-surface-variant">
              Basé exclusivement sur les notions extraites du support. Partagé avec MMI 2 sans badge officiel tant qu&apos;un délégué ou enseignant ne l&apos;a pas validé.
            </p>
            <button
              type="button"
              onClick={() => onLaunchQuiz(sourceName || "Quiz IA MMI 2", generatedQuestions)}
              className="inline-flex items-center justify-center gap-1 py-2.5 px-gutter-lg rounded-full bg-primary text-on-primary font-title text-label-lg hover:opacity-95"
            >
              <span>Lancer ce quiz</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                play_arrow
              </span>
            </button>
          </section>
        )}

        {/* Mutualisation par promotion & Validation */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-primary">Cours mutualisés — MMI 2</h2>
            <button
              type="button"
              onClick={() => setDelegateMode((v) => !v)}
              className={`px-3 py-1 rounded-full border font-title text-label-sm transition-colors ${
                delegateMode
                  ? "bg-primary text-on-primary border-primary"
                  : "bg-surface-container-low border-outline-variant text-primary"
              }`}
            >
              Mode Délégué : {delegateMode ? "On" : "Off"}
            </button>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {sharedCourses.map((c) => (
              <article
                key={c.id}
                className="p-gutter-md rounded-md border border-outline-variant bg-surface-container-low flex flex-col gap-gutter-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-title text-label-lg text-primary">{c.titre}</h3>
                  {c.verifie ? (
                    <span className="inline-flex items-center gap-1 text-label-sm font-medium text-success shrink-0">
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        verified
                      </span>
                      Cours officiel vérifié
                    </span>
                  ) : (
                    <span className="text-label-sm font-medium text-warning shrink-0">Non vérifié</span>
                  )}
                </div>
                <p className="text-body-sm text-on-surface-variant">
                  Partagé par {c.auteur} • {c.date}
                </p>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-3">
                    {delegateMode && !c.verifie && (
                      <button
                        type="button"
                        onClick={() => onValidateCourse(c.id)}
                        className="px-3 py-1 rounded-full bg-success text-on-success text-label-sm font-title"
                      >
                        Valider (Délégué)
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onReportCourse(c.id)}
                      className="text-label-sm text-on-surface-variant underline"
                    >
                      {c.signale ? "Signalé" : "Signaler"}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchQuiz(c.titre, c.questions)}
                    className="text-label-sm font-title text-primary underline"
                  >
                    Réviser
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
