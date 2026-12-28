import { useEffect, useMemo, useRef, useState } from 'react'
import clues from '../lib/clues.js'
import { clash, clueList, findClue } from '../lib/clue.js'
import { canSpeak, speak, useStored } from './device.js'
import { lookUp } from './online.js'

export default function Clue({ known, board }) {
  const [text, setText] = useState('')
  const [saved, setSaved] = useStored('lookups', {}) // online answers, kept so each word is only asked once
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [big, setBig] = useState(null)
  const list = useMemo(() => clueList(clues, known), [known])
  const { entry, similar } = findClue(text, list)
  const word = text.trim()
  const online = saved[word.toLowerCase()]
  const result = entry ?? online
  const inPlay = board ? board.cards.filter((_, i) => !board.found.includes(i)) : []

  const change = (value) => { setText(value); setError('') }
  const ask = async () => {
    setBusy(true)
    setError('')
    try {
      const answer = await lookUp(word)
      setSaved((s) => ({ ...s, [word.toLowerCase()]: answer }))
    } catch (e) { setError(e.message) }
    setBusy(false)
  }
  const google = `https://translate.google.com/?sl=en&tl=sk&text=${encodeURIComponent(word)}`

  return (
    <section className="clue">
      <h1>Clue</h1>
      <form onSubmit={(e) => { e.preventDefault(); document.activeElement?.blur(); if (word && !result && !busy) ask() }}>
        <input type="search" lang="en" value={text} onChange={(e) => change(e.target.value)} disabled={busy} enterKeyHint="search"
          placeholder="English word" aria-label="English word" autoCapitalize="none" autoComplete="off" />
      </form>
      {!word && <p className="soft">Type a word, or tap the microphone on your keyboard to say it.</p>}

      <div aria-live="polite" className="answers">
        {result && entry && entry.en.toLowerCase() !== word.toLowerCase() && <p className="soft">Showing {entry.en}</p>}
        {result?.online && <p className="hint">Found online, so check it. Below each word is what it means translated back.</p>}
        {result?.options.map(({ sk, sense }) => {
          const card = clash(sk, inPlay)
          return (
            <article key={sk + sense}>
              <h2 lang="sk">{sk}</h2>
              {sense && <p className="soft">{sense}</p>}
              {card && <p className="error">Too close to {card.sk} on the table, so it may not be allowed.</p>}
              {/\s/.test(sk) && <p className="hint">More than one word in Slovak. Check that your group allows it.</p>}
              <div className="actions">
                {canSpeak && <button onClick={() => speak(sk)}>Listen</button>}
                <button onClick={() => setBig(sk)}>Show large</button>
              </div>
            </article>
          )
        })}
      </div>

      {similar.length > 0 && (
        <div className="chips" role="group" aria-label="Similar words">
          {similar.map((s) => <button key={s.en} onClick={() => change(s.en)}>{s.en}</button>)}
        </div>
      )}
      {word && !result && (
        <>
          {!similar.length && !error && <p className="soft">Not on the built-in list.</p>}
          {error ? <p className="error" role="alert">{error}</p>
            : <button className={similar.length ? '' : 'primary'} onClick={ask} disabled={busy}>{busy ? 'Looking it up…' : `Look up “${word}” online`}</button>}
        </>
      )}
      {word && (!result || result.online) && <a href={google} target="_blank" rel="noreferrer">Open in Google Translate</a>}
      {big && <Large word={big} onClose={() => setBig(null)} />}
    </section>
  )
}

function Large({ word, onClose }) {
  const ref = useRef()
  useEffect(() => { ref.current.showModal() }, [])
  const longest = Math.max(...word.split(' ').map((w) => w.length))
  return (
    <dialog ref={ref} className="large" onClose={onClose} onClick={() => ref.current.close()}>
      <button aria-label={`${word}. Tap to close`}><span lang="sk" style={{ fontSize: `min(34vh, ${210 / Math.max(4, longest)}vw)` }}>{word}</span></button>
    </dialog>
  )
}
