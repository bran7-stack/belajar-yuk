import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { sfx } from "../lib/audio";

const HOLD_MS = 1600;

export function ParentGateButton() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef(0);
  const navigatingRef = useRef(false);

  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const startHold = () => {
    if (navigatingRef.current) return;
    startRef.current = performance.now();
    const step = (now: number) => {
      const value = Math.min(1, (now - startRef.current) / HOLD_MS);
      setProgress(value);
      if (value >= 1) {
        navigatingRef.current = true;
        setProgress(0);
        sfx.star();
        navigate("/orang-tua");
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const cancelHold = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (!navigatingRef.current) setProgress(0);
  };

  return (
    <button
      type="button"
      aria-label="Tahan untuk membuka menu orang tua"
      title="Tahan 2 detik untuk membuka menu orang tua"
      onPointerDown={startHold}
      onPointerUp={cancelHold}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onContextMenu={(event) => event.preventDefault()}
      className="relative touch-none select-none overflow-hidden rounded-full bg-white/80 px-3 py-2 text-xs font-semibold text-ink-soft shadow-sm"
    >
      <span className="relative z-10 flex items-center gap-1">
        <span aria-hidden>👨‍👩‍👧</span> Orang tua
      </span>
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 bg-amber-200/80"
        style={{ width: `${progress * 100}%` }}
      />
    </button>
  );
}
