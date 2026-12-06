import { useState, type FormEvent } from "react";
import type { ChatMessage, ChatRoom, RouteId, UserRole } from "../types/oria";
import { CHAT_ROOMS_LVL1, CHAT_ROOMS_LVL2, INITIAL_MESSAGES } from "../data/oriaData";
import { WorkspaceShell } from "../components/WorkspaceShell";

interface MessagerieViewProps {
  activeRole: UserRole;
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

export function MessagerieView({ activeRole, onNavigate, onOpenRoleModal }: MessagerieViewProps) {
  const [activeLevel, setActiveLevel] = useState<1 | 2>(2);
  const [lvl1Rooms, setLvl1Rooms] = useState<ChatRoom[]>(CHAT_ROOMS_LVL1);
  const [lvl2Rooms, setLvl2Rooms] = useState<ChatRoom[]>(CHAT_ROOMS_LVL2);
  const [activeRoomId, setActiveRoomId] = useState<string>(CHAT_ROOMS_LVL2[0].id);
  const [messageInput, setMessageInput] = useState("");
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, ChatMessage[]>>(() => {
    try {
      const saved = localStorage.getItem("oria_chat_msgs");
      return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });

  const currentRooms = activeLevel === 1 ? lvl1Rooms : lvl2Rooms;
  const activeRoom =
    [...lvl1Rooms, ...lvl2Rooms].find((r) => r.id === activeRoomId) || currentRooms[0];
  const messages = messagesByRoom[activeRoom.id] || [
    {
      sender: "Système ORIA",
      text: `Bienvenue dans le groupe ${activeRoom.name}.`,
      time: "09:00",
      me: false,
    },
  ];

  const selectRoom = (roomId: string) => {
    setActiveRoomId(roomId);
    if (activeLevel === 1) {
      setLvl1Rooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, unread: 0 } : r)));
    } else {
      setLvl2Rooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, unread: 0 } : r)));
    }
  };

  const pushMessage = (text: string) => {
    const next: Record<string, ChatMessage[]> = {
      ...messagesByRoom,
      [activeRoom.id]: [
        ...(messagesByRoom[activeRoom.id] || messages),
        { sender: "Tchamba (Moi)", text, time: "Maintenant", me: true },
      ],
    };
    setMessagesByRoom(next);
    try {
      localStorage.setItem("oria_chat_msgs", JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const txt = messageInput.trim();
    if (!txt) return;
    pushMessage(txt);
    setMessageInput("");
  };

  return (
    <WorkspaceShell
      activeRoute="messagerie"
      onNavigate={onNavigate}
      backRoute="dashboard"
      title="Messagerie IUT"
      subtitle="Canaux structurés en 2 niveaux : Départements et Filières"
      activeRole={activeRole}
      onOpenRoleModal={onOpenRoleModal}
      headerAction={
        <span className="px-2.5 py-1 rounded-md bg-peach text-on-peach font-title text-label-sm whitespace-nowrap">
          2 niveaux
        </span>
      }
    >
      {/* Tabs Niveau 1 / Niveau 2 */}
      <div
        role="tablist"
        aria-label="Hiérarchie messagerie"
        className="bg-surface-container border-b border-outline-variant px-gutter-md lg:px-gutter-xl py-gutter-sm flex items-center gap-gutter-sm"
      >
        <button
          role="tab"
          type="button"
          onClick={() => {
            setActiveLevel(1);
            setActiveRoomId(lvl1Rooms[0].id);
          }}
          className={`flex-1 max-w-xs py-2 rounded-md font-title text-label-sm transition-colors ${
            activeLevel === 1
              ? "bg-primary text-on-primary"
              : "text-on-surface-variant hover:bg-surface-container-low"
          }`}
        >
          Niveau 1 : Départements
        </button>
        <button
          role="tab"
          type="button"
          onClick={() => {
            setActiveLevel(2);
            setActiveRoomId(lvl2Rooms[0].id);
          }}
          className={`flex-1 max-w-xs py-2 rounded-md font-title text-label-sm transition-colors ${
            activeLevel === 2
              ? "bg-primary text-on-primary"
              : "text-on-surface-variant hover:bg-surface-container-low"
          }`}
        >
          Niveau 2 : Filières &amp; Niveaux
        </button>
      </div>

      <div className="p-gutter-md lg:p-gutter-xl max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-start">
        {/* Liste des canaux */}
        <section className="lg:col-span-5 flex flex-col gap-gutter-sm">
          {currentRooms.map((r) => {
            const isAct = activeRoom.id === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => selectRoom(r.id)}
                className={`w-full text-left p-gutter-sm lg:p-gutter-md rounded-md border flex items-center justify-between gap-2 transition-colors ${
                  isAct
                    ? "border-secondary bg-secondary-container"
                    : "border-outline-variant bg-surface-container hover:border-secondary/60"
                }`}
              >
                <div className="min-w-0">
                  <div className="font-title text-label-lg text-primary truncate">{r.name}</div>
                  <div className="text-body-sm text-on-surface-variant truncate">{r.meta}</div>
                </div>
                {r.unread > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-accent text-on-accent font-title text-label-sm tabular-nums shrink-0">
                    {r.unread}
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {/* Fil de discussion actif */}
        <section className="lg:col-span-7 bg-surface-container border border-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
            <div>
              <h2 className="font-title text-title-md text-primary">{activeRoom.name}</h2>
              <p className="text-body-sm text-on-surface-variant">{activeRoom.meta}</p>
            </div>
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
              admin_panel_settings
            </span>
          </div>

          <div className="flex flex-col gap-gutter-sm min-h-[240px] max-h-96 overflow-y-auto py-gutter-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-gutter-sm rounded-md max-w-[85%] ${
                  m.me
                    ? "bg-primary text-on-primary self-end"
                    : "bg-surface-container-low text-on-surface self-start"
                }`}
              >
                <div
                  className={`text-label-sm font-semibold ${
                    m.me ? "text-peach" : "text-primary"
                  }`}
                >
                  {m.sender} • {m.time}
                </div>
                <div className="text-body-sm">{m.text}</div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-gutter-xs pt-gutter-xs border-t border-outline-variant"
          >
            <button
              type="button"
              onClick={() => pushMessage("Document partagé : Fiche_Revision_MVC_MMI2.pdf")}
              aria-label="Partager un document"
              title="Partager un document PDF"
              className="w-10 h-10 rounded-full bg-surface-container-low text-primary flex items-center justify-center shrink-0 hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-[18px]">attach_file</span>
            </button>
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Écrire un message au groupe..."
              className="flex-1 rounded-full border border-outline-variant bg-surface-container-low px-gutter-md py-2 text-body-sm text-on-surface focus:border-secondary focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Envoyer"
              className="w-10 h-10 rounded-full bg-accent text-on-accent flex items-center justify-center shrink-0 hover:opacity-95"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
            </button>
          </form>
        </section>
      </div>
    </WorkspaceShell>
  );
}
