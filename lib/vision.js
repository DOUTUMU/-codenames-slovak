// Finds the cards and colours in a photo. Everything here works on plain pixels ({ data: RGBA, width, height })
// and runs on the phone. Positions are always in the pixels of the photo passed in.

// ---- Grid geometry: four corner centres (top left, top right, bottom right, bottom left) -> 25 centres ----
function solve(A, b) {
  const n = b.length
  const m = A.map((row, i) => [...row, b[i]])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r
    ;[m[c], m[p]] = [m[p], m[c]]
    for (let r = 0; r < n; r++) {
      if (r === c) continue
      const f = m[r][c] / m[c][c]
      for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k]
    }
  }
  return m.map((row, i) => row[n] / row[i])
}

// Best-fitting perspective grid through points { col, row, x, y } (least squares, 4 points or more).
function fitGrid(points) {
  const A = Array.from({ length: 8 }, () => Array(8).fill(0)), b = Array(8).fill(0)
  const add = (row, value) => row.forEach((v, i) => { b[i] += v * value; row.forEach((w, j) => { A[i][j] += v * w }) })
  for (const { col: u, row: v, x, y } of points) {
    add([u, v, 1, 0, 0, 0, -u * x, -v * x], x)
    add([0, 0, 0, u, v, 1, -u * y, -v * y], y)
  }
  const h = solve(A, b)
  return (u, v) => {
    const w = h[6] * u + h[7] * v + 1
    return { x: (h[0] * u + h[1] * v + h[2]) / w, y: (h[3] * u + h[4] * v + h[5]) / w }
  }
}

const cornersOf = (at) => [at(0, 0), at(4, 0), at(4, 4), at(0, 4)]
export function centres(corners) {
  const at = fitGrid(corners.map((p, i) => ({ ...p, col: [0, 4, 4, 0][i], row: [0, 0, 4, 4][i] })))
  return Array.from({ length: 25 }, (_, i) => at(i % 5, Math.floor(i / 5)))
}
export const defaultCorners = ({ width: w, height: h }) =>
  [[0.15, 0.2], [0.85, 0.2], [0.85, 0.8], [0.15, 0.8]].map(([x, y]) => ({ x: x * w, y: y * h }))

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const median = (list) => list.toSorted((a, b) => a - b)[list.length >> 1]

// ---- Connected patches of a mask, each described as a tilted rectangle ----
function patches(mask, w, h, minArea) {
  const seen = new Uint8Array(mask.length), stack = new Int32Array(mask.length), out = []
  for (let s = 0; s < mask.length; s++) {
    if (!mask[s] || seen[s]) continue
    let top = 0, n = 0
    const px = []
    stack[top++] = s; seen[s] = 1
    while (top) {
      const p = stack[--top], x = p % w
      px.push(p); n++
      const near = [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]
      for (const q of near) if (q >= 0 && q < mask.length && mask[q] && !seen[q]) { seen[q] = 1; stack[top++] = q }
    }
    if (n < minArea) continue
    let mx = 0, my = 0
    for (const p of px) { mx += p % w; my += Math.floor(p / w) }
    mx /= n; my /= n
    let xx = 0, yy = 0, xy = 0
    for (const p of px) { const dx = (p % w) - mx, dy = Math.floor(p / w) - my; xx += dx * dx; yy += dy * dy; xy += dx * dy }
    const angle = 0.5 * Math.atan2(2 * xy, xx - yy), c = Math.cos(angle), t = Math.sin(angle)
    const us = [], vs = []
    for (const p of px) { const dx = (p % w) - mx, dy = Math.floor(p / w) - my; us.push(dx * c + dy * t); vs.push(dy * c - dx * t) }
    us.sort((a, b) => a - b); vs.sort((a, b) => a - b)
    // Ignore the outermost 1% so a stray pixel or glare streak doesn't stretch the box.
    const lo = Math.floor(n * 0.01), hi = n - 1 - lo
    const u = (us[lo] + us[hi]) / 2, v = (vs[lo] + vs[hi]) / 2, long = us[hi] - us[lo] + 1, short = vs[hi] - vs[lo] + 1
    let l = w, r = 0, tp = h, bt = 0
    for (const p of px) { const x = p % w, y = Math.floor(p / w); l = Math.min(l, x); r = Math.max(r, x); tp = Math.min(tp, y); bt = Math.max(bt, y) }
    out.push({ box: { x: (l + r) / 2, y: (tp + bt) / 2, w: r - l + 1, h: bt - tp + 1 }, x: mx + u * c - v * t, y: my + u * t + v * c, long, short, angle, area: n, fill: n / (long * short) })
  }
  return out
}

export function shrinkPixels({ data, width, height }, max) {
  const k = Math.max(1, Math.max(width, height) / max), w = Math.round(width / k), h = Math.round(height / k)
  const out = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.floor(x * k), y0 = Math.floor(y * k), x1 = Math.min(width, Math.max(x0 + 1, Math.floor((x + 1) * k))), y1 = Math.min(height, Math.max(y0 + 1, Math.floor((y + 1) * k)))
    let r = 0, g = 0, b = 0, n = 0
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const p = (j * width + i) * 4; r += data[p]; g += data[p + 1]; b += data[p + 2]; n++ }
    const q = (y * w + x) * 4
    out[q] = r / n; out[q + 1] = g / n; out[q + 2] = b / n; out[q + 3] = 255
  }
  return { data: out, width: w, height: h, scale: k }
}

// ---- Word cards ----

// The white label on each card. No single brightness works across a glare-lit table, so try several and keep the cleanest boxes.
export function findLabels(photo) {
  const { data, width: w, height: h, scale } = shrinkPixels(photo, 900)
  const found = []
  // Warm lamps turn white yellow, so also look with the yellow taken out, a little and then a lot.
  for (const warmth of [1, 1.2, 1.4]) for (const limit of [0.07, 0.09, 0.11, 0.13, 0.15, 0.18, 0.21]) {
    const mask = new Uint8Array(w * h), gg = warmth ** 0.4
    for (let i = 0; i < mask.length; i++) {
      const r = data[i * 4], g = data[i * 4 + 1] * gg, b = data[i * 4 + 2] * warmth, hi = Math.max(r, g, b)
      mask[i] = hi > 90 && (hi - Math.min(r, g, b)) / (hi + 1) < limit ? 1 : 0
    }
    for (const p of patches(mask, w, h, w * h * 0.001)) {
      const shape = p.long / p.short
      if (p.fill < 0.72 || shape < 1.7 || shape > 4.6 || p.area > w * h * 0.03) continue
      const twin = found.findIndex((q) => dist(p, q) < p.short)
      if (twin < 0) found.push(p)
      else if (p.fill > found[twin].fill) found[twin] = p
    }
  }
  if (!found.length) return []
  const size = median(found.map((p) => p.long))
  return found
    .filter((p) => p.long > size * 0.6 && p.long < size * 1.5)
    .map((p) => ({ ...p, x: (p.x + 0.5) * scale, y: (p.y + 0.5) * scale, long: p.long * scale, short: p.short * scale }))
}

// Guesses the corner cards from the labels. Null when they don't form a clean 5 by 5 grid.
export function findWordCorners(labels) {
  if (labels.length < 15) return null
  const ends = [(p) => p.x + p.y, (p) => p.y - p.x, (p) => -p.x - p.y, (p) => p.x - p.y]
  let corners = ends.map((f) => labels.reduce((a, b) => (f(b) < f(a) ? b : a)))
  if (new Set(corners).size < 4) return null
  for (let i = 0; i < 4; i++) {
    const points = place(corners, labels).flatMap((l, k) => (l ? [{ x: l.x, y: l.y, col: k % 5, row: Math.floor(k / 5) }] : []))
    if (points.length < 15) return null
    corners = cornersOf(fitGrid(points))
  }
  return place(corners, labels).filter(Boolean).length >= Math.min(25, labels.length) - 1 ? corners : null
}

// Fills positions where glare hid the label, using the shape of the ones around it.
export function fillGaps(corners, slots) {
  const known = slots.filter(Boolean)
  if (!known.length) return slots
  const spots = centres(corners), pick = (k) => median(known.map((l) => l[k]))
  return slots.map((l, i) => l ?? { ...spots[i], long: pick('long'), short: pick('short'), angle: pick('angle') })
}

// Gives each of the 25 grid positions its nearest label, closest pairs first.
export function place(corners, labels) {
  const spots = centres(corners), out = Array(25).fill(null), used = new Set()
  const reach = Math.min(dist(spots[0], spots[4]), dist(spots[0], spots[20])) / 4 * 0.75
  const pairs = spots.flatMap((s, i) => labels.map((l, j) => [dist(s, l), i, j])).sort((a, b) => a[0] - b[0])
  for (const [d, i, j] of pairs) if (d < reach && !out[i] && !used.has(j)) { out[i] = labels[j]; used.add(j) }
  return out
}

export const ROW = 120, SHEET = 520

// Cuts the labels out of the photo, straightens them and stacks them in one tall grey picture, one per row.
export function labelSheet(photo, slots, flipped) {
  const out = new Uint8ClampedArray(SHEET * ROW * slots.length).fill(255)
  const { data, width: w, height: h } = photo
  slots.forEach((s, n) => {
    if (!s) return
    // Photos of sideways cards: read from the bottom up first, the flipped pass covers the other way.
    const a = s.angle + (flipped ? Math.PI : 0), c = Math.cos(a), t = Math.sin(a)
    const W = 380, H = 84, x0 = (SHEET - W) / 2, y0 = (ROW - H) / 2, k = (s.long * 0.95) / W, v = (s.short * 0.84) / H
    const grey = new Float32Array(W * H)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (x - W / 2) * k, dy = (y - H / 2) * v
      const px = Math.min(w - 2, Math.max(0, s.x + dx * c - dy * t)), py = Math.min(h - 2, Math.max(0, s.y + dx * t + dy * c))
      const i = Math.floor(px), j = Math.floor(py), fx = px - i, fy = py - j
      const g = (q) => data[q] * 0.3 + data[q + 1] * 0.59 + data[q + 2] * 0.11, q = (j * w + i) * 4
      grey[y * W + x] = (g(q) * (1 - fx) + g(q + 4) * fx) * (1 - fy) + (g(q + w * 4) * (1 - fx) + g(q + w * 4 + 4) * fx) * fy
    }
    // Stretch the contrast of each card on its own, so ones under a lamp read as well as ones in shade.
    const sorted = grey.toSorted(), dark = sorted[Math.floor(W * H * 0.01)], light = sorted[Math.floor(W * H * 0.6)]
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      out[(n * ROW + y0 + y) * SHEET + x0 + x] = ((grey[y * W + x] - dark) / Math.max(8, light - dark)) * 255
    }
  })
  return { grey: out, width: SHEET, height: ROW * slots.length }
}

// ---- Key card ----

const redness = ([r, g]) => Math.log((r + 4) / (g + 4))
const blueness = ([r, , b]) => Math.log((b + 4) / (r + 4))

// Finds the red and blue squares, then works out the 5 by 5 grid they sit on. Null when that isn't clear.
export function findKeyCorners(photo) {
  const small = shrinkPixels(photo, 900)
  return keyCorners(small, 60, 45) ?? keyCorners(small, 30, 16) // normal light, then a dark room
}

function keyCorners({ data, width: w, height: h, scale }, redLight, blueLight) {
  const isRed = new Uint8Array(w * h), isBlue = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const c = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]
    isRed[i] = c[0] > redLight && redness(c) > 0.95 ? 1 : 0
    isBlue[i] = c[2] > blueLight && blueness(c) > 0.3 ? 1 : 0
  }
  // The symbol in the middle of a square can split off as a smaller patch; the size check below ignores it.
  const tiles = [isRed, isBlue].flatMap((m) => patches(m, w, h, w * h * 0.0003)).map((p) => p.box)
    .filter((t) => t.w / t.h < 1.5 && t.h / t.w < 1.5)
  const alike = (a, b) => a / b > 0.72 && a / b < 1.4
  let best = null
  for (const seed of tiles) {
    const same = tiles.filter((t) => alike(t.w, seed.w) && alike(t.h, seed.h))
    const spots = new Map([[seed, [0, 0]]])
    for (const [t, [col, row]] of spots) for (const n of same) {
      if (spots.has(n)) continue
      const dx = (n.x - t.x) / ((t.w + n.w) * 0.56), dy = (n.y - t.y) / ((t.h + n.h) * 0.56)
      const cx = Math.round(dx), cy = Math.round(dy)
      if (Math.max(Math.abs(cx), Math.abs(cy)) !== 1 || Math.abs(dx - cx) > 0.35 || Math.abs(dy - cy) > 0.35) continue
      spots.set(n, [col + cx, row + cy])
    }
    if (!best || spots.size > best.size) best = spots
  }
  if (!best || best.size < 10) return null
  const cols = [...best.values()].map((s) => s[0]), rows = [...best.values()].map((s) => s[1])
  const left = Math.min(...cols), top = Math.min(...rows)
  if (Math.max(...cols) - left !== 4 || Math.max(...rows) - top !== 4) return null
  const at = fitGrid([...best].map(([t, [c, r]]) => ({ x: t.x, y: t.y, col: c - left, row: r - top })))
  return cornersOf(at).map((p) => ({ x: (p.x + 0.5) * scale, y: (p.y + 0.5) * scale }))
}

// Reads the 25 colours. A key card always has 9 + 8 + 7 + 1, so squares are ranked against each other
// instead of against fixed colours, which would shift with the room's light.
export function readKey(photo, corners) {
  const { data, width: w, height: h } = photo
  const r = Math.max(2, Math.round(dist(corners[0], corners[1]) / 4 * 0.24))
  const seen = centres(corners).map(({ x, y }) => {
    const sum = [0, 0, 0]
    let n = 0
    for (let j = Math.round(y) - r; j <= y + r; j++) for (let i = Math.round(x) - r; i <= x + r; i++) {
      if (i < 0 || j < 0 || i >= w || j >= h) continue
      const p = (j * w + i) * 4
      sum[0] += data[p]; sum[1] += data[p + 1]; sum[2] += data[p + 2]; n++
    }
    return sum.map((s) => s / Math.max(1, n))
  })
  const rank = (f) => seen.map((c, i) => [f(c), i]).sort((a, b) => b[0] - a[0])
  const blues = rank(blueness), reds = rank(redness)
  const gap = (list, n) => list[n - 1][0] - list[n][0]
  const redStarts = gap(reds, 9) + gap(blues, 8) > gap(reds, 8) + gap(blues, 9)
  const key = Array(25).fill('neutral')
  reds.slice(0, redStarts ? 9 : 8).forEach(([, i]) => { key[i] = 'red' })
  blues.slice(0, redStarts ? 8 : 9).forEach(([, i]) => { key[i] = 'blue' })
  const rest = key.flatMap((c, i) => (c === 'neutral' ? [i] : []))
  key[rest.reduce((a, b) => (Math.max(...seen[b]) < Math.max(...seen[a]) ? b : a))] = 'assassin'
  return key
}
