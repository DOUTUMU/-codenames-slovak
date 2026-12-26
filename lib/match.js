// Turns what the camera read into a word from the list, forgiving a wrong letter or accent.
export const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase().replace(/[^A-Z]/g, '')

function edits(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] !== b[j - 1]))
    prev = cur
  }
  return prev[b.length]
}

// Returns { word, score }: score 1 is a perfect read, word is null when nothing on the list is close.
export function match(text, words) {
  const raw = text.toLocaleUpperCase('sk').replace(/[^\p{Lu}]/gu, ''), t = plain(raw)
  if (t.length < 2) return { word: null, score: 0 }
  let best = { word: null, score: 0 }
  for (const w of words) {
    const p = plain(w.sk), d = edits(t, p), size = Math.max(t.length, p.length)
    if (d > (size > 8 ? 3 : size > 6 ? 2 : size > 3 ? 1 : 0)) continue
    const score = 1 - d / size - edits(raw, w.sk) * 0.01 // accents only break ties
    if (score > best.score) best = { word: w, score }
  }
  return best
}
