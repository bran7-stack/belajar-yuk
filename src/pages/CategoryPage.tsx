import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getCategory } from "../data/categories";
import { itemsFor } from "../data/items";
import type { CategoryMeta, LearnItem } from "../types";
import { useApp } from "../lib/app-state";
import { sfx } from "../lib/audio";
import { Screen } from "../components/Screen";
import { PageHeader } from "../components/PageHeader";

function ItemFace({ item }: { item: LearnItem }) {
  switch (item.kind) {
    case "letter":
      return (
        <span className="text-4xl font-bold leading-none text-[#FF5A6E] sm:text-5xl">
          {item.upper}
          <span className="text-[0.7em]">{item.lower}</span>
        </span>
      );
    case "number":
      return (
        <span className="text-4xl font-bold leading-none text-[#4D7CFF] sm:text-5xl">
          {item.value}
        </span>
      );
    case "color":
      return (
        <>
          <span
            className="h-12 w-12 rounded-full shadow-inner ring-2 ring-white sm:h-14 sm:w-14"
            style={{
              backgroundColor: item.hex,
              boxShadow: "inset 0 0 0 1px rgba(59,46,88,0.08)",
            }}
          />
          <span className="mt-1.5 px-1 text-center text-xs font-bold leading-tight text-ink">
            {item.name}
          </span>
        </>
      );
    case "animal":
      return (
        <>
          <span className="text-4xl leading-none sm:text-5xl">{item.emoji}</span>
          <span className="mt-1 px-1 text-center text-[11px] font-bold leading-tight text-ink">
            {item.name}
          </span>
        </>
      );
  }
}

function ItemCard({
  item,
  accent,
  visited,
  onOpen,
}: {
  item: LearnItem;
  accent: string;
  visited: boolean;
  onOpen: () => void;
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      onClick={onOpen}
      aria-label={item.kind === "letter" ? `Huruf ${item.upper}` : item.kind === "number" ? `Angka ${item.value}` : item.kind === "color" ? `Warna ${item.name}` : item.name}
      className={`relative flex aspect-square flex-col items-center justify-center rounded-[22px] bg-white/95 shadow-[0_5px_0_rgba(59,46,88,0.1)] transition ${
        visited ? "ring-4 ring-amber-300" : ""
      }`}
      style={item.kind === "letter" || item.kind === "number" ? { color: accent } : undefined}
    >
      <ItemFace item={item} />
      {visited ? (
        <span
          aria-hidden
          className="absolute -right-1.5 -top-1.5 grid h-7 w-7 place-items-center rounded-full bg-amber-300 text-sm shadow-md"
        >
          ⭐
        </span>
      ) : null}
    </motion.button>
  );
}

function CategoryContent({ category }: { category: CategoryMeta }) {
  const navigate = useNavigate();
  const { visited } = useApp();
  const items = itemsFor(category.id);
  const learned = items.filter((item) => visited[category.id].includes(item.id)).length;
  const progress = items.length === 0 ? 0 : (learned / items.length) * 100;
  const columns =
    category.id === "huruf" || category.id === "angka"
      ? "grid-cols-4"
      : "grid-cols-3";

  return (
    <Screen>
      <PageHeader
        title={category.title}
        emoji={category.emoji}
        back="/"
        right={
          <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-ink-soft">
            {learned}/{items.length}
          </span>
        }
      />

      <div className="mx-4 mb-4 rounded-2xl bg-white/75 p-3 shadow-sm">
        <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-ink-soft">
          <span>Sudah dipelajari</span>
          <span>
            {learned}/{items.length} ⭐
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-ink/10">
          <motion.div
            className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{ backgroundColor: category.accent }}
          />
        </div>
      </div>

      {learned === items.length ? (
        <div className="mx-4 mb-4 rounded-2xl bg-amber-100 px-4 py-3 text-center text-sm font-bold text-amber-700">
          🎉 Semua {category.title.toLowerCase()} sudah dipelajari. Hebat!
        </div>
      ) : null}

      <div className={`grid ${columns} gap-2.5 px-4 pb-6 sm:gap-3`}>
        {items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            accent={category.accent}
            visited={visited[category.id].includes(item.id)}
            onOpen={() => {
              sfx.pop();
              navigate(`/learn/${category.id}/${item.id}`);
            }}
          />
        ))}
      </div>
    </Screen>
  );
}

export default function CategoryPage() {
  const { categoryId } = useParams();
  const category = getCategory(categoryId);

  if (!category) {
    return (
      <Screen>
        <PageHeader title="Belum ketemu" emoji="🧐" back="/" />
        <p className="px-6 text-center text-ink-soft">Kategori ini tidak ada. Yuk kembali ke beranda!</p>
      </Screen>
    );
  }

  return <CategoryContent key={category.id} category={category} />;
}
