import { useApp } from "../lib/app-state";
import { sfx } from "../lib/audio";

export function MuteButton({ className = "" }: { className?: string }) {
  const { muted, toggleMuted } = useApp();
  return (
    <button
      type="button"
      aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
      onClick={() => {
        toggleMuted();
        if (muted) sfx.pop();
      }}
      className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/90 text-xl shadow-[0_4px_0_rgba(59,46,88,0.12)] transition active:translate-y-0.5 active:shadow-none ${className}`}
    >
      <span aria-hidden>{muted ? "🔇" : "🔊"}</span>
    </button>
  );
}
