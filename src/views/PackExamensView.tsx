import { useState } from "react";
import type { RouteId, UserRole } from "../types/oria";
import { WorkspaceShell } from "../components/WorkspaceShell";

interface PackExamensViewProps {
  activeRole: UserRole;
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

export function PackExamensView({
  activeRole,
  onNavigate,
  onOpenRoleModal,
}: PackExamensViewProps) {
  const [selectedPlan, setSelectedPlan] = useState<"mensuel" | "semestriel">("mensuel");
  const [subscribed, setSubscribed] = useState(false);

  return (
    <WorkspaceShell
      activeRoute="pack-examens"
      onNavigate={onNavigate}
      backRoute="dashboard"
      title="Pack Examens"
      subtitle="Préparez vos CC et Session Normale avec scans OCR et quiz IA illimités"
      activeRole={activeRole}
      onOpenRoleModal={onOpenRoleModal}
      headerAction={
        <span className="px-2.5 py-1 rounded-md bg-accent text-on-accent font-title text-label-sm whitespace-nowrap">
          Freemium
        </span>
      }
    >
      <div className="p-gutter-md lg:p-gutter-xl max-w-3xl mx-auto flex flex-col gap-gutter-md">
        <section className="bg-primary text-on-primary rounded-xl p-gutter-lg flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-on-primary">
            Préparez vos CC &amp; Session Normale sans limite
          </h2>
          <p className="text-body-sm text-peach">
            Conçu pour les périodes intensives de révision à l&apos;IUT de Douala.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
          <article className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-primary">Accès Gratuit (Inclus)</h3>
                <span className="font-display text-title-md text-primary tabular-nums">0 FCFA</span>
              </div>
              <ul className="flex flex-col gap-2 text-body-sm text-on-surface-variant">
                <li>• Orientation, fiches filières &amp; dress code</li>
                <li>• Annuaire des 13 départements &amp; messagerie</li>
                <li>• Quota de quiz de base &amp; cours mutualisés</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("quiz")}
              className="w-full py-2.5 rounded-full border border-outline-variant text-primary font-title text-label-lg hover:bg-surface-container-low"
            >
              Continuer en accès gratuit
            </button>
          </article>

          <article className="bg-surface-container border-2 border-accent rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-title text-title-md text-primary">Pack Examens Premium</h3>
                <p className="text-body-sm text-on-surface-variant">Scans OCR &amp; quiz IA illimités</p>
              </div>
              <span className="text-label-sm font-semibold text-accent">Recommandé</span>
            </div>

            <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-success text-[18px]" aria-hidden="true">
                  check_circle
                </span>
                Scans OCR papier illimités par caméra
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-success text-[18px]" aria-hidden="true">
                  check_circle
                </span>
                Génération illimitée de quiz IA (20 questions)
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-success text-[18px]" aria-hidden="true">
                  check_circle
                </span>
                Corrections détaillées &amp; statistiques par matière
              </li>
            </ul>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  setSelectedPlan("mensuel");
                  setSubscribed(false);
                }}
                className={`p-gutter-sm rounded-md text-left transition-colors ${
                  selectedPlan === "mensuel"
                    ? "border-2 border-primary bg-primary-container"
                    : "border border-outline-variant bg-surface-container-low"
                }`}
              >
                <div className="font-title text-label-lg text-primary">Mensuel</div>
                <div className="font-display text-title-md text-primary tabular-nums">1 500 FCFA</div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlan("semestriel");
                  setSubscribed(false);
                }}
                className={`p-gutter-sm rounded-md text-left transition-colors ${
                  selectedPlan === "semestriel"
                    ? "border-2 border-primary bg-primary-container"
                    : "border border-outline-variant bg-surface-container-low"
                }`}
              >
                <div className="font-title text-label-lg text-primary">Semestriel</div>
                <div className="font-display text-title-md text-primary tabular-nums">5 000 FCFA</div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSubscribed(true)}
              className="w-full py-3 rounded-full bg-accent text-on-accent font-title text-label-lg hover:opacity-95"
            >
              Souscrire au Pack Examens
            </button>

            {subscribed && (
              <div className="p-gutter-sm rounded-md bg-success-container text-on-success-container text-body-sm text-center flex flex-col gap-1">
                <span>
                  Formule <strong>{selectedPlan}</strong> ({selectedPlan === "mensuel" ? "1 500 FCFA" : "5 000 FCFA"}) sélectionnée — prête pour activation via l&apos;espace de paiement sécurisé.
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate("quiz-ia")}
                  className="font-title underline text-primary"
                >
                  Ouvrir Quiz IA &amp; OCR →
                </button>
              </div>
            )}
          </article>
        </section>
      </div>
    </WorkspaceShell>
  );
}
