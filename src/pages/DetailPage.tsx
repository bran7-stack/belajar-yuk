import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { getCategory } from "../data/categories";
import { getItem, itemsFor } from "../data/items";
import type { CategoryMeta, LearnItem } from "../types";
import { useApp } from "../lib/app-state";
import { playAnimalSound, sfx, speak, stopSpeaking } from "../lib/audio";
import { Screen } from "../components/Screen";
import { PageHeader } from "../components/PageHeader";
import { Confetti } from "../components/Confetti";

function narrationFor(item: LearnItem): string {
  switch (item.kind) {
    case "letter":
      return `Ini huruf ${item.upper}. ${item.upper} untuk ${item.word}.`;
    case "number":
      return `Ini angka ${item.word}. Ada ${item.word} ${item.noun}.`;
    case "color":
      return `Ini warna ${item.name.toLowerCase()}. Contohnya ${item.examples[0].label} dan ${item.examples[1].label}.`;
    case "animal":
      return `Ini ${item.name.toLowerCase()}. ${item.sound ? `${item.name} berbunyi ${item.sound}. ` : ""}${item.fact}`;
  }
}

function labelFor(item: LearnItem): string {
  switch (item.kind) {
    case "letter":
      return `Huruf ${item.upper}`;
    case "number":
      return `Angka ${item.value}`;
    case "color":
      return item.name;
    case "animal":
      return item.name;
  }
}

function DetailContent({ category, item }: { category: CategoryMeta; item: LearnItem }) {
  const navigate = useNavigate();
  const { markVisited } = useApp();
  const [fireKey, setFireKey] = useState(0);
  const [newSticker, setNewSticker] = useState(false);
  const [activeCount, setActiveCount] = useState(-1);
  const timersRef = useRef<number[]>([]);

  const items = itemsFor(category.id);
  const index = items.findIndex((candidate) => candidate.id === item.id);
  const previous = items[(index - 1 + items.length) % items.length];
  const next = items[(index + 1) % items.length];
  const narration = useMemo(() => narrationFor(item), [item]);
  const isWhiteColor = item.kind === "color" && item.hex.toUpperCase() === "#FFFFFF";

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    let hideTimer = 0;
    const isNew = markVisited(category.id, item.id);
    if (isNew) {
      setFireKey((value) => value + 1);
      sfx.star();
      setNewSticker(true);
      hideTimer = window.setTimeout(() => setNewSticker(false), 2200);
    }
    const speechTimer = window.setTimeout(() => speak(narration), 340);

    return () => {
      window.clearTimeout(speechTimer);
      window.clearTimeout(hideTimer);
      stopSpeaking();
    };
  }, [category.id, item.id, markVisited, narration]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const replay = () => {
    sfx.tap();
    speak(narration);
  };

  const playAnimalVoice = () => {
    if (item.kind !== "animal") return;
    sfx.tap();
    playAnimalSound(item.soundStyle);
  };

  const countItems = () => {
    if (item.kind !== "number") return;
    clearTimers();
    setActiveCount(-1);
    for (let count = 0; count < item.value; count += 1) {
      timersRef.current.push(
        window.setTimeout(() => {
          setActiveCount(count);
          sfx.pop();
        }, 320 + count * 430),
      );
    }
    timersRef.current.push(
      window.setTimeout(
        () => speak(`Ada ${item.value} ${item.noun}.`),
        520 + item.value * 430,
      ),
    );
  };

  return (
    <Screen>
      <PageHeader
        title={category.title}
        emoji={category.emoji}
        back={`/learn/${category.id}`}
        right={
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-ink-soft">
            {index + 1}/{items.length}
          </span>
        }
      />

      <div className="px-4">
        <motion.section
          key={item.id}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 22 }}
          className="relative overflow-hidden rounded-[36px] bg-white p-5 shadow-[0_10px_0_rgba(59,46,88,0.07)]"
        >
          <div
            aria-hidden
            className="absolute -right-12 -top-12 h-40 w-40 rounded-full"
            style={{ backgroundColor: category.soft }}
          />
          <div
            aria-hidden
            className="absolute -bottom-14 -left-12 h-44 w-44 rounded-full"
            style={{ backgroundColor: category.soft }}
          />

          <div className="relative">
            <span
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-white"
              style={{ backgroundColor: category.accent }}
            >
              <span aria-hidden>{category.emoji}</span> {category.title}
            </span>

            <div className="mt-3">
              {item.kind === "letter" ? (
                <div className="flex flex-col items-center py-1 text-center">
                  <div
                    className="flex items-end gap-2 leading-none"
                    style={{ color: category.accent }}
                  >
                    <span className="text-[88px] font-bold sm:text-[110px]">{item.upper}</span>
                    <span className="text-[64px] font-bold sm:text-[80px]">{item.lower}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <span className="text-6xl">{item.emoji}</span>
                    <div className="text-left">
                      <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">
                        {item.upper} untuk
                      </p>
                      <p className="text-3xl font-bold text-ink">{item.word}</p>
                    </div>
                  </div>
                </div>
              ) : null}

              {item.kind === "number" ? (
                <div className="flex flex-col items-center text-center">
                  <span
                    className="text-[92px] font-bold leading-none"
                    style={{ color: category.accent }}
                  >
                    {item.value}
                  </span>
                  <p className="mt-1 text-xl font-bold text-ink-soft">{item.word}</p>
                  <div className="mt-4 flex max-w-[320px] flex-wrap justify-center gap-1.5">
                    {Array.from({ length: item.value }, (_, countIndex) => (
                      <span
                        key={countIndex}
                        className={`text-2xl transition-all duration-200 sm:text-3xl ${
                          activeCount === -1 || countIndex <= activeCount
                            ? "opacity-100"
                            : "scale-90 opacity-25"
                        } ${countIndex === activeCount ? "scale-125" : ""}`}
                      >
                        {item.emoji}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {item.kind === "color" ? (
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-44 w-full items-end rounded-[28px] p-4 sm:h-52 ${
                      isWhiteColor ? "border-2 border-ink/10" : ""
                    }`}
                    style={{
                      backgroundColor: item.hex,
                      backgroundImage: isWhiteColor
                        ? "linear-gradient(45deg, #EDE7F6 25%, transparent 25%, transparent 75%, #EDE7F6 75%), linear-gradient(45deg, #EDE7F6 25%, transparent 25%, transparent 75%, #EDE7F6 75%)"
                        : undefined,
                      backgroundSize: isWhiteColor ? "28px 28px" : undefined,
                      backgroundPosition: isWhiteColor ? "0 0, 14px 14px" : undefined,
                    }}
                  >
                    <span
                      className="text-3xl font-bold drop-shadow-sm"
                      style={{ color: item.darkText ? "#3B2E58" : "#FFFFFF" }}
                    >
                      {item.name}
                    </span>
                  </div>
                  <div className="mt-4 grid w-full grid-cols-3 gap-2">
                    {item.examples.map((example) => (
                      <div
                        key={example.label}
                        className="rounded-2xl bg-cream px-2 py-3 text-center"
                      >
                        <span className="text-3xl">{example.emoji}</span>
                        <p className="mt-1 text-[11px] font-semibold leading-tight text-ink-soft">
                          {example.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {item.kind === "animal" ? (
                <div className="flex flex-col items-center py-1 text-center">
                  <span className="animate-float text-[100px] leading-none sm:text-[120px]">
                    {item.emoji}
                  </span>
                  <h2 className="mt-2 text-4xl font-bold text-ink">{item.name}</h2>
                  {item.sound ? (
                    <span className="mt-2 rounded-full bg-amber-100 px-4 py-1.5 text-lg font-bold text-amber-700">
                      “{item.sound}!”
                    </span>
                  ) : null}
                  <p className="mt-3 max-w-xs text-base font-medium text-ink-soft">
                    {item.fact}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </motion.section>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={replay}
            className="flex flex-1 items-center justify-center gap-2 rounded-3xl bg-linear-to-r from-[#8B5CF6] to-[#6D4AE0] px-4 py-4 text-lg font-bold text-white shadow-[0_6px_0_rgba(59,46,88,0.18)] transition active:translate-y-1 active:shadow-none"
          >
            <span aria-hidden>🔊</span> Dengar lagi
          </button>

          {item.kind === "number" ? (
            <button
              type="button"
              onClick={countItems}
              className="flex items-center justify-center gap-1.5 rounded-3xl bg-linear-to-r from-[#FFB84D] to-[#FF9F43] px-4 py-4 text-base font-bold text-white shadow-[0_6px_0_rgba(59,46,88,0.16)] transition active:translate-y-1 active:shadow-none"
            >
              <span aria-hidden>👆</span> Hitung
            </button>
          ) : null}

          {item.kind === "animal" && item.soundStyle ? (
            <button
              type="button"
              onClick={playAnimalVoice}
              className="flex items-center justify-center gap-1.5 rounded-3xl bg-linear-to-r from-[#FFB84D] to-[#FF9F43] px-4 py-4 text-base font-bold text-white shadow-[0_6px_0_rgba(59,46,88,0.16)] transition active:translate-y-1 active:shadow-none"
            >
              <span aria-hidden>🐾</span> Suaranya
            </button>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              navigate(`/learn/${category.id}/${previous.id}`, { replace: true });
            }}
            className="flex items-center gap-2 rounded-2xl bg-white/90 px-3 py-3 text-left shadow-[0_4px_0_rgba(59,46,88,0.08)] transition active:translate-y-0.5 active:shadow-none"
          >
            <span aria-hidden className="text-xl">←</span>
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                Sebelumnya
              </span>
              <span className="block truncate text-sm font-bold text-ink">
                {labelFor(previous)}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              navigate(`/learn/${category.id}/${next.id}`, { replace: true });
            }}
            className="flex items-center justify-end gap-2 rounded-2xl bg-white/90 px-3 py-3 text-right shadow-[0_4px_0_rgba(59,46,88,0.08)] transition active:translate-y-0.5 active:shadow-none"
          >
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                Berikutnya
              </span>
              <span className="block truncate text-sm font-bold text-ink">
                {labelFor(next)}
              </span>
            </span>
            <span aria-hidden className="text-xl">→</span>
          </button>
        </div>
      </div>

      <Confetti fireKey={fireKey} />

      <AnimatePresence>
        {newSticker ? (
          <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex justify-center px-4">
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.9 }}
              className="rounded-full bg-amber-300 px-4 py-2 text-sm font-bold text-ink shadow-lg"
            >
              ⭐ Stiker baru! +1 bintang
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </Screen>
  );
}

export default function DetailPage() {
  const { categoryId = "", itemId = "" } = useParams();
  const category = getCategory(categoryId);
  const item = category ? getItem(category.id, itemId) : undefined;

  if (!category || !item) {
    return (
      <Screen>
        <PageHeader title="Belum ketemu" emoji="🧐" back="/" />
        <p className="px-6 text-center text-ink-soft">
          Materi ini tidak ada. Yuk kembali dan pilih yang lain!
        </p>
      </Screen>
    );
  }

  return (
    <DetailContent
      key={`${category.id}-${item.id}`}
      category={category}
      item={item}
    />
  );
}
