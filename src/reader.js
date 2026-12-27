// Reads photos on the phone: the pixels go to lib/vision.js and a text recognition worker, never to a server.
import { match } from '../lib/match.js'
import { fillGaps, labelSheet, place, ROW } from '../lib/vision.js'

export async function openPhoto(file, max = 2600) {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.src = url
  await img.decode() // the browser applies the photo's own rotation
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
  const c = document.createElement('canvas')
  c.width = Math.round(img.naturalWidth * k)
  c.height = Math.round(img.naturalHeight * k)
  const x = c.getContext('2d', { willReadFrequently: true })
  x.drawImage(img, 0, 0, c.width, c.height)
  return { url, pixels: x.getImageData(0, 0, c.width, c.height) }
}

let engine = null
export function prepareEngine() {
  engine ??= (async () => {
    const { createWorker } = await import('tesseract.js')
    const path = new URL('ocr/v7', document.baseURI).href
    const worker = await createWorker('slk', 1, { workerPath: `${path}/worker.min.js`, corePath: path, langPath: path, workerBlobURL: false })
    return worker
  })()
  engine.catch(() => { engine = null }) // let the next attempt try again
  return engine
}

const BLOCK = '6', LINE = '7' // Tesseract's layout modes: a block of lines, or one single line

async function readLabels(worker, pixels, slots, flipped) {
  const sheet = labelSheet(pixels, slots, flipped)
  const c = document.createElement('canvas')
  c.width = sheet.width
  c.height = sheet.height
  const image = new ImageData(sheet.width, sheet.height)
  sheet.grey.forEach((v, i) => image.data.set([v, v, v, 255], i * 4))
  c.getContext('2d').putImageData(image, 0, 0)
  await worker.setParameters({ tessedit_pageseg_mode: slots.length > 1 ? BLOCK : LINE })
  const { data } = await worker.recognize(c, {}, { blocks: true })
  const text = Array(slots.length).fill('')
  for (const b of data.blocks ?? []) for (const p of b.paragraphs) for (const l of p.lines) for (const w of l.words) {
    const row = Math.floor((w.bbox.y0 + w.bbox.y1) / 2 / ROW)
    if (row < text.length) text[row] += w.text
  }
  return text
}

// Returns 25 cards. `sure` is false when a word had to be guessed or isn't on the list yet.
export async function readWords(pixels, corners, labels, words) {
  let worker
  try { worker = await prepareEngine() }
  catch { throw new Error('The text reader could not load. It needs a connection the first time you use it.') }

  const slots = fillGaps(corners, place(corners, labels))
  const best = Array(25).fill(null).map(() => ({ word: null, score: 0 }))
  const seen = { true: [], false: [] } // the latest raw text of each card, by reading direction
  const read = async (list, flipped) => {
    const texts = await readLabels(worker, pixels, list.map((i) => slots[i]), flipped)
    return list.map((i, n) => {
      const m = match(texts[n], words)
      if (texts[n]) seen[flipped][i] = texts[n]
      if (m.score > best[i].score) best[i] = m
      return m.score
    }).reduce((a, b) => a + b, 0)
  }
  // Try a few cards both ways up, then read the rest the better way.
  const sample = [0, 6, 12, 18, 24]
  const flipped = (await read(sample, true)) > (await read(sample, false))
  await read([...best.keys()].filter((i) => !sample.includes(i)), flipped)
  // Single cards are often laid the other way round, so read doubtful ones again on their own, both ways.
  for (let i = 0; i < 25; i++) {
    if (best[i].score > 0.95) continue
    await read([i], flipped)
    if (best[i].score <= 0.95) await read([i], !flipped)
  }

  // A word that isn't on the list is shown as read in the direction most cards face; the other way up it's gibberish.
  return best.map(({ word, score }, i) => (word
    ? { sk: word.sk, en: word.en, note: word.note, sure: score > 0.95 }
    : { sk: (seen[flipped][i] ?? seen[!flipped][i] ?? '').toLocaleUpperCase('sk').replace(/[^\p{Lu}]/gu, '') || '?', en: '', note: '', sure: false }))
}
