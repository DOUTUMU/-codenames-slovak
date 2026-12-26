import { useEffect, useRef, useState } from 'react'
import { centres, defaultCorners, findKeyCorners, findLabels, findWordCorners, readKey } from '../lib/vision.js'
import { openPhoto, prepareEngine, readWords } from './reader.js'

const FILL = { red: '#b63a2b', blue: '#2d64a3', neutral: '#e6d6b8', assassin: '#0a0f18' }
const nextFrame = () => new Promise((r) => setTimeout(r, 30)) // lets the screen update before the heavy work

export default function NewRound({ known, onDone, onCancel }) {
  const [words, setWords] = useState(null)
  const [key, setKey] = useState(null)
  const [reading, setReading] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { prepareEngine().catch(() => {}) }, []) // start loading while the photos are being taken

  const pick = (set, find) => async (file) => {
    setError('')
    set({ busy: true })
    try {
      const photo = await openPhoto(file)
      set({ ...photo, busy: true })
      await nextFrame()
      const extra = find(photo.pixels)
      set({ ...photo, ...extra, auto: Boolean(extra.corners), corners: extra.corners ?? defaultCorners(photo.pixels) })
    } catch { set({ error: "This photo can't be opened. Try another one." }) }
  }
  const pickWords = pick(setWords, (p) => { const labels = findLabels(p); return { labels, corners: findWordCorners(labels) } })
  const pickKey = pick(setKey, (p) => ({ corners: findKeyCorners(p) }))
  const colours = key?.corners ? readKey(key.pixels, key.corners) : null

  const go = async () => {
    setReading(true)
    setError('')
    await nextFrame()
    try {
      const cards = await readWords(words.pixels, words.corners, words.labels, known)
      if (cards.filter((c) => c.en).length < 8) {
        setError("I couldn't read most of these cards. Check that the corner dots sit on the corner cards, or retake the photo from straight above.")
      } else return onDone({ cards, key: colours })
    } catch (e) { setError(e.message) }
    setReading(false)
  }

  return (
    <section className="new">
      <h1>New round</h1>
      <p>Take both photos from where you're sitting, so the colours line up with the words.</p>
      <Slot label="Words" hint="All 25 cards in view" target="corner cards" slot={words} onPick={pickWords} disabled={reading}
        onCorners={(corners) => setWords({ ...words, corners })} />
      <Slot label="Key card" hint="Skip this if you're guessing" target="corner squares" slot={key} colours={colours} onPick={pickKey} disabled={reading}
        onCorners={(corners) => setKey({ ...key, corners })} />
      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary" onClick={go} disabled={!words?.corners || key?.busy || reading}>{reading ? 'Reading the words…' : 'Read the board'}</button>
      {onCancel && <button className="plain" onClick={onCancel} disabled={reading}>Back to the current board</button>}
    </section>
  )
}

function Slot({ label, hint, target, slot, colours, onPick, onCorners, disabled }) {
  return (
    <div className="slot">
      <label className="pick">
        <input type="file" accept="image/*" disabled={disabled || slot?.busy}
          onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) onPick(f) }} />
        <span><b>{label}</b>{!slot?.url && <small>{hint}</small>}</span>
        <em>{slot?.url ? 'Change' : 'Add photo'}</em>
      </label>
      {slot?.url && <Grid slot={slot} colours={colours} onCorners={onCorners} disabled={disabled} name={target} />}
      {slot?.busy && <p className="status">Looking for the grid…</p>}
      {slot?.corners && (slot.auto
        ? <p className="status">Found it. Drag a corner if the dots are off.</p>
        : <p className="status hint">I couldn't find the grid. Drag the four large dots onto the {target}.</p>)}
      {slot?.error && <p className="error" role="alert">{slot.error}</p>}
    </div>
  )
}

// The photo with 25 dots over it. The four corners can be dragged, or moved with the arrow keys.
function Grid({ slot, colours, onCorners, disabled, name }) {
  const svg = useRef()
  const [held, setHeld] = useState(null)
  const { width: w, height: h } = slot.pixels
  const unit = w / 100
  const move = (i, x, y) => onCorners(slot.corners.with(i, { x: Math.min(w, Math.max(0, x)), y: Math.min(h, Math.max(0, y)) }))
  const drag = (e) => {
    if (held === null) return
    const box = svg.current.getBoundingClientRect()
    move(held, ((e.clientX - box.left) / box.width) * w, ((e.clientY - box.top) / box.height) * h)
  }
  const nudge = (i) => (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!step || disabled) return
    e.preventDefault()
    move(i, slot.corners[i].x + step[0] * unit, slot.corners[i].y + step[1] * unit)
  }
  return (
    <div className="photo">
      <img src={slot.url} alt="" />
      {slot.corners && (
        <svg ref={svg} viewBox={`0 0 ${w} ${h}`} onPointerMove={drag} onPointerUp={() => setHeld(null)} onPointerCancel={() => setHeld(null)}>
          {centres(slot.corners).map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={unit * 1.4} fill={colours ? FILL[colours[i]] : '#e6d6b8'} stroke="#fff" strokeWidth={unit * 0.4} />
          ))}
          {slot.corners.map((p, i) => (
            <g key={i} className="handle" tabIndex={0} role="button" aria-label={`Corner ${i + 1} of 4, on the ${name}`} onKeyDown={nudge(i)}
              onPointerDown={(e) => { if (disabled) return; svg.current.setPointerCapture(e.pointerId); setHeld(i) }}>
              <circle cx={p.x} cy={p.y} r={unit * 6} fill="transparent" />
              <circle cx={p.x} cy={p.y} r={unit * 3} fill={colours ? FILL[colours[[0, 4, 24, 20][i]]] : 'none'} stroke="#fff" strokeWidth={unit * 0.8} />
            </g>
          ))}
        </svg>
      )}
    </div>
  )
}
