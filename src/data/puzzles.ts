import type { PuzzleMeta } from "../types";

export const puzzles: PuzzleMeta[] = [
  { id: "singa", name: "Singa", emoji: "🦁", from: "#FFE066", to: "#FF9F43" },
  { id: "gajah", name: "Gajah", emoji: "🐘", from: "#A8D8FF", to: "#4D96FF" },
  { id: "roket", name: "Roket", emoji: "🚀", from: "#C7B9FF", to: "#8B5CF6" },
  { id: "pelangi", name: "Pelangi", emoji: "🌈", from: "#BFEFFF", to: "#FFD1E8" },
  { id: "ikan", name: "Ikan", emoji: "🐠", from: "#B7F5E3", to: "#2EC4B6" },
  { id: "istana", name: "Istana", emoji: "🏰", from: "#FFD7E5", to: "#FF8FAB" },
];

function puzzleSvg(puzzle: PuzzleMeta): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${puzzle.from}"/><stop offset="1" stop-color="${puzzle.to}"/></linearGradient></defs><rect width="600" height="600" fill="url(#bg)"/><circle cx="86" cy="92" r="42" fill="#ffffff" opacity="0.22"/><circle cx="520" cy="500" r="78" fill="#ffffff" opacity="0.16"/><circle cx="512" cy="96" r="24" fill="#ffffff" opacity="0.2"/><text x="300" y="330" font-size="250" text-anchor="middle" dominant-baseline="central">${puzzle.emoji}</text></svg>`;
}

export function puzzleImageUrl(puzzle: PuzzleMeta): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(puzzleSvg(puzzle))}`;
}
