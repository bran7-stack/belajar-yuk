import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CATEGORIES } from "../data/categories";
import type { CategoryMeta } from "../types";
import { useApp } from "../lib/app-state";
import { sfx } from "../lib/audio";
import { Screen } from "../components/Screen";
import { MuteButton } from "../components/MuteButton";
import { ParentGateButton } from "../components/ParentGateButton";

function CategoryCard({
  category,
  visited,
  index,
  onOpen,
}: {
  category: CategoryMeta;
  visited: number;
  index: number;
  onOpen: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index, duration: 0.35, ease: "easeOut" }}
      className={`relative overflow-hidden rounded-[28px] bg-linear-to-br ${category.gradient} p-4 text-left text-white shadow-[0_8px_0_rgba(59,46,88,0.14)]`}
    >
      <div aria-hidden className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/20" />
      <div aria-hidden className="absolute -bottom-10 -left-4 h-24 w-24 rounded-full bg-white/10" />
      <div className="relative flex items-start justify-between gap-2">
        <span className="text-5xl drop-shadow-sm">{category.emoji}</span>
        <span className="rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-bold backdrop-blur-sm">
          {visited}/{category.count} ⭐
        </span>
      </div>
      <h2 className="relative mt-3 text-2xl font-bold leading-tight">{category.title}</h2>
      <p className="relative text-sm font-medium text-white/85">{category.subtitle}</p>
    </motion.button>
  );
}

function MiniGameCard({
  to,
  emoji,
  title,
  subtitle,
  gradient,
  onClick,
}: {
  to: string;
  emoji: string;
  title: string;
  subtitle: string;
  gradient: string;
  onClick: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={`flex items-center gap-3 rounded-[24px] bg-linear-to-br ${gradient} p-3.5 text-white shadow-[0_6px_0_rgba(59,46,88,0.14)] transition active:translate-y-1 active:shadow-none`}
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/20 text-2xl">
        {emoji}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-base font-bold leading-tight">{title}</span>
        <span className="block text-[11px] font-medium text-white/85">{subtitle}</span>
      </span>
    </Link>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { visitedCount, stars } = useApp();

  return (
    <Screen>
      <div className="flex items-center justify-between px-4 pt-5">
        <ParentGateButton />
        <MuteButton />
      </div>

      <div className="px-5 pb-4 pt-2 text-center">
        <div className="relative mx-auto w-fit">
          <div className="grid h-28 w-28 place-items-center rounded-full bg-white/70 shadow-[0_12px_30px_rgba(77,150,255,0.22)] backdrop-blur">
            <span className="animate-wiggle text-7xl">🦉</span>
          </div>
          <motion.span
            aria-hidden
            animate={{ y: [0, -6, 0], rotate: [0, 12, 0] }}
            transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
            className="absolute -right-4 -top-2 text-3xl"
          >
            ✨
          </motion.span>
          <motion.span
            aria-hidden
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut" }}
            className="absolute -left-4 bottom-1 text-2xl"
          >
            ⭐
          </motion.span>
        </div>

        <h1 className="mt-3 text-4xl font-bold tracking-tight">
          <span className="bg-linear-to-r from-[#FF6B6B] via-[#8B5CF6] to-[#4D96FF] bg-clip-text text-transparent">
            Belajar Yuk!
          </span>
        </h1>
        <p className="mt-1 text-sm font-medium text-ink-soft">
          Petualangan ajaib huruf, angka, warna &amp; hewan
        </p>
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-sm font-bold text-amber-600 shadow-sm">
          <span aria-hidden>⭐</span> {stars} bintang
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 px-4">
        {CATEGORIES.map((category, index) => (
          <CategoryCard
            key={category.id}
            category={category}
            visited={visitedCount(category.id)}
            index={index}
            onOpen={() => {
              sfx.pop();
              navigate(`/learn/${category.id}`);
            }}
          />
        ))}
      </div>

      <div className="mt-4 px-4">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            sfx.pop();
            navigate("/quiz");
          }}
          className="flex w-full items-center gap-4 rounded-[28px] bg-linear-to-r from-[#8B5CF6] to-[#4D96FF] p-4 text-left text-white shadow-[0_8px_0_rgba(59,46,88,0.16)]"
        >
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/20 text-4xl">
            🧠
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xl font-bold leading-tight">Kuis Tebak</span>
            <span className="block text-sm font-medium text-white/85">
              Pilih jawaban benar, dapat bintang!
            </span>
          </span>
          <span aria-hidden className="text-2xl">
            →
          </span>
        </motion.button>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <MiniGameCard
            to="/memory"
            emoji="🃏"
            title="Memory"
            subtitle="Cari kartu kembar"
            gradient="from-[#FF8FAB] to-[#F45D8C]"
            onClick={() => sfx.pop()}
          />
          <MiniGameCard
            to="/puzzle"
            emoji="🧩"
            title="Puzzle"
            subtitle="Susun gambarnya"
            gradient="from-[#2EC4B6] to-[#1A9E93]"
            onClick={() => sfx.pop()}
          />
        </div>
      </div>

      <div className="mt-6 px-6 text-center">
        <p className="text-xs font-medium text-ink-soft/70">
          Dibuat dengan ❤️ untuk anak hebat. Belajar sambil bermain!
        </p>
        <p className="mt-2 text-[11px] font-semibold text-ink-soft/60">
          © KKN INSTIKI 2026 - Desa Kelusa
        </p>
      </div>
    </Screen>
  );
}
