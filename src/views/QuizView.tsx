import { useEffect, useMemo, useState } from "react";
import type { QuizHistoryEntry, QuizQuestion, RouteId, UserRole } from "../types/oria";
import { DEFAULT_QUIZ_QUESTIONS } from "../data/oriaData";
import { WorkspaceShell } from "../components/WorkspaceShell";

interface QuizViewProps {
  activeRole: UserRole;
  activeQuizTitle: string;
  customQuestions: QuizQuestion[] | null;
  quizHistory: QuizHistoryEntry[];
  onRecordScore: (entry: QuizHistoryEntry) => void;
  onClearCustomQuiz: () => void;
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

export function QuizView({
  activeRole,
  activeQuizTitle,
  customQuestions,
  quizHistory,
  onRecordScore,
  onClearCustomQuiz,
  onNavigate,
  onOpenRoleModal,
}: QuizViewProps) {
  const [filiere, setFiliere] = useState("mmi2");
  const [matiere, setMatiere] = useState("web");
  const [chapitre, setChapitre] = useState("ch3");

  const questions = useMemo<QuizQuestion[]>(() => {
    if (customQuestions && customQuestions.length > 0) {
      return customQuestions;
    }
    return Array.from({ length: 20 }, (_, i) => {
      const base = DEFAULT_QUIZ_QUESTIONS[i % DEFAULT_QUIZ_QUESTIONS.length];
      return {
        q: i < DEFAULT_QUIZ_QUESTIONS.length ? base.q : `[Approfondissement ${i + 1}] ${base.q}`,
        opts: base.opts,
        correct: base.correct,
        exp: base.exp,
      };
    });
  }, [customQuestions]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(() =>
    Array(questions.length).fill(null)
  );
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(1185);

  useEffect(() => {
    setCurrentIdx(0);
    setUserAnswers(Array(questions.length).fill(null));
    setSubmitted(false);
    setSecondsLeft(questions.length * 60);
  }, [questions]);

  useEffect(() => {
    if (submitted || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [submitted, secondsLeft]);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIdx];
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const score = questions.reduce((acc, q, idx) => acc + (userAnswers[idx] === q.correct ? 1 : 0), 0);

  const handleNextOrSubmit = () => {
    if (submitted) {
      setSubmitted(false);
      setCurrentIdx(0);
      setUserAnswers(Array(totalQuestions).fill(null));
      setSecondsLeft(totalQuestions * 60);
      return;
    }
    if (currentIdx < totalQuestions - 1) {
      setCurrentIdx((c) => c + 1);
    } else {
      setSubmitted(true);
      const label = customQuestions
        ? activeQuizTitle
        : `${matiere === "web" ? "Dév. Web" : matiere === "info" ? "Infographie" : "Community Mgmt"} • ${chapitre.toUpperCase()}`;
      onRecordScore({
        matiere: label,
        score: `${score}/${totalQuestions}`,
        date: "À l'instant",
      });
    }
  };

  const letters = ["A", "B", "C", "D"];

  return (
    <WorkspaceShell
      activeRoute="quiz"
      onNavigate={onNavigate}
      backRoute="dashboard"
      title="Quiz & Cours"
      subtitle="Navigation en 3 étapes et entraînement chronométré par chapitre"
      activeRole={activeRole}
      onOpenRoleModal={onOpenRoleModal}
      headerAction={
        <button
          type="button"
          onClick={() => onNavigate("quiz-ia")}
          className="px-gutter-md py-2 rounded-full bg-accent text-on-accent font-title text-label-sm lg:text-label-lg whitespace-nowrap"
        >
          Quiz IA &amp; OCR
        </button>
      }
    >
      <div className="p-gutter-md lg:p-gutter-xl max-w-4xl mx-auto flex flex-col gap-gutter-md">
        {customQuestions && (
          <div className="p-gutter-md rounded-lg bg-secondary-container text-on-secondary-container flex flex-wrap items-center justify-between gap-2">
            <div className="text-body-sm">
              <strong>Quiz IA actif :</strong> {activeQuizTitle} ({totalQuestions} questions)
            </div>
            <button
              type="button"
              onClick={onClearCustomQuiz}
              className="text-label-sm font-title underline text-primary"
            >
              Revenir aux quiz par chapitre
            </button>
          </div>
        )}

        {/* Navigation en 3 étapes */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-primary font-medium">1. Département &amp; Filière</span>
              <select
                value={filiere}
                onChange={(e) => setFiliere(e.target.value)}
                className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-sm text-primary"
              >
                <option value="mmi2">Teco — MMI Niveau 2</option>
                <option value="glt2">GLT — Génie Logistique Niveau 2</option>
                <option value="gi2">GI — Génie Logiciel Niveau 2</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-primary font-medium">2. Matière</span>
              <select
                value={matiere}
                onChange={(e) => setMatiere(e.target.value)}
                className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-sm text-primary"
              >
                <option value="web">Développement Web</option>
                <option value="info">Infographie</option>
                <option value="cm">Community Mgmt</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-primary font-medium">3. Chapitre</span>
              <select
                value={chapitre}
                onChange={(e) => setChapitre(e.target.value)}
                className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-body-sm text-primary"
              >
                <option value="ch3">Ch. 3 : Frameworks</option>
                <option value="ch2">Ch. 2 : Architecture</option>
                <option value="ch1">Ch. 1 : Bases HTML/CSS</option>
              </select>
            </label>
          </div>
        </section>

        {/* Zone Quiz Interactif */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-title text-title-md text-primary tabular-nums">
              {submitted
                ? `Résultat final : ${score} / ${totalQuestions}`
                : `Question ${currentIdx + 1} / ${totalQuestions}`}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-container-low text-primary font-title text-label-sm tabular-nums">
              <span className="material-symbols-outlined text-[16px] text-secondary" aria-hidden="true">
                timer
              </span>
              <span>
                {mins}:{secs}
              </span>
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
            <div
              className="h-full bg-success rounded-full transition-all duration-150"
              style={{ width: submitted ? "100%" : `${((currentIdx + 1) / totalQuestions) * 100}%` }}
            />
          </div>

          {!submitted && currentQuestion ? (
            <div className="flex flex-col gap-gutter-md">
              <h2 className="font-title text-title-md text-primary text-balance">{currentQuestion.q}</h2>
              <div className="flex flex-col gap-gutter-sm">
                {currentQuestion.opts.map((opt, idx) => {
                  const selected = userAnswers[currentIdx] === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        const next = [...userAnswers];
                        next[currentIdx] = idx;
                        setUserAnswers(next);
                      }}
                      className={`text-left p-gutter-md rounded-md border flex items-center gap-gutter-sm transition-colors ${
                        selected
                          ? "border-secondary bg-secondary-container"
                          : "border-outline-variant bg-surface-container-low hover:border-primary"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full border flex items-center justify-center font-title text-label-sm shrink-0 ${
                          selected
                            ? "bg-secondary text-on-secondary border-secondary"
                            : "border-outline text-primary"
                        }`}
                      >
                        {letters[idx] || idx + 1}
                      </span>
                      <span className="text-body-md text-on-surface">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              <div className="p-gutter-md rounded-md bg-success-container text-on-success-container flex flex-col gap-1">
                <span className="font-title text-title-md tabular-nums">
                  Score obtenu : {score} / {totalQuestions} ({Math.round((score / totalQuestions) * 100)}%)
                </span>
                <span className="text-body-sm">Correction détaillée des notions clés ci-dessous.</span>
              </div>
              <div className="flex flex-col gap-gutter-sm max-h-80 overflow-y-auto pr-1">
                {questions.map((q, idx) => {
                  const isCorrect = userAnswers[idx] === q.correct;
                  return (
                    <div
                      key={idx}
                      className="p-gutter-sm rounded-md border border-outline-variant bg-surface-container-low text-body-sm"
                    >
                      <p className="font-semibold text-primary">
                        Q{idx + 1}. {q.q}
                      </p>
                      <p className={isCorrect ? "text-success mt-0.5 font-medium" : "text-error mt-0.5 font-medium"}>
                        {isCorrect ? "Bonne réponse" : "Réponse attendue"} : {q.opts[q.correct]}
                      </p>
                      <p className="text-on-surface-variant mt-0.5">{q.exp}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              disabled={submitted || currentIdx === 0}
              onClick={() => setCurrentIdx((c) => Math.max(0, c - 1))}
              className="px-gutter-md py-2.5 rounded-full border border-outline-variant text-primary font-title text-label-lg disabled:bg-surface-container-low disabled:text-on-surface-variant disabled:cursor-not-allowed"
            >
              Précédent
            </button>
            <button
              type="button"
              onClick={handleNextOrSubmit}
              className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-accent text-on-accent font-title text-label-lg hover:opacity-95"
            >
              <span>
                {submitted ? "Recommencer" : currentIdx === totalQuestions - 1 ? "Valider le quiz" : "Suivant"}
              </span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {submitted ? "refresh" : "arrow_forward"}
              </span>
            </button>
          </div>
        </section>

        {/* Historique des résultats */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-primary">Historique des scores</h2>
          <div className="flex flex-col gap-gutter-xs text-body-sm">
            {quizHistory.map((h, i) => (
              <div
                key={`${h.matiere}-${i}`}
                className="flex items-center justify-between p-gutter-sm rounded-md bg-surface-container-low"
              >
                <span className="text-primary font-medium">{h.matiere}</span>
                <span className="font-title text-primary tabular-nums">
                  {h.score} • {h.date}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
