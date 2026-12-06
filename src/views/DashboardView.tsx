import { useState } from "react";
import type { QuizHistoryEntry, RouteId, UserRole } from "../types/oria";
import { DRESS_CODE } from "../data/oriaData";
import { WorkspaceShell } from "../components/WorkspaceShell";

interface DashboardViewProps {
  activeRole: UserRole;
  quizHistory: QuizHistoryEntry[];
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

const CHART_DATA: Record<string, { lbl: string; short: string; val: number }[]> = {
  all: [
    { lbl: "Sem. 1", short: "S1", val: 62 },
    { lbl: "Sem. 2", short: "S2", val: 68 },
    { lbl: "Sem. 3", short: "S3", val: 71 },
    { lbl: "Sem. 4", short: "S4", val: 74 },
    { lbl: "Sem. 5", short: "S5", val: 78 },
  ],
  web: [
    { lbl: "Sem. 1", short: "S1", val: 58 },
    { lbl: "Sem. 2", short: "S2", val: 65 },
    { lbl: "Sem. 3", short: "S3", val: 70 },
    { lbl: "Sem. 4", short: "S4", val: 72 },
    { lbl: "Sem. 5", short: "S5", val: 75 },
  ],
  info: [
    { lbl: "Sem. 1", short: "S1", val: 70 },
    { lbl: "Sem. 2", short: "S2", val: 74 },
    { lbl: "Sem. 3", short: "S3", val: 76 },
    { lbl: "Sem. 4", short: "S4", val: 80 },
    { lbl: "Sem. 5", short: "S5", val: 82 },
  ],
  cm: [
    { lbl: "Sem. 1", short: "S1", val: 66 },
    { lbl: "Sem. 2", short: "S2", val: 72 },
    { lbl: "Sem. 3", short: "S3", val: 78 },
    { lbl: "Sem. 4", short: "S4", val: 81 },
    { lbl: "Sem. 5", short: "S5", val: 85 },
  ],
};

export function DashboardView({
  activeRole,
  quizHistory,
  onNavigate,
  onOpenRoleModal,
}: DashboardViewProps) {
  const [chartFilter, setChartFilter] = useState("all");

  const day = new Date().getDay();
  const activeDay = day >= 1 && day <= 5 ? day : 5;
  const dressText = (DRESS_CODE.find((d) => d.dayIndex === activeDay) || DRESS_CODE[4]).short;
  const rows = CHART_DATA[chartFilter] || CHART_DATA.all;

  return (
    <WorkspaceShell
      activeRoute="dashboard"
      onNavigate={onNavigate}
      title="Bonjour, Tchamba !"
      subtitle="Département Techniques Commerciales (Teco) • Filière MMI • Niveau 2"
      activeRole={activeRole}
      onOpenRoleModal={onOpenRoleModal}
      headerAction={
        <button
          type="button"
          onClick={() => onNavigate("pack-examens")}
          className="px-gutter-md py-2 rounded-full bg-accent text-on-accent font-title text-label-lg hover:opacity-95 whitespace-nowrap"
        >
          Pack Examens
        </button>
      }
    >
      <div className="p-gutter-md lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Colonne gauche (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Mobile identity intro */}
          <div className="lg:hidden flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-lg text-primary">Bonjour, Tchamba !</h2>
              <p className="text-body-sm text-on-surface-variant">Département Teco • Filière MMI • Niveau 2</p>
            </div>
            <span className="font-title text-label-sm font-semibold text-secondary">MMI 2</span>
          </div>

          {/* Progression & Dress Code */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            <section className="bg-primary text-on-primary rounded-lg p-gutter-lg flex items-center gap-gutter-lg">
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="40" stroke="#364768" strokeWidth="10" fill="none" />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="#1A78D2"
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray="251.2"
                    strokeDashoffset="55"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute font-display text-headline-md text-on-primary tabular-nums">
                  78%
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-label-sm font-semibold text-peach">En cours · Session 2026</span>
                <h2 className="font-title text-title-md text-on-primary">Prêt pour le CC</h2>
                <p className="text-body-sm text-on-primary/80">+2% cette semaine • {quizHistory.length + 12} quiz complétés</p>
              </div>
            </section>

            <section className="bg-peach text-on-peach rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]" aria-hidden="true">
                  checkroom
                </span>
                <h2 className="font-title text-title-md text-primary">Rappel Dress Code du jour</h2>
              </div>
              <p className="text-body-md text-primary">{dressText}</p>
              <button
                type="button"
                onClick={() => onNavigate("portail")}
                className="text-label-sm font-title text-primary underline text-left w-fit"
              >
                Consulter le guide complet
              </button>
            </section>
          </div>

          {/* Graphique d'évolution des résultats */}
          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-title text-title-md text-primary">Évolution des résultats par matière</h2>
                <p className="text-body-sm text-on-surface-variant">
                  Suivi hebdomadaire des quiz et contrôles continus
                </p>
              </div>
              <select
                value={chartFilter}
                onChange={(e) => setChartFilter(e.target.value)}
                aria-label="Filtrer par matière"
                className="rounded-md border border-outline-variant bg-surface-container-low px-3 py-1.5 text-body-sm text-primary"
              >
                <option value="all">Toutes matières</option>
                <option value="web">Développement Web</option>
                <option value="info">Infographie</option>
                <option value="cm">Community Management</option>
              </select>
            </div>
            <div className="w-full h-44 flex items-end justify-between gap-gutter-sm lg:gap-gutter-lg pt-gutter-md px-gutter-xs lg:px-gutter-md border-b border-outline-variant">
              {rows.map((r) => (
                <div key={r.lbl} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-label-sm font-title text-primary tabular-nums">{r.val}%</span>
                  <div
                    className="w-full max-w-[48px] rounded-t-md bg-secondary transition-all duration-200"
                    style={{ height: `${r.val}%` }}
                  />
                  <span className="text-label-sm text-on-surface-variant pb-1">{r.lbl}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Accès rapides campus */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
            <button
              type="button"
              onClick={() => onNavigate("quiz-ia")}
              className="p-gutter-md rounded-lg bg-surface-container border border-outline-variant hover:border-secondary text-left flex flex-col gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-accent text-[22px]" aria-hidden="true">
                document_scanner
              </span>
              <span className="font-title text-label-lg text-primary">Quiz IA &amp; OCR</span>
              <span className="text-body-sm text-on-surface-variant">Scanner un cours</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("messagerie")}
              className="p-gutter-md rounded-lg bg-surface-container border border-outline-variant hover:border-secondary text-left flex flex-col gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-secondary text-[22px]" aria-hidden="true">
                chat
              </span>
              <span className="font-title text-label-lg text-primary">Messagerie</span>
              <span className="text-body-sm text-on-surface-variant">MMI 2 • 4 non lus</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("reels")}
              className="p-gutter-md rounded-lg bg-surface-container border border-outline-variant hover:border-secondary text-left flex flex-col gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-accent text-[22px]" aria-hidden="true">
                smart_display
              </span>
              <span className="font-title text-label-lg text-primary">Reels Campus</span>
              <span className="text-body-sm text-on-surface-variant">Rattrapage du jour</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("paiement")}
              className="p-gutter-md rounded-lg bg-surface-container border border-outline-variant hover:border-secondary text-left flex flex-col gap-1 transition-colors"
            >
              <span className="material-symbols-outlined text-success text-[22px]" aria-hidden="true">
                payments
              </span>
              <span className="font-title text-label-lg text-primary">Paiement Quitus</span>
              <span className="text-body-sm text-on-surface-variant">Séquestre UBA</span>
            </button>
          </section>
        </div>

        {/* Colonne droite (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-lg">
          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-primary">Notes récentes</h2>
              <span className="text-label-sm text-on-surface-variant">Semestre 3</span>
            </div>
            <div className="flex items-center justify-between p-gutter-sm rounded-md bg-surface-container-low">
              <span className="text-body-md text-primary">Infographie</span>
              <span className="font-display text-title-md text-primary tabular-nums">16/20</span>
            </div>
            <div className="flex items-center justify-between p-gutter-sm rounded-md bg-surface-container-low">
              <span className="text-body-md text-primary">Développement Web</span>
              <span className="font-display text-title-md text-primary tabular-nums">15/20</span>
            </div>
            <div className="flex items-center justify-between p-gutter-sm rounded-md bg-surface-container-low">
              <span className="text-body-md text-primary">Community Mgmt</span>
              <span className="font-display text-title-md text-primary tabular-nums">17/20</span>
            </div>
          </section>

          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-primary">Prochains contrôles (CC)</h2>
            <div className="p-gutter-sm rounded-md bg-warning-container/50 flex items-center justify-between">
              <div>
                <div className="font-title text-label-lg text-primary">CC Développement Web</div>
                <div className="text-body-sm text-on-surface-variant">Jeudi 10 Déc. • Ch. 3</div>
              </div>
              <span className="font-title text-label-sm font-semibold text-on-warning-container tabular-nums">
                J-4
              </span>
            </div>
            <div className="p-gutter-sm rounded-md bg-secondary-container/50 flex items-center justify-between">
              <div>
                <div className="font-title text-label-lg text-primary">CC Infographie</div>
                <div className="text-body-sm text-on-surface-variant">Lundi 14 Déc. • Ch. 1–4</div>
              </div>
              <span className="font-title text-label-sm font-semibold text-on-secondary-container tabular-nums">
                J-8
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("quiz")}
              className="mt-1 w-full py-2 rounded-full bg-primary text-on-primary font-title text-label-lg hover:opacity-95"
            >
              Réviser pour le CC
            </button>
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
