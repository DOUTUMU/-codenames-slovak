export const COLORS = ['red', 'blue', 'neutral', 'assassin']

// Turns the 5x5 key a quarter turn clockwise.
export const rotateKey = (key) => key.map((_, i) => key[(4 - (i % 5)) * 5 + Math.floor(i / 5)])

export const count = (key, color) => key.filter((c) => c === color).length

export const startingTeam = (key) => (count(key, 'red') > count(key, 'blue') ? 'red' : 'blue')

// A real key card has 9 + 8 + 7 + 1. Anything else means a colour was changed by hand and isn't finished.
export function keyProblem(key) {
  const [r, b, n, a] = COLORS.map((c) => count(key, c))
  const ok = Math.max(r, b) === 9 && Math.min(r, b) === 8 && n === 7 && a === 1
  return ok ? '' : `The colours don't add up: ${r} red, ${b} blue, ${n} neutral, ${a} assassin. It should be 9, 8, 7 and 1. Tap a card to fix it.`
}

// ---- Learning: a small spaced-repetition deck, { [slovak]: { sk, en, note, box, due, seen } } ----
const DAY = 86_400_000
const WAIT = [0, 1, 3, 7, 14, 30] // days until a word in each box comes back
export const LEARNED_BOX = 4

export function addWords(deck, cards, now) {
  const next = { ...deck }
  for (const { sk, en, note } of cards) {
    if (sk && en) next[sk] = { box: 0, due: 0, ...next[sk], sk, en, note, seen: now }
  }
  return next
}

export function answer(deck, sk, knew, now) {
  const box = knew ? Math.min(deck[sk].box + 1, WAIT.length - 1) : 0
  return { ...deck, [sk]: { ...deck[sk], box, due: now + WAIT[box] * DAY } }
}

// Words you've started and are due come first, then new ones from your latest boards.
export const session = (deck, now, size = 10) =>
  Object.values(deck)
    .filter((w) => w.due <= now)
    .sort((a, b) => (b.due > 0) - (a.due > 0) || b.seen - a.seen)
    .slice(0, size)
    .map((w) => w.sk)
