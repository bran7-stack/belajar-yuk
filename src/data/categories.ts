import type { CategoryId, CategoryMeta } from "../types";

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "huruf",
    title: "Huruf",
    subtitle: "Kenali A sampai Z",
    emoji: "🔤",
    count: 26,
    gradient: "from-[#FF9A9E] to-[#FF5A6E]",
    soft: "#FFF0F1",
    accent: "#FF6B7A",
  },
  {
    id: "angka",
    title: "Angka",
    subtitle: "Hitung 1 sampai 20",
    emoji: "🔢",
    count: 20,
    gradient: "from-[#6EC6FF] to-[#4D7CFF]",
    soft: "#EEF5FF",
    accent: "#4D7CFF",
  },
  {
    id: "warna",
    title: "Warna",
    subtitle: "Dunia penuh warna",
    emoji: "🎨",
    count: 12,
    gradient: "from-[#FFD86B] to-[#FF9F43]",
    soft: "#FFF7E6",
    accent: "#FF9F43",
  },
  {
    id: "hewan",
    title: "Hewan",
    subtitle: "Kenali suara mereka",
    emoji: "🦁",
    count: 24,
    gradient: "from-[#8CE99A] to-[#38B26A]",
    soft: "#EEFBF1",
    accent: "#38B26A",
  },
];

export function getCategory(id: string | undefined): CategoryMeta | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

export function isCategoryId(value: string | undefined): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value);
}
