import type { NumberItem } from "../types";

const numberWords = [
  "nol",
  "satu",
  "dua",
  "tiga",
  "empat",
  "lima",
  "enam",
  "tujuh",
  "delapan",
  "sembilan",
  "sepuluh",
  "sebelas",
  "dua belas",
  "tiga belas",
  "empat belas",
  "lima belas",
  "enam belas",
  "tujuh belas",
  "delapan belas",
  "sembilan belas",
  "dua puluh",
];

const countingObjects = [
  { emoji: "⭐", noun: "bintang" },
  { emoji: "🎈", noun: "balon" },
  { emoji: "🍎", noun: "apel" },
  { emoji: "🐟", noun: "ikan" },
  { emoji: "🌸", noun: "bunga" },
  { emoji: "🍪", noun: "kue" },
  { emoji: "🐝", noun: "lebah" },
  { emoji: "🍓", noun: "stroberi" },
  { emoji: "🦋", noun: "kupu-kupu" },
  { emoji: "🎁", noun: "hadiah" },
];

export const numbers: NumberItem[] = Array.from({ length: 20 }, (_, index) => {
  const value = index + 1;
  const object = countingObjects[index % countingObjects.length];
  return {
    kind: "number",
    id: String(value),
    value,
    word: numberWords[value],
    emoji: object.emoji,
    noun: object.noun,
  };
});

export function getNumber(id: string): NumberItem | undefined {
  return numbers.find((item) => item.id === id);
}
