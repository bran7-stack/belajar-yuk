import type { ColorItem } from "../types";

export const colors: ColorItem[] = [
  {
    kind: "color",
    id: "merah",
    name: "Merah",
    hex: "#FF5A5F",
    darkText: false,
    examples: [
      { emoji: "🍎", label: "apel" },
      { emoji: "🌹", label: "mawar" },
      { emoji: "🚗", label: "mobil" },
    ],
  },
  {
    kind: "color",
    id: "oranye",
    name: "Oranye",
    hex: "#FF9F43",
    darkText: false,
    examples: [
      { emoji: "🍊", label: "jeruk" },
      { emoji: "🥕", label: "wortel" },
      { emoji: "🦊", label: "rubah" },
    ],
  },
  {
    kind: "color",
    id: "kuning",
    name: "Kuning",
    hex: "#FFD93D",
    darkText: true,
    examples: [
      { emoji: "☀️", label: "matahari" },
      { emoji: "🍌", label: "pisang" },
      { emoji: "🐥", label: "anak ayam" },
    ],
  },
  {
    kind: "color",
    id: "hijau",
    name: "Hijau",
    hex: "#58C27D",
    darkText: false,
    examples: [
      { emoji: "🥦", label: "brokoli" },
      { emoji: "🌳", label: "pohon" },
      { emoji: "🐸", label: "katak" },
    ],
  },
  {
    kind: "color",
    id: "tosca",
    name: "Tosca",
    hex: "#2EC4B6",
    darkText: false,
    examples: [
      { emoji: "🐢", label: "kura-kura" },
      { emoji: "🌊", label: "laut" },
      { emoji: "💎", label: "permata" },
    ],
  },
  {
    kind: "color",
    id: "biru",
    name: "Biru",
    hex: "#4D96FF",
    darkText: false,
    examples: [
      { emoji: "🐳", label: "paus" },
      { emoji: "👖", label: "celana" },
      { emoji: "🫐", label: "blueberry" },
    ],
  },
  {
    kind: "color",
    id: "ungu",
    name: "Ungu",
    hex: "#9B5DE5",
    darkText: false,
    examples: [
      { emoji: "🍇", label: "anggur" },
      { emoji: "☂️", label: "payung" },
      { emoji: "🔮", label: "kristal" },
    ],
  },
  {
    kind: "color",
    id: "pink",
    name: "Pink",
    hex: "#FF8FAB",
    darkText: true,
    examples: [
      { emoji: "🌸", label: "bunga sakura" },
      { emoji: "🐷", label: "babi" },
      { emoji: "🩷", label: "hati" },
    ],
  },
  {
    kind: "color",
    id: "coklat",
    name: "Coklat",
    hex: "#A9714B",
    darkText: false,
    examples: [
      { emoji: "🍫", label: "cokelat" },
      { emoji: "🐻", label: "beruang" },
      { emoji: "🪵", label: "kayu" },
    ],
  },
  {
    kind: "color",
    id: "hitam",
    name: "Hitam",
    hex: "#2F2F3A",
    darkText: false,
    examples: [
      { emoji: "🐈‍⬛", label: "kucing hitam" },
      { emoji: "🌑", label: "bulan baru" },
      { emoji: "🎩", label: "topi" },
    ],
  },
  {
    kind: "color",
    id: "putih",
    name: "Putih",
    hex: "#FFFFFF",
    darkText: true,
    examples: [
      { emoji: "⚪", label: "bola" },
      { emoji: "🥛", label: "susu" },
      { emoji: "☁️", label: "awan" },
    ],
  },
  {
    kind: "color",
    id: "abu-abu",
    name: "Abu-abu",
    hex: "#A0A6B1",
    darkText: true,
    examples: [
      { emoji: "🐘", label: "gajah" },
      { emoji: "🪨", label: "batu" },
      { emoji: "🌫️", label: "kabut" },
    ],
  },
];

export function getColor(id: string): ColorItem | undefined {
  return colors.find((color) => color.id === id);
}
