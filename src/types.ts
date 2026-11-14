export type CategoryId = "huruf" | "angka" | "warna" | "hewan";

export interface CategoryMeta {
  id: CategoryId;
  title: string;
  subtitle: string;
  emoji: string;
  count: number;
  gradient: string;
  soft: string;
  accent: string;
}

export interface LetterItem {
  kind: "letter";
  id: string;
  upper: string;
  lower: string;
  word: string;
  emoji: string;
}

export interface NumberItem {
  kind: "number";
  id: string;
  value: number;
  word: string;
  emoji: string;
  noun: string;
}

export interface ColorExample {
  emoji: string;
  label: string;
}

export interface ColorItem {
  kind: "color";
  id: string;
  name: string;
  hex: string;
  darkText: boolean;
  examples: ColorExample[];
}

export type AnimalSoundStyle =
  | "moo"
  | "meow"
  | "bark"
  | "bleat"
  | "cluck"
  | "quack"
  | "neigh"
  | "trumpet"
  | "roar"
  | "growl"
  | "squeak"
  | "chirp"
  | "buzz"
  | "splash"
  | "hiss"
  | "croak"
  | "hoot"
  | "crunch"
  | "whoosh";

export interface AnimalItem {
  kind: "animal";
  id: string;
  name: string;
  emoji: string;
  sound: string | null;
  soundStyle: AnimalSoundStyle | null;
  fact: string;
}

export type LearnItem = LetterItem | NumberItem | ColorItem | AnimalItem;

export interface QuizQuestion {
  id: string;
  category: CategoryId;
  targetId: string;
  prompt: string;
  speech: string;
  optionIds: string[];
}

export interface PuzzleMeta {
  id: string;
  name: string;
  emoji: string;
  from: string;
  to: string;
}
