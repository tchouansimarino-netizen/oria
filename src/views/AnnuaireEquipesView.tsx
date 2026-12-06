import { useState, type FormEvent } from "react";
import type { Department, RouteId, StudentTeam, UserRole } from "../types/oria";
import { DEPARTMENTS, DIRECTORY_STUDENTS, INITIAL_TEAMS, ORIA_IMAGES } from "../data/oriaData";
import { SafeImage } from "../components/SafeImage";
import { WorkspaceShell } from "../components/WorkspaceShell";

interface AnnuaireEquipesViewProps {
  activeRole: UserRole;
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

export function AnnuaireEquipesView({
  activeRole,
  onNavigate,
  onOpenRoleModal,
}: AnnuaireEquipesViewProps) {
  const [activeTab, setActiveTab] = useState<"annuaire" | "equipes">("annuaire");
  const [dirStep, setDirStep] = useState<1 | 2 | 3>(1);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [selectedFiliere, setSelectedFiliere] = useState<string | null>(null);
  const [deptQuery, setDeptQuery] = useState("");
  const [invited, setInvited] = useState<Record<string, boolean>>(() => {
    try {
      const v = localStorage.getItem("oria_invited");
      return v ? JSON.parse(v) : {};
    } catch {
      return {};
    }
  });

  const [teams, setTeams] = useState<StudentTeam[]>(() => {
    try {
      const v = localStorage.getItem("oria_teams");
      return v ? JSON.parse(v) : INITIAL_TEAMS;
    } catch {
      return INITIAL_TEAMS;
    }
  });

  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [teamName, setTeamName] = useState("");
  const [teamMembers, setTeamMembers] = useState("");
  const [teamProject, setTeamProject] = useState("");
  const [teamProof, setTeamProof] = useState("");
  const [antiFake, setAntiFake] = useState(false);

  const filteredDepts = DEPARTMENTS.filter((d) => {
    const q = deptQuery.trim().toLowerCase();
    return !q || d.code.toLowerCase().includes(q) || d.nom.toLowerCase().includes(q);
  });

  const handleInvite = (studentId: string) => {
    const next = { ...invited, [studentId]: true };
    setInvited(next);
    try {
      localStorage.setItem("oria_invited", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleCreateTeam = (e: FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || !teamMembers.trim() || !teamProject.trim() || !teamProof.trim() || !antiFake) {
      return;
    }
    const nextTeam: StudentTeam = {
      id: "team-" + Date.now(),
      nom: teamName.trim(),
      depts: "Interdisciplinaire IUT",
      membres: teamMembers.trim(),
      projet: teamProject.trim(),
      preuve: teamProof.trim(),
      verifie: false,
    };
    const nextList = [nextTeam, ...teams];
    setTeams(nextList);
    try {
      localStorage.setItem("oria_teams", JSON.stringify(nextList));
    } catch {
      // ignore
    }
    setTeamModalOpen(false);
    setTeamName("");
    setTeamMembers("");
    setTeamProject("");
    setTeamProof("");
    setAntiFake(false);
    setActiveTab("equipes");
  };

  return (
    <WorkspaceShell
      activeRoute="annuaire"
      onNavigate={onNavigate}
      backRoute="dashboard"
      title="Communauté & Équipes"
      subtitle="Annuaire officiel des 13 départements de l'IUT de Douala et portfolios projets"
      activeRole={activeRole}
      onOpenRoleModal={onOpenRoleModal}
      headerAction={
        <button
          type="button"
          onClick={() => setTeamModalOpen(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-accent text-on-accent font-title text-label-sm lg:text-label-lg whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            add
          </span>
          <span>Créer équipe</span>
        </button>
      }
    >
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Espaces communautaires"
        className="bg-surface-container border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-sm flex items-center gap-gutter-sm"
      >
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === "annuaire"}
          onClick={() => setActiveTab("annuaire")}
          className={`flex-1 max-w-xs py-2 rounded-md font-title text-label-lg transition-colors ${
            activeTab === "annuaire"
              ? "bg-primary text-on-primary"
              : "text-on-surface-variant hover:bg-surface-container-low"
          }`}
        >
          13 Départements
        </button>
        <button
          role="tab"
          type="button"
          aria-selected={activeTab === "equipes"}
          onClick={() => setActiveTab("equipes")}
          className={`flex-1 max-w-xs py-2 rounded-md font-title text-label-lg transition-colors ${
            activeTab === "equipes"
              ? "bg-primary text-on-primary"
              : "text-on-surface-variant hover:bg-surface-container-low"
          }`}
        >
          Équipes &amp; Projets
        </button>
      </div>

      <div className="p-gutter-md lg:p-gutter-xl max-w-5xl mx-auto">
        {activeTab === "annuaire" ? (
          <section className="flex flex-col gap-gutter-md">
            <div className="relative">
              <span
                className="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-[18px]"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={deptQuery}
                onChange={(e) => {
                  setDeptQuery(e.target.value);
                  setDirStep(1);
                }}
                placeholder="Rechercher un département (Teco, GLT, GI, GC...)"
                className="w-full rounded-full border border-outline-variant bg-surface-container pl-9 pr-gutter-md py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
              />
            </div>

            {/* Fil d'Ariane 3 étapes */}
            <div className="flex items-center gap-1.5 text-body-sm text-primary font-medium flex-wrap">
              {dirStep === 1 && <span>Étape 1 : Sélectionner un département (13)</span>}
              {dirStep === 2 && selectedDept && (
                <>
                  <button
                    type="button"
                    onClick={() => setDirStep(1)}
                    className="underline hover:text-secondary"
                  >
                    13 Départements
                  </button>
                  <span>›</span>
                  <span>{selectedDept.code} — Choisir filière &amp; niveau</span>
                </>
              )}
              {dirStep === 3 && selectedDept && selectedFiliere && (
                <>
                  <button
                    type="button"
                    onClick={() => setDirStep(1)}
                    className="underline hover:text-secondary"
                  >
                    Départements
                  </button>
                  <span>›</span>
                  <button
                    type="button"
                    onClick={() => setDirStep(2)}
                    className="underline hover:text-secondary"
                  >
                    {selectedDept.code}
                  </button>
                  <span>›</span>
                  <span>{selectedFiliere}</span>
                </>
              )}
            </div>

            {dirStep === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
                {filteredDepts.map((d) => (
                  <button
                    key={d.code}
                    type="button"
                    onClick={() => {
                      setSelectedDept(d);
                      setDirStep(2);
                    }}
                    className="w-full bg-surface-container border border-outline-variant rounded-lg p-gutter-md hover:border-secondary flex items-center justify-between gap-gutter-md text-left transition-colors"
                  >
                    <div className="flex items-center gap-gutter-md min-w-0">
                      <div className="w-12 h-11 rounded-md bg-primary text-on-primary flex items-center justify-center font-title text-label-lg shrink-0">
                        {d.code}
                      </div>
                      <div className="min-w-0">
                        <div className="font-title text-title-md text-primary truncate">{d.nom}</div>
                        <div className="text-body-sm text-on-surface-variant">
                          {d.membres} étudiants • {d.filieres.length} niveaux
                        </div>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-on-surface-variant shrink-0" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                ))}
              </div>
            )}

            {dirStep === 2 && selectedDept && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {selectedDept.filieres.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      setSelectedFiliere(f);
                      setDirStep(3);
                    }}
                    className="w-full bg-surface-container border border-outline-variant rounded-lg p-gutter-md hover:border-secondary flex items-center justify-between text-left transition-colors"
                  >
                    <span className="font-title text-title-md text-primary">{f}</span>
                    <span className="material-symbols-outlined text-on-surface-variant" aria-hidden="true">
                      chevron_right
                    </span>
                  </button>
                ))}
              </div>
            )}

            {dirStep === 3 && selectedFiliere && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {DIRECTORY_STUDENTS.map((st) => {
                  const isInv = !!invited[st.id];
                  return (
                    <div
                      key={st.id}
                      className="bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-sm"
                    >
                      <div>
                        <div className="font-title text-title-md text-primary">{st.nom}</div>
                        <div className="text-body-sm text-on-surface-variant">
                          {selectedFiliere} • {st.role}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleInvite(st.id)}
                        className={`px-3 py-1.5 rounded-full font-title text-label-sm whitespace-nowrap transition-colors ${
                          isInv
                            ? "bg-success-container text-on-success-container"
                            : "bg-secondary text-on-secondary hover:opacity-95"
                        }`}
                      >
                        {isInv ? "Invitation envoyée" : "Inviter"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <section className="flex flex-col gap-gutter-md">
            <div className="p-gutter-md rounded-lg bg-secondary-container text-on-secondary-container text-body-sm">
              Chaque équipe compte <strong>3 à 5 membres</strong> aux rôles complémentaires et doit présenter au moins une{" "}
              <strong>réalisation concrète vérifiable</strong>.
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {teams.map((t) => (
                <article
                  key={t.id}
                  className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden shadow-sm flex flex-col"
                >
                  <SafeImage
                    src={ORIA_IMAGES.teamCollab}
                    alt={`Équipe ${t.nom}`}
                    className="w-full h-40 object-cover"
                    fallbackIcon="groups"
                    fallbackLabel={t.nom}
                  />
                  <div className="p-gutter-md flex flex-col gap-gutter-xs flex-1 justify-between">
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-title text-title-md text-primary">{t.nom}</h3>
                        <span
                          className={`inline-flex items-center gap-1 text-label-sm font-medium shrink-0 ${
                            t.verifie ? "text-success" : "text-warning"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            {t.verifie ? "verified" : "schedule"}
                          </span>
                          <span>{t.verifie ? "Réalisation validée" : "En validation"}</span>
                        </span>
                      </div>
                      <p className="text-body-sm text-secondary font-medium">{t.depts}</p>
                      <p className="text-body-sm text-on-surface">
                        <strong>Projet :</strong> {t.projet}
                      </p>
                      <p className="text-body-sm text-on-surface-variant">
                        <strong>Membres :</strong> {t.membres}
                      </p>
                    </div>
                    <a
                      href={t.preuve}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-label-sm text-secondary underline mt-2 inline-block w-fit"
                    >
                      Voir la preuve vérifiable
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Modal Création d'Équipe */}
      {teamModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-primary/60 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-modal-title"
          onClick={() => setTeamModalOpen(false)}
        >
          <form
            onSubmit={handleCreateTeam}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface-container text-on-surface rounded-xl max-w-md w-full p-gutter-lg shadow-xl border border-outline-variant max-h-[90vh] overflow-y-auto flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between">
              <h2 id="team-modal-title" className="font-headline text-headline-md text-primary">
                Créer un compte Équipe
              </h2>
              <button
                type="button"
                onClick={() => setTeamModalOpen(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full bg-surface-container-low text-primary flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-primary font-medium">Nom de l&apos;équipe *</span>
              <input
                type="text"
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Ex. Douala Digital Labs"
                className="rounded-md border border-outline-variant px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-primary font-medium">
                Membres (3 à 5 étudiants avec rôles) *
              </span>
              <input
                type="text"
                required
                value={teamMembers}
                onChange={(e) => setTeamMembers(e.target.value)}
                placeholder="Ex. Tchamba (Dev), Aïcha (Design), Kevin (Com)"
                className="rounded-md border border-outline-variant px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-primary font-medium">
                Titre de la réalisation concrète obligatoire *
              </span>
              <input
                type="text"
                required
                value={teamProject}
                onChange={(e) => setTeamProject(e.target.value)}
                placeholder="Ex. Application de gestion de campus"
                className="rounded-md border border-outline-variant px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-primary font-medium">
                Preuve vérifiable (URL site déployé, GitHub, démo) *
              </span>
              <input
                type="url"
                required
                value={teamProof}
                onChange={(e) => setTeamProof(e.target.value)}
                placeholder="https://github.com/equipe/projet"
                className="rounded-md border border-outline-variant px-3 py-2 text-body-sm"
              />
            </label>
            <label className="flex items-start gap-2 text-body-sm text-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                required
                checked={antiFake}
                onChange={(e) => setAntiFake(e.target.checked)}
                className="mt-0.5 rounded text-primary"
              />
              <span>
                Je certifie que ce projet est une réalisation authentique de l&apos;équipe (contrôle anti-fictif).
              </span>
            </label>
            <button
              type="submit"
              className="mt-gutter-xs w-full py-2.5 rounded-full bg-accent text-on-accent font-title text-label-lg hover:opacity-95"
            >
              Publier le portfolio d&apos;équipe
            </button>
          </form>
        </div>
      )}
    </WorkspaceShell>
  );
}
