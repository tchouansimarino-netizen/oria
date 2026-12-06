import { useState } from "react";
import type { Formation, RouteId, UserRole } from "../types/oria";
import { CONCOURS_CHECKLIST, DRESS_CODE, FORMATIONS, ORIA_IMAGES } from "../data/oriaData";
import { OriaLogo } from "../components/OriaLogo";
import { SafeImage } from "../components/SafeImage";

interface PortailOrientationViewProps {
  activeRole: UserRole;
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

const ORIENT_STEPS = [
  {
    label: "Étape 1 sur 4 — Série du baccalauréat",
    question: "Quelle est votre série de baccalauréat ?",
    key: "serie" as const,
    options: [
      { value: "scientifique", title: "Série Scientifique (C, D, E, TI)", desc: "Mathématiques, physique, sciences ou informatique." },
      { value: "technique", title: "Série Technique (F, G, STT)", desc: "Électrotechnique, mécanique, gestion ou commerce." },
      { value: "litteraire", title: "Série Littéraire (A1, A2, A4)", desc: "Communication, langues, expression et sciences humaines." },
    ],
  },
  {
    label: "Étape 2 sur 4 — Compétences acquises",
    question: "Quelles compétences maîtrisez-vous déjà le mieux ?",
    key: "competence" as const,
    options: [
      { value: "crea", title: "Création visuelle, rédaction ou web", desc: "Design, réseaux sociaux, montage ou création de sites." },
      { value: "code", title: "Logique, algorithmique & systèmes", desc: "Programmation, dépannage informatique ou mathématiques." },
      { value: "gestion", title: "Organisation, chiffres & négociation", desc: "Comptabilité, commerce, logistique ou gestion de projet." },
    ],
  },
  {
    label: "Étape 3 sur 4 — Centres d'intérêt",
    question: "Quel univers professionnel vous attire le plus ?",
    key: "interet" as const,
    options: [
      { value: "digital", title: "Digital, Médias & Technologies", desc: "Applications web, infographie, innovation numérique." },
      { value: "industrie", title: "Industrie, Énergie & Logistique", desc: "Réseaux électriques, portuaire, transport et production." },
      { value: "business", title: "Commerce, Finance & Entreprise", desc: "Marketing, relation client, comptabilité et management." },
    ],
  },
  {
    label: "Étape 4 sur 4 — Objectif professionnel",
    question: "Quel est votre objectif principal après l'IUT ?",
    key: "objectif" as const,
    options: [
      { value: "insertion", title: "Insertion professionnelle directe", desc: "Entrer rapidement en entreprise après un DUT ou BTS." },
      { value: "entrepreneuriat", title: "Entrepreneuriat & projets", desc: "Créer mon agence, startup ou activité indépendante." },
      { value: "etudes", title: "Poursuite d'études (Licence Pro / Ingénieur)", desc: "Approfondir mon expertise après le cycle DUT." },
    ],
  },
];

export function PortailOrientationView({
  activeRole,
  onNavigate,
  onOpenRoleModal,
}: PortailOrientationViewProps) {
  const [activeCycle, setActiveCycle] = useState<"all" | "DUT" | "BTS" | "LP">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFormation, setSelectedFormation] = useState<Formation | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [orientStep, setOrientStep] = useState(0);
  const [orientAnswers, setOrientAnswers] = useState<{
    serie: string;
    competence: string;
    interet: string;
    objectif: string;
  }>(() => {
    try {
      const saved = localStorage.getItem("oria_orient_answers");
      return saved
        ? JSON.parse(saved)
        : { serie: "scientifique", competence: "crea", interet: "digital", objectif: "entrepreneuriat" };
    } catch {
      return { serie: "scientifique", competence: "crea", interet: "digital", objectif: "entrepreneuriat" };
    }
  });

  const [checkedState, setCheckedState] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("oria_concours_checklist");
      return saved
        ? JSON.parse(saved)
        : { photos: true, medical: true, bac: true, naissance: false, bicec: false, fiches: false };
    } catch {
      return { photos: true, medical: true, bac: true, naissance: false, bicec: false, fiches: false };
    }
  });
  const [checklistToast, setChecklistToast] = useState<string | null>(null);

  const filteredFormations = FORMATIONS.filter((f) => {
    const matchCycle = activeCycle === "all" || f.cycles.includes(activeCycle);
    const q = searchQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      f.nom.toLowerCase().includes(q) ||
      f.code.toLowerCase().includes(q) ||
      f.departement.toLowerCase().includes(q);
    return matchCycle && matchQ;
  });

  const today = new Date().getDay();
  const activeDay = today >= 1 && today <= 5 ? today : 1;
  const activeDressObj = DRESS_CODE.find((d) => d.dayIndex === activeDay) || DRESS_CODE[0];

  const doneCount = CONCOURS_CHECKLIST.filter((i) => checkedState[i.id]).length;
  const checklistPct = Math.round((doneCount / CONCOURS_CHECKLIST.length) * 100);
  const missingItems = CONCOURS_CHECKLIST.filter((i) => !checkedState[i.id]);

  const handleToggleChecklist = (id: string) => {
    const next = { ...checkedState, [id]: !checkedState[id] };
    setCheckedState(next);
    try {
      localStorage.setItem("oria_concours_checklist", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const handleDownloadChecklist = () => {
    const lines = [
      "ORIA — IUT de Douala | Récapitulatif Dossier Concours d'Entrée",
      `Progression : ${doneCount} / ${CONCOURS_CHECKLIST.length} (${checklistPct}%)`,
      "",
      ...CONCOURS_CHECKLIST.map((item) => `[${checkedState[item.id] ? "OK" : "À FOURNIR"}] ${item.label}`),
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "checklist-concours-iut-douala.txt";
    a.click();
    URL.revokeObjectURL(url);
    setChecklistToast(`Récapitulatif téléchargé (${doneCount}/${CONCOURS_CHECKLIST.length} pièces prêtes).`);
  };

  const updateOrientAnswer = (key: "serie" | "competence" | "interet" | "objectif", value: string) => {
    const next = { ...orientAnswers, [key]: value };
    setOrientAnswers(next);
    try {
      localStorage.setItem("oria_orient_answers", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const getRecommendedFormations = (): Formation[] => {
    let recos = ["mmi", "gi"];
    if (orientAnswers.interet === "industrie") recos = ["glt", "geii"];
    else if (orientAnswers.interet === "business") recos = ["teco", "gcf"];
    else if (orientAnswers.serie === "litteraire") recos = ["mmi", "teco"];
    return recos.map((id) => FORMATIONS.find((f) => f.id === id)).filter((x): x is Formation => Boolean(x));
  };

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Header Institutionnel ORIA IUT */}
      <header className="sticky top-0 z-30 bg-primary text-on-primary border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto px-gutter-md lg:px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-lg">
          <button
            type="button"
            onClick={() => scrollToSection("accueil")}
            className="flex items-center gap-gutter-sm shrink-0 text-left"
          >
            <OriaLogo size={38} dashedInner />
            <span className="font-display text-headline-md text-on-primary tracking-tight whitespace-nowrap">
              ORIA
            </span>
            <span className="px-2 py-0.5 rounded-sm bg-accent text-on-accent font-title text-label-sm font-bold shrink-0">
              IUT
            </span>
          </button>

          <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-gutter-sm lg:gap-gutter-md">
            <button
              type="button"
              onClick={() => scrollToSection("accueil")}
              className="text-on-primary font-title text-label-sm lg:text-label-lg whitespace-nowrap shrink-0 underline underline-offset-4 decoration-accent decoration-2"
            >
              Portail
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("formations")}
              className="text-on-primary/90 hover:text-on-primary font-title text-label-sm lg:text-label-lg whitespace-nowrap shrink-0 transition-colors"
            >
              Formations
            </button>
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="text-on-primary/90 hover:text-on-primary font-title text-label-sm lg:text-label-lg whitespace-nowrap shrink-0 transition-colors"
            >
              Tableau de bord
            </button>
            <button
              type="button"
              onClick={() => onNavigate("quiz")}
              className="text-on-primary/90 hover:text-on-primary font-title text-label-sm lg:text-label-lg whitespace-nowrap shrink-0 transition-colors"
            >
              Quiz &amp; IA
            </button>
            <button
              type="button"
              onClick={() => onNavigate("annuaire")}
              className="text-on-primary/90 hover:text-on-primary font-title text-label-sm lg:text-label-lg whitespace-nowrap shrink-0 transition-colors"
            >
              Communauté
            </button>
            <button
              type="button"
              onClick={() => onNavigate("paiement")}
              className="text-on-primary/90 hover:text-on-primary font-title text-label-sm lg:text-label-lg whitespace-nowrap shrink-0 transition-colors"
            >
              Quitus
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onOpenRoleModal}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-surface-container text-primary font-title text-label-lg hover:bg-peach transition-colors whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                login
              </span>
              <span>{activeRole}</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu mobile"
              className="md:hidden w-10 h-10 rounded-full bg-surface-container/15 text-on-primary flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[22px]">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-on-primary/15 px-gutter-md py-gutter-sm flex flex-col gap-1 bg-primary">
            <button
              type="button"
              onClick={() => onNavigate("dashboard")}
              className="text-left px-3 py-2 rounded-md text-on-primary hover:bg-surface-container/10 font-title text-label-lg"
            >
              Tableau de bord étudiant
            </button>
            <button
              type="button"
              onClick={() => onNavigate("quiz")}
              className="text-left px-3 py-2 rounded-md text-on-primary hover:bg-surface-container/10 font-title text-label-lg"
            >
              Révision &amp; Quiz
            </button>
            <button
              type="button"
              onClick={() => onNavigate("quiz-ia")}
              className="text-left px-3 py-2 rounded-md text-on-primary hover:bg-surface-container/10 font-title text-label-lg"
            >
              Quiz IA &amp; OCR
            </button>
            <button
              type="button"
              onClick={() => onNavigate("annuaire")}
              className="text-left px-3 py-2 rounded-md text-on-primary hover:bg-surface-container/10 font-title text-label-lg"
            >
              Annuaire &amp; Équipes
            </button>
            <button
              type="button"
              onClick={() => onNavigate("paiement")}
              className="text-left px-3 py-2 rounded-md text-on-primary hover:bg-surface-container/10 font-title text-label-lg"
            >
              Paiement des Quitus
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section id="accueil" className="relative bg-primary text-on-primary overflow-hidden">
          <div className="absolute inset-0">
            <SafeImage
              src={ORIA_IMAGES.campusHero}
              alt="Campus de l'Institut Universitaire de Technologie de Douala"
              className="w-full h-full object-cover opacity-35"
              fallbackIcon="account_balance"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/90 via-primary/75 to-primary/65" />
          </div>
          <div className="relative max-w-7xl mx-auto px-gutter-md md:px-gutter-lg xl:px-gutter-xl py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary text-balance">
                ORIA, votre passerelle vers l&apos;excellence à l&apos;IUT de Douala
              </h1>
              <p className="font-quote text-quote-lg text-peach">
                S&apos;informer • S&apos;orienter • Réussir
              </p>
              <p className="text-body-lg text-on-primary/90 max-w-prose text-pretty">
                Portail officiel d&apos;orientation, catalogue des 13 départements, préparation au concours d&apos;entrée et suivi académique unifié pour les futurs bacheliers, parents et étudiants.
              </p>
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                <button
                  type="button"
                  onClick={() => scrollToSection("orientation")}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-accent text-on-accent font-title shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
                >
                  <span className="text-label-lg">Commencer mon orientation</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("dashboard")}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full border border-on-primary/60 text-on-primary font-title hover:bg-surface-container/10 transition-colors whitespace-nowrap"
                >
                  <span className="text-label-lg">Espace Étudiant</span>
                </button>
              </div>
            </div>

            {/* Carte Flottante "Votre parcours, notre priorité" */}
            <div className="lg:col-span-5">
              <article className="bg-surface-container text-on-surface rounded-lg p-gutter-lg shadow-lg border border-outline-variant flex flex-col gap-gutter-md">
                <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
                  <h2 className="font-title text-title-md text-primary">Votre parcours, notre priorité</h2>
                  <span className="text-label-sm font-semibold text-accent">Rentrée 2026</span>
                </header>
                <ul className="flex flex-col gap-gutter-md">
                  <li className="flex items-center gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-success text-[22px] shrink-0"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="text-body-md text-on-surface">
                      Orientation intelligente selon votre série de Bac
                    </span>
                  </li>
                  <li className="flex items-center gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-success text-[22px] shrink-0"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="text-body-md text-on-surface">
                      Fiches officielles DUT, BTS &amp; Licence Pro
                    </span>
                  </li>
                  <li className="flex items-center gap-gutter-sm">
                    <span
                      className="material-symbols-outlined text-success text-[22px] shrink-0"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      check_circle
                    </span>
                    <span className="text-body-md text-on-surface">
                      Checklist concours BICEC &amp; guide vestimentaire
                    </span>
                  </li>
                </ul>
                <footer className="pt-gutter-xs flex items-center justify-between text-body-sm text-on-surface-variant border-t border-outline-variant">
                  <span className="inline-flex items-center gap-1 font-medium text-primary">
                    <span className="material-symbols-outlined text-accent text-[18px]" aria-hidden="true">
                      school
                    </span>
                    IUT de Douala — 13 départements
                  </span>
                  <button
                    type="button"
                    onClick={() => scrollToSection("formations")}
                    className="font-semibold text-secondary hover:underline"
                  >
                    Explorer →
                  </button>
                </footer>
              </article>
            </div>
          </div>
        </section>

        {/* Orientation Intelligente (4 étapes) */}
        <section id="orientation" className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg xl:px-gutter-xl py-section">
          <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg lg:p-gutter-xl shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm">
                <h2 className="font-headline text-headline-lg text-primary">Orientation Intelligente</h2>
                <p className="text-body-md text-on-surface-variant text-pretty">
                  Répondez à 4 questions rapides sur votre baccalauréat, vos acquis et vos ambitions pour découvrir les filières de l&apos;IUT de Douala les plus adaptées à votre profil.
                </p>
              </div>
              <SafeImage
                src={ORIA_IMAGES.studentOrientation}
                alt="Étudiant à l'IUT de Douala utilisant la plateforme d'orientation ORIA"
                className="w-full h-56 lg:h-64 object-cover rounded-lg border border-outline-variant"
                fallbackIcon="explore"
                fallbackLabel="Passerelle Lycée → IUT"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
                  <span className="font-title font-semibold text-primary">
                    {orientStep < ORIENT_STEPS.length
                      ? ORIENT_STEPS[orientStep].label
                      : "Résultat personnalisé — Filières recommandées"}
                  </span>
                  <span className="tabular-nums font-semibold text-secondary">
                    {orientStep < ORIENT_STEPS.length
                      ? `${Math.round(((orientStep + 1) / ORIENT_STEPS.length) * 100)}%`
                      : "100%"}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full transition-all duration-200"
                    style={{
                      width:
                        orientStep < ORIENT_STEPS.length
                          ? `${Math.round(((orientStep + 1) / ORIENT_STEPS.length) * 100)}%`
                          : "100%",
                    }}
                  />
                </div>

                <div className="bg-surface-container-low rounded-lg p-gutter-lg border border-outline-variant min-h-[260px] flex flex-col justify-between gap-gutter-md">
                  {orientStep < ORIENT_STEPS.length ? (
                    <div>
                      <h3 className="font-title text-title-md text-primary mb-gutter-md">
                        {ORIENT_STEPS[orientStep].question}
                      </h3>
                      <div className="grid grid-cols-1 gap-gutter-sm">
                        {ORIENT_STEPS[orientStep].options.map((opt) => {
                          const currentKey = ORIENT_STEPS[orientStep].key;
                          const selected = orientAnswers[currentKey] === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => updateOrientAnswer(currentKey, opt.value)}
                              className={`text-left p-gutter-md rounded-md border transition-colors ${
                                selected
                                  ? "border-accent bg-accent-container"
                                  : "border-outline-variant bg-surface-container hover:border-secondary"
                              }`}
                            >
                              <div className="font-title text-label-lg text-primary">{opt.title}</div>
                              <div className="text-body-sm text-on-surface-variant">{opt.desc}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-gutter-md">
                      <div className="p-gutter-md rounded-md bg-success-container text-on-success-container text-body-sm">
                        <strong>Passerelle Lycée → IUT :</strong> Avec votre profil ({orientAnswers.serie}), vos acquis correspondent directement aux exigences pratiques de ces filières.
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                        {getRecommendedFormations().map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setSelectedFormation(f)}
                            className="p-gutter-md rounded-md bg-surface-container border border-outline-variant hover:border-secondary flex flex-col gap-1 text-left transition-colors"
                          >
                            <span className="font-title text-title-md text-primary">
                              {f.code} — {f.nom}
                            </span>
                            <span className="text-body-sm text-secondary">{f.departement}</span>
                            <span className="text-body-sm text-on-surface-variant">
                              Débouchés : {f.debouches.slice(0, 2).join(", ")}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-gutter-md">
                <button
                  type="button"
                  disabled={orientStep === 0}
                  onClick={() => setOrientStep((s) => Math.max(0, s - 1))}
                  className="px-gutter-md py-2 rounded-full border border-outline-variant text-primary font-title text-label-lg hover:bg-surface-container-low disabled:bg-surface-container-low disabled:text-on-surface-variant disabled:cursor-not-allowed"
                >
                  Précédent
                </button>
                {orientStep < ORIENT_STEPS.length ? (
                  <button
                    type="button"
                    onClick={() => setOrientStep((s) => Math.min(ORIENT_STEPS.length, s + 1))}
                    className="inline-flex items-center gap-gutter-xs px-gutter-lg py-2.5 rounded-full bg-accent text-on-accent font-title text-label-lg hover:opacity-95 whitespace-nowrap"
                  >
                    <span>
                      {orientStep === ORIENT_STEPS.length - 1 ? "Voir mes recommandations" : "Étape suivante"}
                    </span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setOrientStep(0)}
                    className="px-gutter-md py-2 rounded-full border border-outline-variant text-primary font-title text-label-lg hover:bg-surface-container-low"
                  >
                    Recommencer le test
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Catalogue des Formations */}
        <section id="formations" className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg xl:px-gutter-xl pb-section">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-md lg:text-headline-lg text-primary">
                Catalogue des Formations (13 départements)
              </h2>
              <p className="text-body-md text-on-surface-variant">
                Filtrez par cycle (DUT, BTS, Licence Pro) ou recherchez une filière pour consulter ses débouchés et son matériel requis.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div className="relative">
                <span
                  className="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-[18px]"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher MMI, GLT, GI..."
                  className="rounded-full border border-outline-variant bg-surface-container pl-9 pr-gutter-md py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
                />
              </div>
              <div
                role="tablist"
                aria-label="Filtrer par cycle"
                className="inline-flex items-center gap-1 bg-surface-container p-1 rounded-full border border-outline-variant"
              >
                {(["all", "DUT", "BTS", "LP"] as const).map((cycle) => (
                  <button
                    key={cycle}
                    type="button"
                    onClick={() => setActiveCycle(cycle)}
                    className={`px-3 py-1 rounded-full font-title text-label-sm whitespace-nowrap transition-colors ${
                      activeCycle === cycle
                        ? "bg-primary text-on-primary"
                        : "text-on-surface-variant hover:bg-surface-container-low"
                    }`}
                  >
                    {cycle === "all" ? "Tous" : cycle === "LP" ? "Licence Pro" : cycle}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredFormations.length === 0 ? (
            <div className="p-gutter-xl text-center bg-surface-container rounded-lg border border-outline-variant text-on-surface-variant">
              Aucune filière ne correspond à votre recherche.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
              {filteredFormations.map((f) => (
                <article
                  key={f.id}
                  className="h-full bg-surface-container border border-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="px-2.5 py-1 rounded-md bg-primary text-on-primary font-title text-label-sm">
                        {f.code}
                      </span>
                      <span className="text-label-sm text-on-surface-variant font-medium">
                        {f.cycles.join(" · ")}
                      </span>
                    </div>
                    <h3 className="font-title text-title-md text-primary">{f.nom}</h3>
                    <p className="text-body-sm text-secondary font-medium">{f.departement}</p>
                    <p className="text-body-md text-on-surface-variant">{f.presentation}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFormation(f)}
                    className="inline-flex items-center justify-between w-full px-gutter-md py-2 rounded-md bg-surface-container-low text-primary font-title text-label-lg hover:bg-peach transition-colors"
                  >
                    <span>Voir la fiche complète</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Vie de Campus */}
        <section id="campus-life" className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg xl:px-gutter-xl pb-section">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md mb-gutter-lg">
            <div>
              <h2 className="font-headline text-headline-md lg:text-headline-lg text-primary">
                Vie de campus &amp; Infrastructures modernes
              </h2>
              <p className="text-body-md text-on-surface-variant">
                Des laboratoires équipés, une bibliothèque collaborative et une vie associative dynamique au cœur de l&apos;IUT de Douala.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("annuaire")}
              className="inline-flex items-center gap-gutter-xs text-label-lg font-title text-primary hover:underline whitespace-nowrap"
            >
              <span>Découvrir les équipes étudiantes</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
            <article className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden shadow-sm flex flex-col">
              <SafeImage
                src={ORIA_IMAGES.campusLab}
                alt="Laboratoires informatiques et multimédia modernes de l'IUT de Douala"
                className="w-full h-48 object-cover"
                fallbackIcon="computer"
                fallbackLabel="Laboratoires Techniques"
              />
              <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-primary">Laboratoires &amp; Ateliers Techniques</h3>
                <p className="text-body-sm text-on-surface-variant">
                  Postes de travail spécialisés pour les travaux pratiques en MMI, Génie Logiciel, Réseaux et Automatismes.
                </p>
              </div>
            </article>

            <article className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden shadow-sm flex flex-col">
              <SafeImage
                src={ORIA_IMAGES.campusLife}
                alt="Étudiants de l'IUT de Douala échangeant sur le campus"
                className="w-full h-48 object-cover"
                fallbackIcon="groups"
                fallbackLabel="Communauté & Projets"
              />
              <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-primary">Communauté &amp; Projets Interdisciplinaires</h3>
                <p className="text-body-sm text-on-surface-variant">
                  13 départements réunis autour de clubs technologiques, d&apos;équipes projets et d&apos;événements d&apos;intégration.
                </p>
              </div>
            </article>

            <article className="bg-surface-container border border-outline-variant rounded-lg overflow-hidden shadow-sm flex flex-col md:col-span-2 xl:col-span-1">
              <SafeImage
                src={ORIA_IMAGES.campusLibrary}
                alt="Bibliothèque universitaire et espace de révision collaboratif"
                className="w-full h-48 object-cover"
                fallbackIcon="local_library"
                fallbackLabel="Médiathèque IUT"
              />
              <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md text-primary">Espaces de Révision &amp; Médiathèque</h3>
                <p className="text-body-sm text-on-surface-variant">
                  Salles connectées dédiées à la préparation des contrôles continus et aux séances de mentorat entre promotions.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* Checklist Concours & Guide Vestimentaire */}
        <section
          id="concours"
          className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg xl:px-gutter-xl pb-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
        >
          {/* Checklist Concours */}
          <div className="lg:col-span-6 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-primary">Checklist Concours d&apos;Entrée</h2>
                <p className="text-body-sm text-on-surface-variant">
                  Préparez votre dossier complet sans risque de rejet.
                </p>
              </div>
              <span className="font-title text-label-sm font-semibold text-secondary tabular-nums">
                {doneCount} / {CONCOURS_CHECKLIST.length} ({checklistPct}%)
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden">
              <div
                className="h-full bg-success rounded-full transition-all duration-200"
                style={{ width: `${checklistPct}%` }}
              />
            </div>

            <ul className="flex flex-col gap-gutter-sm">
              {CONCOURS_CHECKLIST.map((item) => {
                const checked = !!checkedState[item.id];
                return (
                  <li key={item.id}>
                    <label
                      className={`flex items-center gap-gutter-sm p-gutter-sm rounded-md border cursor-pointer transition-colors ${
                        checked
                          ? "border-success/40 bg-success-container/30"
                          : "border-outline-variant bg-surface-container-low"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleChecklist(item.id)}
                        className="rounded text-success focus:ring-success"
                      />
                      <span className={`text-body-md ${checked ? "line-through text-on-surface-variant" : "text-on-surface"}`}>
                        {item.label}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>

            {missingItems.length === 0 ? (
              <div className="p-gutter-md rounded-md bg-success-container text-on-success-container text-body-sm">
                Dossier complet ! Toutes les pièces officielles sont prêtes pour le dépôt à l&apos;IUT.
              </div>
            ) : (
              <div className="p-gutter-md rounded-md bg-warning-container text-on-warning-container text-body-sm">
                <strong>Pièces manquantes ({missingItems.length}) :</strong>{" "}
                {missingItems.map((m) => m.label).join(" ; ")}.
              </div>
            )}

            {checklistToast && (
              <div className="p-gutter-sm rounded-md bg-secondary-container text-on-secondary-container text-body-sm">
                {checklistToast}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant">
              <span className="text-body-sm text-on-surface-variant">Avancement sauvegardé automatiquement</span>
              <button
                type="button"
                onClick={handleDownloadChecklist}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-secondary text-on-secondary font-title text-label-lg hover:opacity-95 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  download
                </span>
                <span>Télécharger le récapitulatif</span>
              </button>
            </div>
          </div>

          {/* Guide Vestimentaire (5 jours) */}
          <div
            id="dress-code"
            className="lg:col-span-6 bg-surface-container border border-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-md text-primary">Guide Vestimentaire Officiel</h2>
                <p className="text-body-sm text-on-surface-variant">
                  Tenues obligatoires dès l&apos;entrée du campus de l&apos;IUT.
                </p>
              </div>
              <span className="font-title text-label-sm font-semibold text-primary bg-peach px-3 py-1 rounded-md">
                Aujourd&apos;hui : {activeDressObj.jour}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {DRESS_CODE.map((d) => {
                const isToday = d.dayIndex === activeDay;
                return (
                  <div
                    key={d.jour}
                    className={`p-gutter-md rounded-md border flex items-start justify-between gap-gutter-md ${
                      isToday ? "bg-peach border-accent" : "bg-surface-container-low border-outline-variant"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-title text-title-md text-primary">
                          {d.jour} — {d.titre}
                        </span>
                        {isToday && (
                          <span className="text-label-sm font-semibold text-primary underline">Actif</span>
                        )}
                      </div>
                      <p className="text-body-sm text-on-surface mt-0.5">{d.desc}</p>
                    </div>
                    <span className="material-symbols-outlined text-primary text-[22px] shrink-0" aria-hidden="true">
                      checkroom
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="p-gutter-md rounded-md bg-error-container text-on-error-container text-body-sm flex items-start gap-gutter-sm">
              <span className="material-symbols-outlined text-[18px] shrink-0" aria-hidden="true">
                block
              </span>
              <span>
                Interdiction stricte des jeans déchirés (destroy), culottes et tenues négligées dans l&apos;enceinte de l&apos;établissement.
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-primary text-on-primary py-gutter-lg border-t border-outline-variant/20">
        <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md text-body-sm text-on-primary/80">
          <span>© 2026 ORIA — Écosystème Numérique Universitaire • IUT de Douala</span>
          <div className="flex items-center gap-gutter-md">
            <button type="button" onClick={() => onNavigate("dashboard")} className="hover:text-on-primary underline">
              Espace Étudiant
            </button>
            <button type="button" onClick={() => onNavigate("paiement")} className="hover:text-on-primary underline">
              Paiement Quitus
            </button>
          </div>
        </div>
      </footer>

      {/* Modal Détail Filière */}
      {selectedFormation && (
        <div
          className="fixed inset-0 z-50 bg-primary/60 flex items-center justify-center p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-filiere-title"
          onClick={() => setSelectedFormation(null)}
        >
          <div
            className="bg-surface-container text-on-surface rounded-xl max-w-2xl w-full p-gutter-xl shadow-xl border border-outline-variant max-h-[90vh] overflow-y-auto flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-gutter-md border-b border-outline-variant pb-gutter-sm">
              <div>
                <span className="text-label-sm text-secondary font-semibold">
                  {selectedFormation.departement}
                </span>
                <h3 id="modal-filiere-title" className="font-headline text-headline-md text-primary">
                  {selectedFormation.code} — {selectedFormation.nom}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFormation(null)}
                aria-label="Fermer"
                className="w-9 h-9 rounded-full bg-surface-container-low text-primary flex items-center justify-center hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-gutter-md text-body-md">
              <div className="text-label-sm font-semibold text-secondary">
                Cycles disponibles : {selectedFormation.cycles.join(" · ")}
              </div>
              <p className="text-on-surface">{selectedFormation.presentation}</p>
              <div>
                <h4 className="font-title text-title-md text-primary mb-1">Compétences acquises</h4>
                <ul className="list-disc pl-5 text-on-surface-variant">
                  {selectedFormation.competences.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-title text-title-md text-primary mb-1">Débouchés professionnels</h4>
                <p className="text-on-surface-variant">{selectedFormation.debouches.join(" • ")}</p>
              </div>
              <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-title-md text-primary mb-1">Matériel &amp; Logiciels recommandés</h4>
                <p className="text-body-sm text-on-surface mb-1">
                  <strong>Matériel :</strong> {selectedFormation.materiel}
                </p>
                <p className="text-body-sm text-on-surface">
                  <strong>Logiciels :</strong> {selectedFormation.logiciels.join(", ")}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
