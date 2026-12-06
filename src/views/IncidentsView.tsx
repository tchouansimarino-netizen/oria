import { useState } from "react";
import type { RouteId, TransactionRecord, UserRole } from "../types/oria";
import { formatFCFA } from "../data/oriaData";
import { WorkspaceShell } from "../components/WorkspaceShell";

interface IncidentsViewProps {
  activeRole: UserRole;
  transactions: TransactionRecord[];
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

export function IncidentsView({
  activeRole,
  transactions,
  onNavigate,
  onOpenRoleModal,
}: IncidentsViewProps) {
  const [diagRef, setDiagRef] = useState("TX-CEMAC-9921");
  const [diagMatch, setDiagMatch] = useState<TransactionRecord | null>(
    transactions.find((t) => t.ref === "TX-CEMAC-9921") || transactions[0] || null
  );
  const [searchedNotFound, setSearchedNotFound] = useState(false);

  const handleDiagnose = () => {
    const query = diagRef.trim().toUpperCase();
    const found = transactions.find((t) => t.ref.toUpperCase() === query);
    if (found) {
      setDiagMatch(found);
      setSearchedNotFound(false);
    } else if (query.includes("8841")) {
      setDiagMatch(transactions[0] || null);
      setSearchedNotFound(false);
    } else {
      setDiagMatch(null);
      setSearchedNotFound(true);
    }
  };

  return (
    <WorkspaceShell
      activeRoute="incidents"
      onNavigate={onNavigate}
      backRoute="paiement"
      title="Transparence & Incidents"
      subtitle="Compte de cantonnement UBA, règle 80 % / 20 % et traçabilité des transactions"
      activeRole={activeRole}
      onOpenRoleModal={onOpenRoleModal}
      headerAction={
        <button
          type="button"
          onClick={() => onNavigate("paiement")}
          className="px-gutter-md py-1.5 rounded-full bg-accent text-on-accent font-title text-label-sm lg:text-label-lg whitespace-nowrap"
        >
          Nouveau paiement
        </button>
      }
    >
      <div className="p-gutter-md lg:p-gutter-xl max-w-3xl mx-auto flex flex-col gap-gutter-md">
        {/* Fonctionnement du Compte de Cantonnement */}
        <section className="bg-primary text-on-primary rounded-xl p-gutter-lg flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-peach text-[22px]" aria-hidden="true">
              shield
            </span>
            <h2 className="font-title text-title-md text-on-primary">
              Compte de cantonnement (Séquestre)
            </h2>
          </div>
          <p className="text-body-sm text-on-primary/90">
            Si une coupure réseau ou une erreur empêche l&apos;acheminement vers le compte UBA officiel, la somme est isolée sur un compte d&apos;attente sécurisé avec traçabilité complète, évitant toute perte sèche.
          </p>
        </section>

        {/* Règle 80 % / 20 % détaillée */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-primary">Règle de restitution 80 % / 20 %</h2>
          <div className="grid grid-cols-3 gap-gutter-sm text-center">
            <div className="p-gutter-sm rounded-md bg-surface-container-low">
              <div className="text-body-sm text-on-surface-variant">Versés</div>
              <div className="font-title text-label-lg text-primary tabular-nums">100 000</div>
            </div>
            <div className="p-gutter-sm rounded-md bg-success-container text-on-success-container">
              <div className="text-body-sm">Restitués (80%)</div>
              <div className="font-title text-label-lg tabular-nums">80 000</div>
            </div>
            <div className="p-gutter-sm rounded-md bg-warning-container text-on-warning-container">
              <div className="text-body-sm">Frais (20%)</div>
              <div className="font-title text-label-lg tabular-nums">20 000</div>
            </div>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Applicable uniquement aux erreurs de saisie imputables à l&apos;utilisateur. Les pannes techniques internes sont prises en charge à 100 % sans retenue.
          </p>
        </section>

        {/* Diagnostic interactif d'incident */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-primary">Diagnostic d&apos;incident</h2>
          <label className="flex flex-col gap-1">
            <span className="text-label-sm text-primary font-medium">Référence de transaction</span>
            <div className="flex gap-gutter-xs">
              <input
                type="text"
                value={diagRef}
                onChange={(e) => setDiagRef(e.target.value)}
                placeholder="Ex. TX-CEMAC-9921"
                className="flex-1 rounded-md border border-outline-variant px-3 py-2 text-body-sm font-mono"
              />
              <button
                type="button"
                onClick={handleDiagnose}
                className="px-gutter-md py-2 rounded-md bg-secondary text-on-secondary font-title text-label-sm hover:opacity-95 whitespace-nowrap"
              >
                Diagnostiquer
              </button>
            </div>
          </label>

          {diagMatch && (
            <div
              className={`p-gutter-sm rounded-md text-body-sm ${
                diagMatch.statut === "Confirmé"
                  ? "bg-success-container text-on-success-container"
                  : "bg-warning-container text-on-warning-container"
              }`}
            >
              <strong>
                Statut :{" "}
                {diagMatch.statut === "Confirmé" ? "Confirmé (UBA)" : "Cantonné (Séquestre UBA)"}
              </strong>{" "}
              — {diagMatch.detail}
            </div>
          )}

          {searchedNotFound && (
            <div className="p-gutter-sm rounded-md bg-warning-container text-on-warning-container text-body-sm">
              <strong>Statut : Cantonné (Séquestre UBA)</strong> — Référence en attente de rapprochement bancaire. Aucun frais retenu : relance automatique en cours.
            </div>
          )}
        </section>

        {/* Historique des transactions */}
        <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-primary">Historique &amp; traçabilité</h2>
          <div className="flex flex-col gap-gutter-xs text-body-sm">
            {transactions.map((tx) => (
              <button
                key={tx.ref}
                type="button"
                onClick={() => {
                  setDiagRef(tx.ref);
                  setDiagMatch(tx);
                  setSearchedNotFound(false);
                }}
                className="p-gutter-sm rounded-md bg-surface-container-low hover:bg-surface-container-high flex items-center justify-between text-left transition-colors"
              >
                <div>
                  <div className="font-semibold font-mono text-primary">{tx.ref}</div>
                  <div className="text-on-surface-variant tabular-nums">
                    {formatFCFA(tx.montant)} • {tx.method} • {tx.date}
                  </div>
                </div>
                <span
                  className={`font-title text-label-sm font-semibold ${
                    tx.statut === "Confirmé" ? "text-success" : "text-warning"
                  }`}
                >
                  {tx.statut}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
