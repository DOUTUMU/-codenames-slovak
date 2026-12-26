import { useState } from 'react'

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial } catch { return initial }
  })
  const set = (next) => setValue((old) => {
    const v = typeof next === 'function' ? next(old) : next
    try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* private mode: keep it in memory */ }
    return v
  })
  return [value, set]
}

export const canSpeak = 'speechSynthesis' in window
export function speak(text) {
  const u = new SpeechSynthesisUtterance(text.toLocaleLowerCase('sk'))
  u.lang = 'sk-SK'
  u.rate = 0.85
  const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith('sk'))
  if (voice) u.voice = voice
  speechSynthesis.cancel()
  speechSynthesis.speak(u)
}

const PAINT = {
  red: ['#b63a2b', '#fff'], blue: ['#2d64a3', '#fff'], neutral: ['#e6d6b8', '#2b2620'], assassin: ['#0d1420', '#fff'],
}

// Draws the board as a PNG and opens the share sheet, or downloads it.
export async function shareBoard(cards, key) {
  const W = 300, H = 190, G = 14, P = 30
  const c = document.createElement('canvas')
  c.width = P * 2 + W * 5 + G * 4
  c.height = P * 2 + H * 5 + G * 4
  const x = c.getContext('2d')
  x.fillStyle = '#1c2a3f'
  x.fillRect(0, 0, c.width, c.height)
  x.textAlign = 'center'
  const line = (text, size, cx, y) => {
    x.font = `700 ${size}px "Sofia Sans Extra Condensed"`
    x.fillText(text, cx, y, W - 30)
  }
  cards.forEach((card, i) => {
    const left = P + (i % 5) * (W + G), top = P + Math.floor(i / 5) * (H + G)
    const [bg, ink] = PAINT[key?.[i] ?? 'neutral']
    x.fillStyle = bg
    x.beginPath(); x.roundRect(left, top, W, H, 16); x.fill()
    x.fillStyle = ink
    line(card.en || '?', 50, left + W / 2, top + 90)
    x.globalAlpha = 0.85
    line(card.sk, 36, left + W / 2, top + 145)
    x.globalAlpha = 1
  })
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'))
  const file = new File([blob], 'codenames-board.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }) } catch { /* closed the share sheet */ }
    return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = file.name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
