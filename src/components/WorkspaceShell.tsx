import type { ReactNode } from "react";
import type { RouteId, UserRole } from "../types/oria";
import { ORIA_IMAGES } from "../data/oriaData";
import { OriaLogo } from "./OriaLogo";
import { SafeImage } from "./SafeImage";

interface WorkspaceShellProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
  backRoute?: RouteId;
  activeRole: UserRole;
  onOpenRoleModal: () => void;
  children: ReactNode;
}

const SIDEBAR_ITEMS: { id: RouteId; label: string; icon: string }[] = [
  { id: "dashboard", label: "Tableau de bord", icon: "dashboard" },
  { id: "quiz", label: "Révision & Quiz", icon: "quiz" },
  { id: "quiz-ia", label: "Quiz IA & OCR", icon: "document_scanner" },
  { id: "annuaire", label: "Annuaire & Équipes", icon: "groups" },
  { id: "messagerie", label: "Messagerie", icon: "chat" },
  { id: "reels", label: "Reels & Rattrapage", icon: "smart_display" },
  { id: "paiement", label: "Paiement Quitus", icon: "payments" },
  { id: "incidents", label: "Incidents & Séquestre", icon: "security" },
  { id: "pack-examens", label: "Pack Examens", icon: "workspace_premium" },
];

const MOBILE_NAV_ITEMS: { id: RouteId; label: string; icon: string }[] = [
  { id: "dashboard", label: "Accueil", icon: "home" },
  { id: "quiz", label: "Quiz", icon: "quiz" },
  { id: "annuaire", label: "Communauté", icon: "groups" },
  { id: "paiement", label: "Quitus", icon: "payments" },
  { id: "portail", label: "Portail", icon: "explore" },
];

export function WorkspaceShell({
  activeRoute,
  onNavigate,
  title,
  subtitle,
  headerAction,
  backRoute,
  activeRole,
  onOpenRoleModal,
  children,
}: WorkspaceShellProps) {
  return (
    <div className="min-h-screen flex bg-surface text-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-primary text-on-primary min-h-screen p-gutter-lg flex-col justify-between border-r border-outline-variant sticky top-0 h-screen overflow-y-auto no-print">
        <div className="flex flex-col gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigate("portail")}
            className="flex items-center gap-gutter-sm text-left hover:opacity-95 transition-opacity"
          >
            <OriaLogo size={34} />
            <span className="font-display text-headline-md text-on-primary">ORIA</span>
            <span className="px-2 py-0.5 rounded-sm bg-accent text-on-accent font-title text-label-sm font-bold">
              IUT
            </span>
          </button>

          <nav aria-label="Navigation étudiante" className="flex flex-col gap-1">
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-2.5 rounded-md font-title text-label-lg transition-colors text-left whitespace-nowrap ${
                    isActive
                      ? "bg-secondary text-on-secondary"
                      : "text-on-primary/85 hover:bg-surface-container/10"
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onNavigate("portail")}
              className="mt-2 flex items-center gap-gutter-sm px-gutter-md py-2 rounded-md text-peach hover:bg-surface-container/10 font-title text-label-sm text-left whitespace-nowrap border border-on-primary/15"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                explore
              </span>
              <span>Portail d&apos;Orientation</span>
            </button>
          </nav>
        </div>

        <button
          type="button"
          onClick={onOpenRoleModal}
          className="p-gutter-md rounded-lg bg-surface-container/10 hover:bg-surface-container/15 transition-colors flex items-center gap-gutter-sm text-left"
        >
          <SafeImage
            src={ORIA_IMAGES.avatarTchamba}
            alt="Tchamba Ngassa"
            className="w-10 h-10 rounded-full object-cover border border-peach shrink-0"
            fallbackIcon="person"
          />
          <div className="min-w-0">
            <div className="font-title text-label-lg text-on-primary truncate">Tchamba Ngassa</div>
            <div className="text-body-sm text-peach truncate">MMI 2 • {activeRole}</div>
          </div>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Desktop Header */}
        <header className="hidden lg:flex bg-surface-container border-b border-outline-variant px-gutter-xl py-gutter-md items-center justify-between gap-gutter-md no-print">
          <div className="min-w-0">
            <h1 className="font-headline text-headline-lg text-primary truncate">{title}</h1>
            {subtitle && <p className="text-body-sm text-on-surface-variant truncate">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            {headerAction}
            <button
              type="button"
              onClick={onOpenRoleModal}
              className="px-gutter-md py-2 rounded-full border border-outline-variant text-primary font-title text-label-sm hover:bg-surface-container-low whitespace-nowrap"
            >
              Profil : {activeRole}
            </button>
          </div>
        </header>

        {/* Mobile Header */}
        <header className="lg:hidden bg-primary text-on-primary px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-sm sticky top-0 z-20 no-print">
          <div className="flex items-center gap-gutter-sm min-w-0">
            {backRoute ? (
              <button
                type="button"
                onClick={() => onNavigate(backRoute)}
                aria-label="Retour"
                className="w-9 h-9 rounded-full bg-surface-container/15 text-on-primary flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-[20px]">arrow_back</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate("portail")}
                className="flex items-center gap-gutter-sm shrink-0"
              >
                <OriaLogo size={30} />
              </button>
            )}
            <h1 className="font-headline text-headline-md text-on-primary truncate">{title}</h1>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            {headerAction}
            <button
              type="button"
              onClick={onOpenRoleModal}
              aria-label="Profil utilisateur"
              className="rounded-full"
            >
              <SafeImage
                src={ORIA_IMAGES.avatarTchamba}
                alt="Tchamba Ngassa"
                className="w-9 h-9 rounded-full object-cover border border-peach"
                fallbackIcon="person"
              />
            </button>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 w-full">{children}</main>

        {/* Mobile Bottom Nav */}
        <nav
          aria-label="Navigation mobile"
          className="lg:hidden fixed bottom-0 left-0 right-0 bg-surface-container border-t border-outline-variant px-gutter-sm py-gutter-sm flex items-center justify-around z-30 no-print"
        >
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center gap-0.5 font-title text-label-sm min-w-[56px] ${
                  isActive ? "text-primary" : "text-on-surface-variant hover:text-primary"
                }`}
              >
                <span
                  className="material-symbols-outlined text-[22px]"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {item.icon}
                </span>
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
