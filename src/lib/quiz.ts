import type { CategoryId, LearnItem, QuizQuestion } from "../types";
import { itemsFor } from "../data/items";
import { quizTextFor } from "./narration";
import { shuffle } from "./random";

const ALL_CATEGORIES: CategoryId[] = ["huruf", "angka", "warna", "hewan"];

export function buildQuizQuestions(
  choice: CategoryId | "campur",
  count = 8,
): QuizQuestion[] {
  const targets: { category: CategoryId; item: LearnItem }[] = [];

  if (choice === "campur") {
    const categories = shuffle(ALL_CATEGORIES);
    const perCategory = Math.ceil(count / categories.length);
    categories.forEach((category) => {
      shuffle(itemsFor(category))
        .slice(0, perCategory)
        .forEach((item) => targets.push({ category, item }));
    });
  } else {
    shuffle(itemsFor(choice))
      .slice(0, count)
      .forEach((item) => targets.push({ category: choice, item }));
  }

  return shuffle(targets)
    .slice(0, count)
    .map(({ category, item }, index) => {
      const distractors = shuffle(
        itemsFor(category).filter((candidate) => candidate.id !== item.id),
      ).slice(0, 3);
      const options = shuffle([item, ...distractors]);
      const { prompt, speech } = quizTextFor(item);
      return {
        id: `${category}-${item.id}-${index}`,
        category,
        targetId: item.id,
        prompt,
        speech,
        optionIds: options.map((option) => option.id),
      };
    });
}
