import type { UserRole } from "../types/oria";

interface RoleModalProps {
  open: boolean;
  activeRole: UserRole;
  onSelectRole: (role: UserRole) => void;
  onClose: () => void;
}

const ROLES: { role: UserRole; desc: string }[] = [
  { role: "Futur bachelier", desc: "Orientation & Concours" },
  { role: "Parent", desc: "Suivi filières & frais" },
  { role: "Étudiant", desc: "Dashboard, Quiz & Équipes" },
  { role: "Délégué de classe", desc: "Validation cours" },
  { role: "Administrateur", desc: "Supervision" },
];

export function RoleModal({ open, activeRole, onSelectRole, onClose }: RoleModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-primary/60 flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="role-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-surface-container text-on-surface rounded-xl max-w-md w-full p-gutter-lg shadow-xl border border-outline-variant flex flex-col gap-gutter-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 id="role-modal-title" className="font-headline text-headline-md text-primary">
            Changer de profil d&apos;accès
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-8 h-8 rounded-full bg-surface-container-low text-primary flex items-center justify-center hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
        <p className="text-body-sm text-on-surface-variant">
          Chaque rôle accède aux fonctionnalités adaptées à son profil dans l&apos;écosystème ORIA.
        </p>
        <div className="grid grid-cols-1 gap-gutter-xs">
          {ROLES.map((item) => {
            const selected = activeRole === item.role;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => {
                  onSelectRole(item.role);
                  onClose();
                }}
                className={`text-left px-gutter-md py-2.5 rounded-md border transition-colors font-title text-label-lg flex items-center justify-between ${
                  selected
                    ? "border-secondary bg-secondary-container text-primary"
                    : "border-outline-variant hover:border-secondary text-primary"
                }`}
              >
                <span>
                  {item.role} <span className="font-normal text-on-surface-variant">({item.desc})</span>
                </span>
                {selected && (
                  <span className="material-symbols-outlined text-secondary text-[18px]" aria-hidden="true">
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
