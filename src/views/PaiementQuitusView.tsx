import { useState } from "react";
import type { QuitusItem, RouteId, TransactionRecord, UserRole } from "../types/oria";
import { INITIAL_QUITUS, formatFCFA } from "../data/oriaData";
import { WorkspaceShell } from "../components/WorkspaceShell";

interface PaiementQuitusViewProps {
  activeRole: UserRole;
  onAddTransaction: (tx: TransactionRecord) => void;
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

export function PaiementQuitusView({
  activeRole,
  onAddTransaction,
  onNavigate,
  onOpenRoleModal,
}: PaiementQuitusViewProps) {
  const [nom, setNom] = useState("Tchamba");
  const [prenom, setPrenom] = useState("Ngassa");
  const [email, setEmail] = useState("tchamba.ngassa@iut-douala.cm");
  const [dept, setDept] = useState("Teco");
  const [filiere, setFiliere] = useState("MMI 2");

  const [quitus, setQuitus] = useState<QuitusItem[]>(INITIAL_QUITUS);
  const [method, setMethod] = useState("Orange Money");
  const [accept8020, setAccept8020] = useState(false);
  const [mobileStep, setMobileStep] = useState<1 | 2 | 3>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receiptRef, setReceiptRef] = useState<string | null>(null);

  const selectedQuitus = quitus.filter((q) => q.selected);
  const totalAmount = selectedQuitus.reduce((acc, q) => acc + q.montant, 0);

  const handleToggleQuitus = (id: string) => {
    setQuitus((prev) => prev.map((q) => (q.id === id ? { ...q, selected: !q.selected } : q)));
  };

  const handleAddQuitus = () => {
    setQuitus((prev) => [
      ...prev,
      {
        id: "q_" + Date.now(),
        titre: "Quitus carte étudiant & bibliothèque",
        montant: 10000,
        selected: true,
        statut: "Ajouté",
      },
    ]);
  };

  const handlePay = () => {
    setErrorMsg(null);
    if (!nom.trim() || !email.trim() || selectedQuitus.length === 0) {
      setErrorMsg("Veuillez renseigner vos informations et sélectionner au moins un quitus.");
      return;
    }
    if (!accept8020) {
      setErrorMsg("Veuillez cocher la case d'acceptation de la règle 80 % / 20 % avant de continuer.");
      return;
    }
    const newRef = `REF-ORIA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setReceiptRef(newRef);
    setMobileStep(3);
    onAddTransaction({
      ref: newRef,
      montant: totalAmount,
      method,
      statut: "Confirmé",
      student: `${nom} ${prenom} (${filiere})`,
      date: "À l'instant",
      detail: "Les fonds ont été acheminés avec succès vers le compte UBA officiel et le reçu PDF est disponible.",
    });
  };

  return (
    <WorkspaceShell
      activeRoute="paiement"
      onNavigate={onNavigate}
      backRoute="dashboard"
      title="Paiement de la Pension & Quitus"
      subtitle="Règlement multi-quitus sécurisé par compte de cantonnement UBA"
      activeRole={activeRole}
      onOpenRoleModal={onOpenRoleModal}
      headerAction={
        <button
          type="button"
          onClick={() => onNavigate("incidents")}
          className="px-gutter-md py-1.5 rounded-full border border-outline-variant bg-surface-container text-primary font-title text-label-sm lg:text-label-lg hover:bg-surface-container-low whitespace-nowrap"
        >
          Transparence &amp; Incidents
        </button>
      }
    >
      {/* Mobile Stepper */}
      <div className="lg:hidden bg-surface-container border-b border-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between no-print">
        {[
          { step: 1 as const, label: "Infos" },
          { step: 2 as const, label: "Paiement" },
          { step: 3 as const, label: "Reçu" },
        ].map((item, idx) => (
          <div key={item.step} className="flex items-center flex-1 last:flex-none">
            <button
              type="button"
              onClick={() => {
                if (item.step < 3 || receiptRef) setMobileStep(item.step);
              }}
              className={`flex items-center gap-1.5 font-title text-label-sm ${
                mobileStep >= item.step ? "text-primary" : "text-on-surface-variant"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  mobileStep >= item.step
                    ? "bg-secondary text-on-secondary"
                    : "bg-surface-container-high text-primary"
                }`}
              >
                {item.step}
              </span>
              <span>{item.label}</span>
            </button>
            {idx < 2 && <div className="flex-1 h-0.5 bg-outline-variant mx-2" />}
          </div>
        ))}
      </div>

      <div className="p-gutter-md lg:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Colonne gauche : Identification & Quitus (Desktop always visible; Mobile step 1) */}
        <div
          className={`lg:col-span-7 flex flex-col gap-gutter-lg ${
            mobileStep === 1 ? "flex" : "hidden lg:flex"
          } no-print`}
        >
          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-primary">1. Identification de l&apos;étudiant</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-primary font-medium">Nom *</span>
                <input
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  className="rounded-md border border-outline-variant px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-primary font-medium">Prénom *</span>
                <input
                  type="text"
                  value={prenom}
                  onChange={(e) => setPrenom(e.target.value)}
                  className="rounded-md border border-outline-variant px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-label-sm text-primary font-medium">Adresse e-mail *</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-md border border-outline-variant px-3 py-2 text-body-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-primary font-medium">Département</span>
                <select
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="rounded-md border border-outline-variant px-3 py-2 text-body-sm"
                >
                  <option value="Teco">Teco</option>
                  <option value="GLT">GLT</option>
                  <option value="GI">GI</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-primary font-medium">Filière</span>
                <select
                  value={filiere}
                  onChange={(e) => setFiliere(e.target.value)}
                  className="rounded-md border border-outline-variant px-3 py-2 text-body-sm"
                >
                  <option value="MMI 2">MMI 2</option>
                  <option value="GLT 2">GLT 2</option>
                  <option value="GI 2">GI 2</option>
                </select>
              </label>
            </div>
          </section>

          <section className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-primary">2. Quitus à régler</h2>
              <button
                type="button"
                onClick={handleAddQuitus}
                className="text-label-sm font-title text-primary underline"
              >
                + Ajouter un quitus
              </button>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {quitus.map((q) => (
                <label
                  key={q.id}
                  className="flex items-center justify-between p-gutter-sm rounded-md border border-outline-variant bg-surface-container-low cursor-pointer gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={q.selected}
                      onChange={() => handleToggleQuitus(q.id)}
                      className="rounded text-primary"
                    />
                    <div className="min-w-0">
                      <div className="font-title text-label-lg text-primary truncate">{q.titre}</div>
                      <div className="text-body-sm text-on-surface-variant">{q.statut}</div>
                    </div>
                  </div>
                  <span className="font-title text-label-lg text-primary tabular-nums shrink-0">
                    {formatFCFA(q.montant)}
                  </span>
                </label>
              ))}
            </div>
            <div className="lg:hidden p-gutter-sm rounded-md bg-primary-container text-on-primary-container flex items-center justify-between">
              <span className="font-title text-label-lg">Total calculé</span>
              <span className="font-display text-title-md tabular-nums">{formatFCFA(totalAmount)}</span>
            </div>
          </section>

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              if (!nom.trim() || !email.trim() || selectedQuitus.length === 0) {
                setErrorMsg("Veuillez renseigner vos informations et sélectionner au moins un quitus.");
                return;
              }
              setMobileStep(2);
            }}
            className="lg:hidden w-full py-3 rounded-full bg-accent text-on-accent font-title text-label-lg"
          >
            Continuer vers le paiement
          </button>
        </div>

        {/* Colonne droite : Paiement & Reçu (Desktop always visible; Mobile step 2 or 3) */}
        <div
          className={`lg:col-span-5 flex flex-col gap-gutter-lg ${
            mobileStep === 2 || mobileStep === 3 ? "flex" : "hidden lg:flex"
          }`}
        >
          <section
            className={`bg-surface-container border border-outline-variant rounded-lg p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md ${
              mobileStep === 3 ? "hidden lg:flex" : "flex"
            } no-print`}
          >
            <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <span className="font-title text-title-md text-primary">Total à payer</span>
              <span className="font-display text-headline-lg text-primary tabular-nums">
                {formatFCFA(totalAmount)}
              </span>
            </div>
            <p className="text-body-sm text-on-surface-variant -mt-2">
              {selectedQuitus.length} quitus sélectionné(s)
            </p>

            <div className="flex flex-col gap-gutter-xs">
              <span className="text-label-sm text-primary font-medium">Canal de paiement (Zone CEMAC)</span>
              <div className="flex flex-col gap-gutter-xs">
                {["Orange Money", "MTN Mobile Money", "Carte Bancaire (UBA / Visa)"].map((m) => {
                  const active = method === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMethod(m)}
                      className={`p-gutter-sm rounded-md flex items-center justify-between text-left transition-colors ${
                        active
                          ? "border-2 border-secondary bg-secondary-container/40"
                          : "border border-outline-variant bg-surface-container"
                      }`}
                    >
                      <span className="font-title text-label-lg text-primary">{m}</span>
                      <span
                        className={`material-symbols-outlined text-[20px] ${
                          active ? "text-secondary" : "text-on-surface-variant"
                        }`}
                        aria-hidden="true"
                      >
                        {active ? "radio_button_checked" : "radio_button_unchecked"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-gutter-md rounded-md bg-success-container/40 border border-success/30 text-body-sm text-on-surface flex items-start gap-2">
              <span className="material-symbols-outlined text-success text-[20px] shrink-0" aria-hidden="true">
                verified_user
              </span>
              <div>
                <strong className="text-primary">Compte séquestre UBA :</strong> vos fonds sont protégés sur un compte de cantonnement en cas de coupure réseau.
              </div>
            </div>

            <div className="p-gutter-md rounded-md bg-warning-container/60 border border-warning/30 text-body-sm text-on-surface flex flex-col gap-2">
              <strong className="text-primary">Règle 80 % / 20 %</strong>
              <span>
                Restitution de 80 % en cas d&apos;erreur de saisie utilisateur (ex. 80 000 sur 100 000 FCFA). Jamais appliquée aux pannes internes.
              </span>
              <label className="flex items-start gap-2 font-medium text-primary cursor-pointer">
                <input
                  type="checkbox"
                  checked={accept8020}
                  onChange={(e) => {
                    setAccept8020(e.target.checked);
                    setErrorMsg(null);
                  }}
                  className="mt-0.5 rounded text-primary"
                />
                <span>J&apos;accepte explicitement la règle 80 % / 20 %.</span>
              </label>
            </div>

            {errorMsg && (
              <div className="p-gutter-sm rounded-md bg-error-container text-on-error-container text-body-sm">
                {errorMsg}
              </div>
            )}

            <button
              type="button"
              onClick={handlePay}
              className="w-full py-3 rounded-full bg-accent text-on-accent font-title text-label-lg hover:opacity-95"
            >
              Initier le règlement (Démo CEMAC)
            </button>
          </section>

          {/* Reçu PDF Unifié */}
          {receiptRef && (
            <section className="bg-surface-container border border-success/40 rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-success font-title text-label-sm">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check_circle
                  </span>
                  <span>Reçu officiel généré (Démo)</span>
                </span>
                <span className="font-mono text-label-sm text-primary font-semibold tabular-nums">
                  {receiptRef}
                </span>
              </div>

              <div className="border-t border-b border-outline-variant py-gutter-sm flex flex-col gap-1 text-body-sm">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Étudiant :</span>
                  <strong className="text-primary">
                    {nom} {prenom} ({filiere})
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Département :</span>
                  <strong className="text-primary">{dept}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Canal :</span>
                  <strong className="text-primary">{method}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-on-surface-variant">Total réglé :</span>
                  <strong className="text-primary tabular-nums">{formatFCFA(totalAmount)}</strong>
                </div>
              </div>

              <div className="flex flex-col gap-1 text-body-sm text-on-surface">
                {selectedQuitus.map((q) => (
                  <div key={q.id}>
                    • {q.titre} — <strong>{formatFCFA(q.montant)}</strong>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-gutter-sm no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-full bg-primary text-on-primary font-title text-label-lg hover:opacity-95"
                >
                  Imprimer / PDF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReceiptRef(null);
                    setMobileStep(1);
                  }}
                  className="flex-1 py-2.5 rounded-full border border-outline-variant text-primary font-title text-label-lg hover:bg-surface-container-low"
                >
                  Nouveau règlement
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
