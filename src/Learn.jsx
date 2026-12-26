import { useState } from 'react'
import { answer, LEARNED_BOX, session } from '../lib/game.js'
import { canSpeak, speak } from './device.js'

export function Practise({ deck, setDeck }) {
  const [queue, setQueue] = useState(() => session(deck, Date.now()))
  const [total, setTotal] = useState(queue.length)
  const [shown, setShown] = useState(false)
  const word = deck[queue[0]]

  const start = () => { const q = session(deck, Date.now()); setQueue(q); setTotal(q.length); setShown(false) }
  const mark = (knew) => {
    // A missed word comes back at the end of this set, and then counts as not known yet.
    setDeck((d) => answer(d, word.sk, knew, Date.now()))
    setQueue(([first, ...rest]) => (knew ? rest : [...rest, first]))
    setShown(false)
  }

  if (!word) {
    const more = session(deck, Date.now()).length
    return (
      <section className="practise done">
        <h1>{total ? 'Set finished' : 'Nothing to practise today'}</h1>
        <p>{more ? 'There are more words waiting if you want another set.' : 'Words you knew come back in a day or more. Play a round to add new ones.'}</p>
        {more > 0 && <button className="primary" onClick={start}>Practise {more} more</button>}
      </section>
    )
  }

  return (
    <section className="practise">
      <progress value={total - queue.length} max={total} aria-label="Progress in this set" />
      <div className="flash">
        <h1 lang="sk">{word.sk}</h1>
        {shown && <><p className="meaning">{word.en}</p>{word.note && <p className="note">{word.note}</p>}</>}
      </div>
      {canSpeak && <button className="plain" onClick={() => speak(word.sk)}>Listen</button>}
      {shown
        ? <div className="pair"><button onClick={() => mark(false)}>Not yet</button><button className="primary" onClick={() => mark(true)}>Knew it</button></div>
        : <button className="primary" onClick={() => setShown(true)}>Show meaning</button>}
    </section>
  )
}

export function Words({ words, learned }) {
  const [q, setQ] = useState('')
  // Search ignores accents, so "macka" finds MAČKA.
  const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const list = words
    .filter((w) => plain(`${w.sk} ${w.en}`).includes(plain(q.trim())))
    .sort((a, b) => a.sk.localeCompare(b.sk, 'sk'))
  return (
    <section className="words">
      <h1>{words.length} words</h1>
      <p>{learned} learned so far. A word counts once you've known it {LEARNED_BOX} times in a row.</p>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search Slovak or English" aria-label="Search words" />
      <ul>
        {list.map((w) => (
          <li key={w.sk}>
            <button onClick={() => canSpeak && speak(w.sk)} aria-label={`Listen to ${w.sk}, ${w.en}`}>
              <b lang="sk">{w.sk}</b><span>{w.en}</span>
              <meter min="0" max={LEARNED_BOX} value={Math.min(w.box, LEARNED_BOX)} />
            </button>
          </li>
        ))}
      </ul>
      {!list.length && <p>No words match. New ones are added each time you read a board.</p>}
    </section>
  )
}
