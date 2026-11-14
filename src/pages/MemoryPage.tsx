import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { animals } from "../data/animals";
import { letters } from "../data/letters";
import { numbers } from "../data/numbers";
import { useApp } from "../lib/app-state";
import { sfx } from "../lib/audio";
import { shuffle } from "../lib/random";
import { Screen } from "../components/Screen";
import { PageHeader } from "../components/PageHeader";
import { Confetti } from "../components/Confetti";

type MemoryTheme = "hewan" | "huruf" | "angka";
type Size = 4 | 5;
type Phase = "setup" | "play" | "done";

interface MemoryCard {
  uid: string;
  pairKey: string;
  face: string;
}

const THEMES: {
  id: MemoryTheme;
  title: string;
  emoji: string;
  gradient: string;
}[] = [
  {
    id: "hewan",
    title: "Hewan",
    emoji: "🐱",
    gradient: "from-[#8CE99A] to-[#38B26A]",
  },
  {
    id: "huruf",
    title: "Huruf",
    emoji: "🔤",
    gradient: "from-[#FF9A9E] to-[#FF5A6E]",
  },
  {
    id: "angka",
    title: "Angka",
    emoji: "🔢",
    gradient: "from-[#6EC6FF] to-[#4D7CFF]",
  },
];

function poolFor(theme: MemoryTheme): { pairKey: string; face: string }[] {
  switch (theme) {
    case "hewan":
      return animals.map((animal) => ({
        pairKey: `hewan-${animal.id}`,
        face: animal.emoji,
      }));
    case "huruf":
      return letters.map((letter) => ({
        pairKey: `huruf-${letter.id}`,
        face: letter.upper,
      }));
    case "angka":
      return numbers.slice(0, 10).map((number) => ({
        pairKey: `angka-${number.id}`,
        face: String(number.value),
      }));
  }
}

function buildCards(theme: MemoryTheme, size: Size): MemoryCard[] {
  const pairCount = size === 4 ? 8 : 10;
  const pairs = shuffle(poolFor(theme)).slice(0, pairCount);
  return shuffle(
    pairs.flatMap((pair) => [
      { uid: `${pair.pairKey}-a`, pairKey: pair.pairKey, face: pair.face },
      { uid: `${pair.pairKey}-b`, pairKey: pair.pairKey, face: pair.face },
    ]),
  );
}

export default function MemoryPage() {
  const { addStars, memoryBest, saveMemoryBest } = useApp();
  const [phase, setPhase] = useState<Phase>("setup");
  const [theme, setTheme] = useState<MemoryTheme>("hewan");
  const [size, setSize] = useState<Size>(4);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);
  const [earned, setEarned] = useState(0);
  const [fireKey, setFireKey] = useState(0);
  const [finalMoves, setFinalMoves] = useState(0);
  const flipTimerRef = useRef<number | null>(null);

  const pairCount = size === 4 ? 8 : 10;
  const best = memoryBest[`${theme}-${size}`];

  useEffect(
    () => () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    },
    [],
  );

  const startGame = (nextTheme: MemoryTheme = theme, nextSize: Size = size) => {
    if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    setTheme(nextTheme);
    setSize(nextSize);
    setCards(buildCards(nextTheme, nextSize));
    setFlipped([]);
    setMatched(new Set());
    setMoves(0);
    setBusy(false);
    setEarned(0);
    setFinalMoves(0);
    setFireKey(0);
    setPhase("play");
    sfx.pop();
  };

  const finishGame = (totalMoves: number) => {
    const starsEarned =
      totalMoves <= pairCount + 4 ? 3 : totalMoves <= pairCount * 2 ? 2 : 1;
    setEarned(starsEarned);
    setFinalMoves(totalMoves);
    addStars(starsEarned);
    saveMemoryBest(`${theme}-${size}`, totalMoves);
    setFireKey((value) => value + 1);
    setPhase("done");
    sfx.win();
  };

  const handleFlip = (card: MemoryCard) => {
    if (phase !== "play" || busy) return;
    if (flipped.includes(card.uid) || matched.has(card.pairKey)) return;

    if (flipped.length === 0) {
      setFlipped([card.uid]);
      sfx.flip();
      return;
    }

    const first = cards.find((candidate) => candidate.uid === flipped[0]);
    if (!first || first.uid === card.uid) return;

    setFlipped([first.uid, card.uid]);
    sfx.flip();
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (first.pairKey === card.pairKey) {
      const nextMatched = new Set(matched);
      nextMatched.add(card.pairKey);
      setMatched(nextMatched);
      setFlipped([]);
      sfx.match();
      if (nextMatched.size === pairCount) {
        finishGame(nextMoves);
      }
    } else {
      setBusy(true);
      flipTimerRef.current = window.setTimeout(() => {
        setFlipped([]);
        setBusy(false);
      }, 900);
    }
  };

  if (phase === "setup") {
    return (
      <Screen>
        <PageHeader title="Memory" emoji="🃏" back="/" />
        <div className="px-4">
          <div className="rounded-[32px] bg-white p-5 shadow-[0_10px_0_rgba(59,46,88,0.07)]">
            <div className="text-center">
              <span className="inline-block animate-float text-6xl">🃏</span>
              <h2 className="mt-2 text-2xl font-bold text-ink">Cari kartu kembar!</h2>
              <p className="mt-1 text-sm font-medium text-ink-soft">
                Ketuk dua kartu. Kalau gambarnya sama, kartu akan terbuka.
              </p>
            </div>

            <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-ink-soft">
              Pilih tema
            </p>
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTheme(item.id);
                    sfx.tap();
                  }}
                  className={`flex flex-col items-center gap-1 rounded-2xl bg-linear-to-br ${item.gradient} p-3 text-white transition ${
                    theme === item.id
                      ? "scale-[1.02] ring-4 ring-amber-300 ring-offset-2"
                      : "opacity-85"
                  }`}
                >
                  <span className="text-3xl">{item.emoji}</span>
                  <span className="text-xs font-bold">{item.title}</span>
                </button>
              ))}
            </div>

            <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-ink-soft">
              Tingkat kesulitan
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSize(4);
                  sfx.tap();
                }}
                className={`rounded-2xl px-3 py-3 text-sm font-bold transition ${
                  size === 4
                    ? "bg-[#8B5CF6] text-white shadow-[0_4px_0_#6D4AE0]"
                    : "bg-white text-ink-soft ring-2 ring-ink/10"
                }`}
              >
                Mudah · 4×4
              </button>
              <button
                type="button"
                onClick={() => {
                  setSize(5);
                  sfx.tap();
                }}
                className={`rounded-2xl px-3 py-3 text-sm font-bold transition ${
                  size === 5
                    ? "bg-[#8B5CF6] text-white shadow-[0_4px_0_#6D4AE0]"
                    : "bg-white text-ink-soft ring-2 ring-ink/10"
                }`}
              >
                Sedang · 4×5
              </button>
            </div>

            <p className="mt-3 text-center text-xs font-semibold text-ink-soft">
              Rekor tema ini:{" "}
              <span className="text-amber-600">
                {best !== undefined ? `${best} langkah` : "belum ada"}
              </span>
            </p>

            <button
              type="button"
              onClick={() => startGame()}
              className="mt-4 w-full rounded-2xl bg-linear-to-r from-[#FF8FAB] to-[#F45D8C] px-4 py-4 text-lg font-bold text-white shadow-[0_6px_0_rgba(59,46,88,0.18)] active:translate-y-1 active:shadow-none"
            >
              ▶ Mulai Main
            </button>
          </div>
        </div>
      </Screen>
    );
  }

  if (phase === "done") {
    return (
      <Screen>
        <PageHeader title="Memory Selesai" emoji="🎉" back="/" />
        <div className="px-4">
          <div className="rounded-[36px] bg-white p-6 text-center shadow-[0_10px_0_rgba(59,46,88,0.07)]">
            <motion.div
              initial={{ scale: 0.6, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 14 }}
              className="mx-auto grid h-28 w-28 place-items-center rounded-full bg-amber-100 text-6xl"
            >
              🎉
            </motion.div>
            <h2 className="mt-4 text-3xl font-bold text-ink">
              {earned === 3 ? "Luar biasa!" : earned === 2 ? "Hebat!" : "Bagus sekali!"}
            </h2>
            <p className="mt-1 text-sm font-medium text-ink-soft">
              Semua kartu berhasil dibuka dalam {finalMoves} langkah.
            </p>
            <div className="mt-3 flex justify-center gap-2 text-4xl">
              {[1, 2, 3].map((star) => (
                <span key={star} className={star <= earned ? "" : "opacity-20 grayscale"}>
                  ⭐
                </span>
              ))}
            </div>
            <p className="mt-2 text-sm font-bold text-amber-600">
              +{earned} bintang untukmu!
            </p>
            <p className="mt-1 text-xs font-semibold text-ink-soft">
              Rekor: {best !== undefined ? `${best} langkah` : `${finalMoves} langkah`}
            </p>

            <div className="mt-6 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => startGame()}
                className="rounded-2xl bg-linear-to-r from-[#FF8FAB] to-[#F45D8C] px-4 py-3.5 text-lg font-bold text-white shadow-[0_5px_0_rgba(59,46,88,0.18)] active:translate-y-0.5 active:shadow-none"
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
                Ganti Tema
              </button>
              <Link to="/" className="px-4 py-2 text-sm font-bold text-ink-soft">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
        <Confetti fireKey={fireKey} big />
      </Screen>
    );
  }

  return (
    <Screen>
      <PageHeader
        title="Memory"
        emoji="🃏"
        onBack={() => {
          setPhase("setup");
          sfx.tap();
        }}
      />

      <div className="mx-4 mb-3 flex items-center justify-between rounded-2xl bg-white/80 px-4 py-2.5 shadow-sm">
        <span className="text-sm font-bold text-ink">
          {THEMES.find((item) => item.id === theme)?.emoji}{" "}
          {THEMES.find((item) => item.id === theme)?.title}
        </span>
        <span className="text-xs font-bold text-ink-soft">Langkah {moves}</span>
        <span className="text-xs font-bold text-emerald-600">
          ✅ {matched.size}/{pairCount}
        </span>
      </div>

      <div
        className={`mx-auto grid max-w-lg gap-2 px-4 pb-6 ${
          size === 5 ? "grid-cols-5" : "grid-cols-4"
        }`}
      >
        {cards.map((card) => {
          const faceUp = flipped.includes(card.uid) || matched.has(card.pairKey);
          const isMatched = matched.has(card.pairKey);
          return (
            <motion.button
              key={card.uid}
              type="button"
              data-testid="memory-card"
              data-face={card.face}
              data-pair={card.pairKey}
              data-face-up={faceUp ? "true" : "false"}
              whileTap={{ scale: 0.94 }}
              onClick={() => handleFlip(card)}
              aria-label={faceUp ? `Kartu ${card.face}` : "Kartu tertutup"}
              className="relative aspect-square [perspective:800px]"
            >
              <motion.div
                animate={{ rotateY: faceUp ? 180 : 0 }}
                transition={{ duration: 0.32 }}
                className="relative h-full w-full [transform-style:preserve-3d]"
              >
                <div className="absolute inset-0 grid place-items-center rounded-2xl bg-linear-to-br from-[#8B5CF6] to-[#6D4AE0] text-2xl text-white/80 shadow-[0_4px_0_rgba(59,46,88,0.15)] [backface-visibility:hidden]">
                  <span aria-hidden>✦</span>
                </div>
                <div
                  className={`absolute inset-0 grid place-items-center rounded-2xl bg-white text-4xl font-bold text-ink shadow-[0_4px_0_rgba(59,46,88,0.1)] [backface-visibility:hidden] [transform:rotateY(180deg)] ${
                    isMatched ? "ring-4 ring-emerald-300" : ""
                  }`}
                >
                  {card.face}
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      <p className="px-6 text-center text-xs font-medium text-ink-soft">
        Ketuk dua kartu untuk mencari pasangan yang sama.
      </p>
    </Screen>
  );
}
