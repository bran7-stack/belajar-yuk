import type { LearnItem, CategoryId } from "../types";
import { letters } from "./letters";
import { numbers } from "./numbers";
import { colors } from "./colors";
import { animals } from "./animals";

const pools: Record<CategoryId, LearnItem[]> = {
  huruf: letters,
  angka: numbers,
  warna: colors,
  hewan: animals,
};

export function itemsFor(category: CategoryId): LearnItem[] {
  return pools[category];
}

export function getItem(category: CategoryId, id: string): LearnItem | undefined {
  return pools[category].find((item) => item.id === id);
}

export function countFor(category: CategoryId): number {
  return pools[category].length;
}
