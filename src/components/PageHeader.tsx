import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { MuteButton } from "./MuteButton";
import { sfx } from "../lib/audio";

export function PageHeader({
  title,
  emoji,
  back = "/",
  right,
  onBack,
}: {
  title: string;
  emoji?: string;
  back?: string;
  right?: ReactNode;
  onBack?: () => void;
}) {
  const backClassName =
    "grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/90 text-2xl font-bold text-ink shadow-[0_4px_0_rgba(59,46,88,0.12)] transition active:translate-y-0.5 active:shadow-none";

  return (
    <header className="flex items-center gap-3 px-4 pb-3 pt-5">
      {onBack ? (
        <button
          type="button"
          aria-label="Kembali"
          onClick={() => {
            sfx.tap();
            onBack();
          }}
          className={backClassName}
        >
          <span aria-hidden>←</span>
        </button>
      ) : (
        <Link to={back} aria-label="Kembali" onClick={() => sfx.tap()} className={backClassName}>
          <span aria-hidden>←</span>
        </Link>
      )}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {emoji ? <span className="text-2xl">{emoji}</span> : null}
        <h1 className="truncate text-2xl font-bold text-ink">{title}</h1>
      </div>
      {right}
      <MuteButton />
    </header>
  );
}
