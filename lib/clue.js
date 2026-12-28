// Finds the Slovak for an English clue, and checks it against the words on the table.
import { plain } from './match.js'

// The clue list, plus every card word the app knows that isn't on it yet.
export function clueList(clues, cardWords) {
  const list = new Map(clues.map((c) => [c.en.toLowerCase(), c]))
  for (const { sk, en } of cardWords) {
    for (const part of en.replace(/\s*\(.*?\)/g, '').split('/')) {
      const word = part.trim(), id = word.toLowerCase()
      if (!word || list.has(id)) continue
      const lower = sk.toLocaleLowerCase('sk')
      // Names keep their capital: Beijing gives Peking, not peking.
      const name = /^\p{Lu}/u.test(word)
      list.set(id, { en: word, options: [{ sk: name ? sk[0] + lower.slice(1) : lower, sense: '' }] })
    }
  }
  return list
}

// "The Dogs", "running" and "stopped" should find dog, run and stop.
function forms(text) {
  const q = text.trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' ')
  const w = q.replace(/^(the|a|an|to) /, '')
  const cut = (end, add = '') => (w.endsWith(end) && w.length > end.length + 2 ? [w.slice(0, -end.length) + add] : [])
  const verbs = ['ing', 'ed'].flatMap((end) => cut(end).flatMap((s) => [s, `${s}e`, ...(s.at(-1) === s.at(-2) ? [s.slice(0, -1)] : [])]))
  return [q, w, ...cut('ies', 'y'), ...cut('es'), ...cut('s'), ...verbs]
}

export function findClue(text, list) {
  const tries = forms(text), start = tries[1]
  if (!start) return { entry: null, similar: [] }
  const entry = tries.map((t) => list.get(t)).find(Boolean) ?? null
  const similar = start.length < 2 ? [] : [...list.values()]
    .filter((c) => c !== entry && c.en.toLowerCase().startsWith(start))
    .sort((a, b) => a.en.length - b.en.length || a.en.localeCompare(b.en))
    .slice(0, 6)
  return { entry, similar }
}

// The rules don't allow a clue that is, contains or is a form of a word still on the table.
export function clash(clue, cards) {
  const c = plain(clue)
  return cards.find(({ sk }) => {
    const w = plain(sk), short = Math.min(c.length, w.length)
    if (!short) return false
    if (c === w) return true
    if (short >= 4 && (c.includes(w) || w.includes(c))) return true
    let same = 0
    while (same < short && c[same] === w[same]) same++
    return same >= 4 && same >= short - 2 && same / Math.max(c.length, w.length) >= 0.55
  }) ?? null
}
