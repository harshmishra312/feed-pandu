// Pure counting rules. No Phaser in here, so it can be tested with `npm test`.

export const NUMBERS = [1, 2, 3, 4, 5];

function shuffle(items, random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Deals 1 to 5 in a shuffled order, then reshuffles. Every number appears once
// in each set of five, and no number is asked twice in a row.
export function createRoundPicker(random = Math.random) {
  let bag = [];
  let last = null;
  return function next() {
    if (bag.length === 0) {
      bag = shuffle(NUMBERS, random);
      if (bag[0] === last) bag.push(bag.shift());
    }
    last = bag.shift();
    return last;
  };
}

export function isCorrect(fed, target) {
  return fed === target;
}
