import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoundPicker, isCorrect, fedAfterRetry, NUMBERS } from '../src/game/rounds.js';
import { normalizeProgress, recordAttempt } from '../src/game/progress.js';

test('every set of five rounds contains 1 to 5, with no repeats in a row', () => {
  for (let run = 0; run < 500; run++) {
    const next = createRoundPicker();
    const dealt = Array.from({ length: 25 }, next);
    for (let i = 0; i < 25; i += 5) {
      assert.deepEqual(dealt.slice(i, i + 5).sort(), NUMBERS);
    }
    dealt.forEach((n, i) => assert.notEqual(n, dealt[i - 1]));
  }
});

test('only the exact amount is correct', () => {
  assert.equal(isCorrect(3, 3), true);
  assert.equal(isCorrect(2, 3), false);
  assert.equal(isCorrect(4, 3), false);
});

test('a retry never leaves more bananas than the target', () => {
  for (const target of NUMBERS) {
    for (let fed = 0; fed <= 8; fed++) {
      if (fed === target) continue;
      const kept = fedAfterRetry(fed, target);
      assert.ok(kept >= 0 && kept <= target && kept <= fed);
    }
  }
});

test('attempts update stars and per-number counts without changing the original', () => {
  const start = normalizeProgress(null);
  const wrong = recordAttempt(start, 4, false);
  const right = recordAttempt(wrong, 4, true);
  assert.equal(start.perNumber[4].tries, 0);
  assert.deepEqual(right.perNumber[4], { correct: 1, tries: 2 });
  assert.equal(wrong.stars, 0);
  assert.equal(right.stars, 1);
});

test('damaged saves are repaired', () => {
  const fixed = normalizeProgress({ stars: 'lots', perNumber: { 2: { correct: -4, tries: 3 } } });
  assert.equal(fixed.stars, 0);
  assert.deepEqual(fixed.perNumber[2], { correct: 0, tries: 3 });
  assert.deepEqual(fixed.perNumber[5], { correct: 0, tries: 0 });
});
