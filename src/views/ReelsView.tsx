import { useEffect, useState } from "react";
import type { ReelItem, RouteId, UserRole } from "../types/oria";
import { INITIAL_REELS } from "../data/oriaData";
import { SafeImage } from "../components/SafeImage";
import { WorkspaceShell } from "../components/WorkspaceShell";

interface ReelsViewProps {
  activeRole: UserRole;
  onNavigate: (route: RouteId) => void;
  onOpenRoleModal: () => void;
}

export function ReelsView({ activeRole, onNavigate, onOpenRoleModal }: ReelsViewProps) {
  const [reels, setReels] = useState<ReelItem[]>(INITIAL_REELS);
  const [idx, setIdx] = useState(0);
  const [viewMode, setViewMode] = useState<"feed" | "catchup">("feed");
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(18);
  const [viewedIds, setViewedIds] = useState<string[]>(["r1"]);
  const [shareNotice, setShareNotice] = useState(false);

  const current = reels[idx] || reels[0];

  useEffect(() => {
    setViewedIds((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]));
  }, [current.id]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 4));
    }, 300);
    return () => window.clearInterval(timer);
  }, [playing]);

  const handleLike = () => {
    setReels((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, likes: r.likes + 1 } : r))
    );
  };

  const handleShare = () => {
    setShareNotice(true);
    window.setTimeout(() => setShareNotice(false), 2500);
  };

  const viewedReels = reels.filter((r) => viewedIds.includes(r.id));

  return (
    <WorkspaceShell
      activeRoute="reels"
      onNavigate={onNavigate}
      backRoute="dashboard"
      title="Reels & Rattrapage"
      subtitle="Capsules vidéo courtes par filière et rattrapage quotidien"
      activeRole={activeRole}
      onOpenRoleModal={onOpenRoleModal}
      headerAction={
        <div className="inline-flex bg-primary/10 lg:bg-surface-container-low rounded-full p-0.5 border border-outline-variant">
          <button
            type="button"
            onClick={() => setViewMode("feed")}
            className={`px-3 py-1 rounded-full font-title text-label-sm transition-colors ${
              viewMode === "feed" ? "bg-accent text-on-accent" : "text-on-primary lg:text-primary"
            }`}
          >
            Flux
          </button>
          <button
            type="button"
            onClick={() => setViewMode("catchup")}
            className={`px-3 py-1 rounded-full font-title text-label-sm transition-colors ${
              viewMode === "catchup" ? "bg-accent text-on-accent" : "text-on-primary lg:text-primary"
            }`}
          >
            Rattrapage
          </button>
        </div>
      }
    >
      <div className="p-gutter-md lg:p-gutter-xl max-w-md mx-auto flex flex-col gap-gutter-md">
        {viewMode === "feed" ? (
          <section className="flex flex-col gap-gutter-md">
            <div className="relative rounded-xl overflow-hidden border border-outline-variant bg-primary text-on-primary shadow-md">
              <SafeImage
                src={current.img}
                alt={current.title}
                className="w-full h-[420px] object-cover"
                fallbackIcon="smart_display"
                fallbackLabel={current.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/35 to-primary/25 flex flex-col justify-between p-gutter-md">
                <div className="flex flex-col gap-2">
                  <div className="w-full h-1 rounded-full bg-surface-container/30 overflow-hidden">
                    <div
                      className="h-full bg-accent transition-all duration-150"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-md bg-primary/80 text-on-primary font-title text-label-sm">
                      {current.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      aria-label="Lecture / Pause"
                      className="w-10 h-10 rounded-full bg-surface-container/90 text-primary flex items-center justify-center hover:bg-surface-container"
                    >
                      <span className="material-symbols-outlined text-[24px]">
                        {playing ? "pause" : "play_arrow"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex items-end justify-between gap-gutter-md">
                  <div className="bg-primary/85 rounded-lg p-gutter-sm flex-1 flex flex-col gap-1">
                    <h2 className="font-title text-title-md text-on-primary">{current.title}</h2>
                    <p className="text-body-sm text-peach">{current.author}</p>
                    <p className="text-body-sm text-on-primary/85 line-clamp-2">{current.summary}</p>
                  </div>
                  <div className="flex flex-col items-center gap-gutter-sm shrink-0">
                    <button
                      type="button"
                      onClick={handleLike}
                      className="flex flex-col items-center gap-1 text-on-primary"
                    >
                      <span className="w-10 h-10 rounded-full bg-primary/85 flex items-center justify-center hover:bg-accent hover:text-on-accent transition-colors">
                        <span className="material-symbols-outlined text-[20px]">favorite</span>
                      </span>
                      <span className="text-label-sm font-semibold tabular-nums">
                        {current.likes >= 1000 ? `${(current.likes / 1000).toFixed(1)}k` : current.likes}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="flex flex-col items-center gap-1 text-on-primary"
                    >
                      <span className="w-10 h-10 rounded-full bg-primary/85 flex items-center justify-center hover:bg-secondary transition-colors">
                        <span className="material-symbols-outlined text-[20px]">share</span>
                      </span>
                      <span className="text-label-sm">Partager</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {shareNotice && (
              <div className="p-gutter-sm rounded-md bg-success-container text-on-success-container text-body-sm text-center">
                Lien du Reel copié pour partage dans votre groupe de filière.
              </div>
            )}

            <div className="flex items-center justify-between gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  setIdx((i) => (i - 1 + reels.length) % reels.length);
                  setProgress(15);
                }}
                className="flex-1 py-2.5 rounded-full border border-outline-variant bg-surface-container text-primary font-title text-label-lg hover:bg-surface-container-low"
              >
                Vidéo précédente
              </button>
              <button
                type="button"
                onClick={() => {
                  setIdx((i) => (i + 1) % reels.length);
                  setProgress(15);
                }}
                className="flex-1 py-2.5 rounded-full bg-accent text-on-accent font-title text-label-lg hover:opacity-95"
              >
                Vidéo suivante
              </button>
            </div>
          </section>
        ) : (
          <section className="flex flex-col gap-gutter-md">
            <div className="p-gutter-md rounded-lg bg-peach text-on-peach flex items-center justify-between">
              <div>
                <h2 className="font-title text-title-md text-primary">Rattrapage du jour</h2>
                <p className="text-body-sm text-primary">Retrouvez toutes les vidéos consultées aujourd&apos;hui.</p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-primary text-on-primary font-title text-label-sm tabular-nums">
                {viewedReels.length} vue(s)
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {viewedReels.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    const targetIdx = reels.findIndex((item) => item.id === r.id);
                    if (targetIdx >= 0) setIdx(targetIdx);
                    setViewMode("feed");
                  }}
                  className="bg-surface-container border border-outline-variant rounded-lg p-gutter-sm flex items-center gap-gutter-md text-left hover:border-secondary transition-colors"
                >
                  <SafeImage
                    src={r.img}
                    alt={r.title}
                    className="w-16 h-20 object-cover rounded-md shrink-0"
                    fallbackIcon="smart_display"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-label-sm text-primary font-semibold">{r.date}</span>
                    <h3 className="font-title text-label-lg text-primary truncate">{r.title}</h3>
                    <p className="text-body-sm text-on-surface-variant">{r.author}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </WorkspaceShell>
  );
}
