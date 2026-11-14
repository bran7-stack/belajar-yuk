import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { puzzles, puzzleImageUrl } from "../data/puzzles";
import type { PuzzleMeta } from "../types";
import { useApp } from "../lib/app-state";
import { sfx } from "../lib/audio";
import { shuffle } from "../lib/random";
import { Screen } from "../components/Screen";
import { PageHeader } from "../components/PageHeader";
import { Confetti } from "../components/Confetti";

type Phase = "setup" | "play";

const SIZE = 3;

function scrambledOrder(): number[] {
  const order = shuffle(Array.from({ length: SIZE * SIZE }, (_, index) => index));
  if (order.every((piece, index) => piece === index)) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order;
}

export default function PuzzlePage() {
  const { addStars, markPuzzleSolved, puzzlesSolved } = useApp();
  const [phase, setPhase] = useState<Phase>("setup");
  const [puzzle, setPuzzle] = useState<PuzzleMeta | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);
  const [fireKey, setFireKey] = useState(0);

  const imageUrl = useMemo(
    () => (puzzle ? puzzleImageUrl(puzzle) : ""),
    [puzzle],
  );

  const startPuzzle = (nextPuzzle: PuzzleMeta) => {
    setPuzzle(nextPuzzle);
    setOrder(scrambledOrder());
    setSelected(null);
    setMoves(0);
    setSolved(false);
    setFireKey(0);
    setPhase("play");
    sfx.pop();
  };

  const reshuffle = () => {
    setOrder(scrambledOrder());
    setSelected(null);
    setMoves(0);
    setSolved(false);
    sfx.pop();
  };

  const handleTile = (tileIndex: number) => {
    if (!puzzle || solved) return;
    if (selected === null) {
      setSelected(tileIndex);
      sfx.flip();
      return;
    }
    if (selected === tileIndex) {
      setSelected(null);
      sfx.tap();
      return;
    }

    const nextOrder = [...order];
    [nextOrder[selected], nextOrder[tileIndex]] = [
      nextOrder[tileIndex],
      nextOrder[selected],
    ];
    setOrder(nextOrder);
    setSelected(null);
    setMoves((value) => value + 1);
    sfx.pop();

    if (nextOrder.every((piece, index) => piece === index)) {
      setSolved(true);
      addStars(2);
      markPuzzleSolved(puzzle.id);
      setFireKey((value) => value + 1);
      sfx.win();
    }
  };

  if (phase === "setup" || !puzzle) {
    return (
      <Screen>
        <PageHeader title="Puzzle" emoji="🧩" back="/" />
        <div className="px-4">
          <div className="text-center">
            <span className="inline-block animate-float text-6xl">🧩</span>
            <h2 className="mt-2 text-2xl font-bold text-ink">Pilih gambar puzzle</h2>
            <p className="mt-1 text-sm font-medium text-ink-soft">
              Tukar posisi potongan sampai gambarnya rapi kembali.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {puzzles.map((item) => {
              const done = puzzlesSolved.includes(item.id);
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => startPuzzle(item)}
                  className="relative overflow-hidden rounded-3xl bg-white p-2 text-center shadow-[0_6px_0_rgba(59,46,88,0.08)]"
                >
                  <img
                    src={puzzleImageUrl(item)}
                    alt={item.name}
                    className="aspect-square w-full rounded-2xl object-cover"
                  />
                  <span className="mt-2 block text-sm font-bold text-ink">{item.name}</span>
                  {done ? (
                    <span className="absolute right-2 top-2 rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold text-ink shadow">
                      ⭐ Selesai
                    </span>
                  ) : null}
                </motion.button>
              );
            })}
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader
        title={puzzle.name}
        emoji="🧩"
        onBack={() => {
          setPhase("setup");
          sfx.tap();
        }}
      />

      <div className="mx-auto max-w-md px-4">
        <div className="mb-3 flex items-center gap-3 rounded-2xl bg-white/85 p-2.5 shadow-sm">
          <img
            src={imageUrl}
            alt={`Contoh ${puzzle.name}`}
            className="h-14 w-14 rounded-xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-soft">
              Contoh gambar
            </p>
            <p className="text-sm font-bold text-ink">Langkah: {moves}</p>
          </div>
          <button
            type="button"
            onClick={reshuffle}
            className="rounded-full bg-white px-3 py-2 text-xs font-bold text-ink shadow-sm ring-1 ring-ink/10 active:scale-95"
          >
            🔀 Acak
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {order.map((piece, tileIndex) => {
            const row = Math.floor(piece / SIZE);
            const column = piece % SIZE;
            const isSelected = selected === tileIndex;
            return (
              <motion.button
                key={piece}
                layout
                type="button"
                data-testid="puzzle-tile"
                data-piece={piece}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleTile(tileIndex)}
                aria-label={`Potongan ${piece + 1}`}
                className={`aspect-square rounded-2xl bg-white shadow-sm ring-offset-2 transition-shadow ${
                  isSelected ? "z-10 ring-4 ring-amber-400" : "ring-2 ring-white/70"
                }`}
                style={{
                  backgroundImage: `url("${imageUrl}")`,
                  backgroundSize: "300% 300%",
                  backgroundPosition: `${column * 50}% ${row * 50}%`,
                }}
              />
            );
          })}
        </div>

        <p className="mt-4 text-center text-xs font-semibold text-ink-soft">
          Ketuk dua potongan untuk menukar posisinya.
        </p>

        <button
          type="button"
          onClick={() => {
            setPhase("setup");
            sfx.tap();
          }}
          className="mt-3 w-full rounded-2xl bg-white px-4 py-3 text-sm font-bold text-ink-soft shadow-[0_4px_0_rgba(59,46,88,0.08)] active:translate-y-0.5 active:shadow-none"
        >
          Ganti Gambar
        </button>
      </div>

      {solved ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/40 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-sm rounded-[32px] bg-white p-5 text-center shadow-2xl"
          >
            <div className="text-5xl">🎉</div>
            <h2 className="mt-2 text-3xl font-bold text-ink">Hebat!</h2>
            <img
              src={imageUrl}
              alt={puzzle.name}
              className="mx-auto mt-3 h-28 w-28 rounded-2xl object-cover shadow-sm"
            />
            <p className="mt-2 text-sm font-medium text-ink-soft">
              Kamu menyusun {puzzle.name} dalam {moves} langkah.
            </p>
            <div className="mt-2 text-3xl">⭐⭐</div>
            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => startPuzzle(puzzle)}
                className="rounded-2xl bg-linear-to-r from-[#2EC4B6] to-[#1A9E93] px-4 py-3.5 text-lg font-bold text-white shadow-[0_5px_0_rgba(59,46,88,0.18)] active:translate-y-0.5 active:shadow-none"
              >
                🔁 Main Lagi
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhase("setup");
                  sfx.tap();
                }}
                className="rounded-2xl bg-white px-4 py-3 text-base font-bold text-ink shadow-[0_4px_0_rgba(59,46,88,0.1)] ring-2 ring-ink/5 active:translate-y-0.5 active:shadow-none"
              >
                Pilih Gambar Lain
              </button>
              <Link to="/" className="px-4 py-2 text-sm font-bold text-ink-soft">
                Kembali ke Beranda
              </Link>
            </div>
          </motion.div>
        </div>
      ) : null}

      <Confetti fireKey={fireKey} big />
    </Screen>
  );
}
