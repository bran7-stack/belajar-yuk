import type { LetterItem } from "../types";

export const letters: LetterItem[] = [
  { kind: "letter", id: "a", upper: "A", lower: "a", word: "Apel", emoji: "🍎" },
  { kind: "letter", id: "b", upper: "B", lower: "b", word: "Bola", emoji: "⚽" },
  { kind: "letter", id: "c", upper: "C", lower: "c", word: "Cicak", emoji: "🦎" },
  { kind: "letter", id: "d", upper: "D", lower: "d", word: "Domba", emoji: "🐑" },
  { kind: "letter", id: "e", upper: "E", lower: "e", word: "Es Krim", emoji: "🍦" },
  { kind: "letter", id: "f", upper: "F", lower: "f", word: "Foto", emoji: "📷" },
  { kind: "letter", id: "g", upper: "G", lower: "g", word: "Gajah", emoji: "🐘" },
  { kind: "letter", id: "h", upper: "H", lower: "h", word: "Harimau", emoji: "🐯" },
  { kind: "letter", id: "i", upper: "I", lower: "i", word: "Ikan", emoji: "🐟" },
  { kind: "letter", id: "j", upper: "J", lower: "j", word: "Jeruk", emoji: "🍊" },
  { kind: "letter", id: "k", upper: "K", lower: "k", word: "Kucing", emoji: "🐱" },
  { kind: "letter", id: "l", upper: "L", lower: "l", word: "Lampu", emoji: "💡" },
  { kind: "letter", id: "m", upper: "M", lower: "m", word: "Mangga", emoji: "🥭" },
  { kind: "letter", id: "n", upper: "N", lower: "n", word: "Nanas", emoji: "🍍" },
  { kind: "letter", id: "o", upper: "O", lower: "o", word: "Ombak", emoji: "🌊" },
  { kind: "letter", id: "p", upper: "P", lower: "p", word: "Pisang", emoji: "🍌" },
  { kind: "letter", id: "q", upper: "Q", lower: "q", word: "Quran", emoji: "📖" },
  { kind: "letter", id: "r", upper: "R", lower: "r", word: "Roti", emoji: "🍞" },
  { kind: "letter", id: "s", upper: "S", lower: "s", word: "Sapi", emoji: "🐮" },
  { kind: "letter", id: "t", upper: "T", lower: "t", word: "Topi", emoji: "🧢" },
  { kind: "letter", id: "u", upper: "U", lower: "u", word: "Ular", emoji: "🐍" },
  { kind: "letter", id: "v", upper: "V", lower: "v", word: "Vas", emoji: "🏺" },
  { kind: "letter", id: "w", upper: "W", lower: "w", word: "Wortel", emoji: "🥕" },
  { kind: "letter", id: "x", upper: "X", lower: "x", word: "Xilofon", emoji: "🎹" },
  { kind: "letter", id: "y", upper: "Y", lower: "y", word: "Yoyo", emoji: "🪀" },
  { kind: "letter", id: "z", upper: "Z", lower: "z", word: "Zebra", emoji: "🦓" },
];

export function getLetter(id: string): LetterItem | undefined {
  return letters.find((letter) => letter.id === id);
}
