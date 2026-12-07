import type { CategoryId, LearnItem } from "../types";
import { itemsFor } from "../data/items";

/* Teks untuk suara dan untuk layar sengaja dipisah: layar tetap menulis "B",
   suara memakai ejaan fonetik Indonesia ("be") supaya tidak dibaca bahasa Inggris. */

const LETTER_NAMES: Record<string, string> = {
  A: "a",
  B: "be",
  C: "ce",
  D: "de",
  E: "e",
  F: "ef",
  G: "ge",
  H: "ha",
  I: "i",
  J: "je",
  K: "ka",
  L: "el",
  M: "em",
  N: "en",
  O: "o",
  P: "pe",
  Q: "ki",
  R: "er",
  S: "es",
  T: "te",
  U: "u",
  V: "ve",
  W: "we",
  X: "eks",
  Y: "ye",
  Z: "zet",
};

export function letterName(upper: string): string {
  return LETTER_NAMES[upper.toUpperCase()] ?? upper;
}

export function narrationFor(item: LearnItem): string {
  switch (item.kind) {
    case "letter":
      return `Ini huruf ${letterName(item.upper)}. ${letterName(item.upper)} untuk ${item.word}.`;
    case "number":
      return `Ini angka ${item.word}. Ada ${item.word} ${item.noun}.`;
    case "color":
      return `Ini warna ${item.name.toLowerCase()}. Contohnya ${item.examples[0].label} dan ${item.examples[1].label}.`;
    case "animal":
      return `Ini ${item.name.toLowerCase()}. ${item.sound ? `${item.name} berbunyi ${item.sound}. ` : ""}${item.fact}`;
  }
}

export function quizTextFor(item: LearnItem): { prompt: string; speech: string } {
  switch (item.kind) {
    case "letter":
      return {
        prompt: `Mana huruf ${item.upper}?`,
        speech: `Mana huruf ${letterName(item.upper)}?`,
      };
    case "number":
      return {
        prompt: `Mana angka ${item.value}?`,
        speech: `Mana angka ${item.word}?`,
      };
    case "color":
      return {
        prompt: `Mana warna ${item.name.toLowerCase()}?`,
        speech: `Mana warna ${item.name.toLowerCase()}?`,
      };
    case "animal":
      return {
        prompt: `Mana hewan ${item.name.toLowerCase()}?`,
        speech: `Mana hewan ${item.name.toLowerCase()}?`,
      };
  }
}

export function countLine(value: number, noun: string): string {
  return `Ada ${value} ${noun}.`;
}

export function praiseLine(earned: number): string {
  return earned > 0
    ? `Hebat! Kamu mendapat ${earned} bintang.`
    : "Hebat! Kamu sudah mencoba.";
}

export const VOICE_PREVIEW: Record<"gadis" | "ardi", string> = {
  gadis: "Halo! Aku suara perempuan. Ayo belajar bersama!",
  ardi: "Halo! Aku suara laki-laki. Ayo belajar bersama!",
};

const ALL_ITEMS = (["huruf", "angka", "warna", "hewan"] as CategoryId[]).flatMap(
  (category) => itemsFor(category),
);

/** Semua kalimat yang dibacakan aplikasi. Dipakai generator audio & manifest. */
export const ALL_VOICE_LINES: string[] = Array.from(
  new Set([
    ...ALL_ITEMS.map(narrationFor),
    ...ALL_ITEMS.map((item) => quizTextFor(item).speech),
    ...ALL_ITEMS.filter((item) => item.kind === "number").map((item) =>
      countLine(item.value, item.noun),
    ),
    ...Array.from({ length: 9 }, (_, earned) => praiseLine(earned)),
    ...Object.values(VOICE_PREVIEW),
  ]),
);
