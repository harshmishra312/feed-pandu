// The shape of a child's saved progress, and how a finished attempt changes it.

import { NUMBERS } from './rounds.js';

const count = (value) => (Number.isInteger(value) && value > 0 ? value : 0);

// Also repairs missing or damaged saves, so old data can never crash the game.
export function normalizeProgress(raw) {
  const perNumber = {};
  for (const n of NUMBERS) {
    const saved = raw?.perNumber?.[n];
    perNumber[n] = { correct: count(saved?.correct), tries: count(saved?.tries) };
  }
  return { stars: count(raw?.stars), perNumber };
}

export function recordAttempt(progress, target, correct) {
  const next = normalizeProgress(progress);
  next.perNumber[target].tries += 1;
  if (correct) {
    next.perNumber[target].correct += 1;
    next.stars += 1;
  }
  return next;
}
