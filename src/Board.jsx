import { useEffect, useRef, useState } from 'react'
import { addWords, COLORS, keyProblem, rotateKey, startingTeam } from '../lib/game.js'
import { canSpeak, shareBoard, speak } from './device.js'

// Fits the longest single word of a card to the card's width.
const fit = (text, max) => `${Math.min(max, 260 / Math.max(...text.split(/[ ]/).map((w) => w.length)))}cqw`
const NAMES = { red: 'Red', blue: 'Blue', neutral: 'Neutral', assassin: 'Assassin' }

export default function Board({ board, known, setBoard, setDeck, onNew }) {
  const { cards, key, found, added } = board
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(null)
  const problem = key && keyProblem(key)
  const missing = cards.filter((c) => !c.en).length
  const unsure = cards.filter((c) => c.en && !c.sure).map((c) => c.sk)
  const left = (color) => key.filter((c, i) => c === color && !found.includes(i)).length

  const save = (i, card, color) => {
    setBoard((b) => ({
      ...b,
      cards: b.cards.with(i, { ...card, sure: true }),
      key: color ? (b.key ?? Array(25).fill('neutral')).with(i, color) : b.key,
    }))
    setDeck((d) => {
      const before = cards[i].sk
      const next = { ...d }
      // A misread word shouldn't stay in your deck, unless you already had it before this round.
      if (card.sk !== before && added.includes(before) && !cards.some((c, n) => n !== i && c.sk === before)) delete next[before]
      return addWords(next, [card], Date.now())
    })
  }

  return (
    <section className="board">
      <header>
        {key && !hidden
          ? <p className="score"><b className="red">{left('red')} red</b><b className="blue">{left('blue')} blue</b><span>{NAMES[startingTeam(key)]} starts</span></p>
          : <p className="score"><span>{key ? 'Colours hidden' : 'Words only'}</span></p>}
        {key && <button onClick={() => setHidden(!hidden)}>{hidden ? 'Show colours' : 'Hide colours'}</button>}
      </header>
      {problem && !hidden && <p className="error" role="alert">{problem}</p>}
      {missing > 0 && <p className="hint">{missing === 1 ? '1 card needs' : `${missing} cards need`} a translation. Tap the dashed ones.</p>}
      {unsure.length > 0 && <p className="hint">Check against the table: {unsure.join(', ')}</p>}

      <div className="grid">
        {cards.map((c, i) => (
          <button key={i} onClick={() => setOpen(i)}
            className={`card ${key && !hidden ? key[i] : 'blank'} ${found.includes(i) ? 'found' : ''} ${c.en ? '' : 'missing'}`}
            aria-label={`${c.en || 'No translation yet'}, ${c.sk}${key && !hidden ? `, ${NAMES[key[i]]}` : ''}${found.includes(i) ? ', guessed' : ''}`}>
            <b style={{ fontSize: fit(c.en || '?', c.en.length > 14 ? 25 : 32) }}>{c.en || '?'}</b>
            <span style={{ fontSize: fit(c.sk, 25) }}>{c.sk}</span>
          </button>
        ))}
      </div>

      <div className="actions">
        {key && !hidden && <button onClick={() => setBoard((b) => ({ ...b, key: rotateKey(b.key) }))}>Turn colours</button>}
        <button onClick={() => shareBoard(cards, hidden ? null : key)}>Save image</button>
        <button onClick={onNew}>New round</button>
      </div>
      {open !== null && (
        <Card key={open} card={cards[open]} known={known} color={hidden ? null : key?.[open]} canColor={!hidden} found={found.includes(open)}
          onSave={(card, color) => save(open, card, color)}
          onFound={() => setBoard((b) => ({ ...b, found: b.found.includes(open) ? b.found.filter((n) => n !== open) : [...b.found, open] }))}
          onClose={() => setOpen(null)} />
      )}
    </section>
  )
}

function Card({ card, known, color, canColor, found, onSave, onFound, onClose }) {
  const ref = useRef()
  const [editing, setEditing] = useState(!card.en)
  const [sk, setSk] = useState(card.sk)
  useEffect(() => { ref.current.showModal() }, [])
  const close = () => ref.current.close()

  const word = sk.trim().toLocaleUpperCase('sk')
  const listed = known.some((w) => w.sk === word)

  const submit = (e) => {
    e.preventDefault()
    const f = new FormData(e.target)
    const typed = f.get('en').trim(), listed = known.find((w) => w.sk === word)
    if (!word || (!typed && !listed)) return
    // If only the Slovak was corrected, take the meaning from the list.
    const useList = listed && (!typed || typed === card.en) && word !== card.sk
    onSave({ sk: word, en: useList ? listed.en : typed, note: useList ? listed.note : word === card.sk ? card.note : '' })
    setEditing(false)
  }

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && close()}>
      <div className="sheet">
        {editing ? (
          <form onSubmit={submit}>
            <label className="field">Slovak<input lang="sk" value={sk} onChange={(e) => setSk(e.target.value)} autoCapitalize="characters" autoCorrect="off" required /></label>
            <label className="field">English<input name="en" defaultValue={card.en} required={!listed} placeholder={listed ? 'Filled in from the list' : ''} /></label>
            {!listed && <a href={`https://translate.google.com/?sl=sk&tl=en&text=${encodeURIComponent(word.toLocaleLowerCase('sk'))}`} target="_blank" rel="noreferrer">Look it up in Google Translate</a>}
            <button className="primary">Save word</button>
          </form>
        ) : (
          <>
            <h2 lang="sk">{card.sk}</h2>
            <p className="meaning">{card.en}</p>
            {card.note && <p className="note">{card.note}</p>}
            <div className="actions">
              {canSpeak && <button onClick={() => speak(card.sk)}>Listen</button>}
              <button onClick={() => setEditing(true)}>Fix word</button>
            </div>
            {canColor && (
              <div className="swatches" role="group" aria-label="Colour">
                {COLORS.map((c) => (
                  <button key={c} className={c} aria-pressed={c === color} onClick={() => onSave(card, c)}>{NAMES[c]}</button>
                ))}
              </div>
            )}
            <button className="primary" onClick={() => { onFound(); close() }}>{found ? 'Put back in play' : 'Mark as guessed'}</button>
          </>
        )}
        <button className="plain" onClick={close}>Close</button>
      </div>
    </dialog>
  )
}
