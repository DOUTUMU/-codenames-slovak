import test from 'node:test'
import assert from 'node:assert/strict'
import { rotateKey, keyProblem, startingTeam, addWords, answer, session } from '../lib/game.js'
import starter from '../lib/starter.js'
import clues from '../lib/clues.js'
import { clash, clueList, findClue } from '../lib/clue.js'
import dictionary from '../lib/dictionary.js'
import { match } from '../lib/match.js'
import { centres, findKeyCorners, readKey } from '../lib/vision.js'

const parse = (s) => [...s.replace(/\s/g, '')].map((c) => ({ R: 'red', B: 'blue', N: 'neutral', X: 'assassin' })[c])
const KEY = parse('RRNBR BRXNB NNNBB RRBRR BNBRN')

test('a real key card passes and a misread one is flagged', () => {
  assert.equal(keyProblem(KEY), '')
  assert.equal(startingTeam(KEY), 'red')
  assert.match(keyProblem(KEY.with(2, 'blue')), /add up/)
})

test('rotating turns clockwise, and four turns come back', () => {
  const r = rotateKey(KEY)
  assert.equal(r[4], KEY[0]) // top left goes to top right
  assert.equal(r[0], KEY[20]) // bottom left goes to top left
  assert.deepEqual(rotateKey(rotateKey(rotateKey(r))), KEY)
})

test('word lists are complete and unique', () => {
  const all = [...starter, ...dictionary]
  assert.deepEqual(all.filter((w) => !w.sk || !w.en || w.note === undefined), [])
  assert.equal(new Set(all.map((w) => w.sk)).size, all.length)
})

test('known words wait longer, missed ones return, new boards keep progress', () => {
  const t = 1e12, day = 864e5
  let d = addWords({}, starter.slice(0, 3), t)
  const [a, b] = starter.map((w) => w.sk)
  d = answer(answer(d, a, true, t), b, false, t)
  assert.equal(d[a].due, t + day)
  assert.ok(!session(d, t).includes(a))
  assert.equal(session(d, t)[0], b)
  assert.ok(session(d, t + day).includes(a))
  assert.equal(addWords(d, starter.slice(0, 1), t)[a].box, 1)
})

test('misread letters and accents still find the word, strangers do not', () => {
  const all = [...starter, ...dictionary]
  for (const [read, sk] of [['LOKOMOTIVA', 'LOKOMOTÍVA'], ['STR1EBRO', 'STRIEBRO'], ['PAS', 'PAS'], ['PÁS', 'PÁS'], ['VLK', 'VLK'], ['VLAK', 'VLAK']]) {
    assert.equal(match(read, all).word?.sk, sk)
  }
  assert.equal(match('XYLOFONISTA', all).word, null)
  assert.equal(match('', all).word, null)
})

// Draws a key card in perspective on a brown table, at a given brightness.
function drawKey(key, light) {
  const width = 900, height = 800, data = new Uint8ClampedArray(width * height * 4)
  const fill = (cx, cy, r, rgb) => {
    for (let y = Math.round(cy - r); y <= cy + r; y++) for (let x = Math.round(cx - r); x <= cx + r; x++) data.set([...rgb.map((v) => v * light), 255], (y * width + x) * 4)
  }
  for (let i = 0; i < width * height; i++) data.set([150 * light, 100 * light, 60 * light, 255], i * 4)
  fill(450, 400, 230, [25, 15, 14])
  const rgb = { red: [180, 35, 25], blue: [45, 95, 170], neutral: [200, 150, 130], assassin: [30, 22, 20] }
  const corners = [[290, 250], [610, 256], [590, 550], [306, 546]].map(([x, y]) => ({ x, y }))
  centres(corners).forEach((p, i) => fill(p.x, p.y, 32 - Math.floor(i / 5) * 1.5, rgb[key[i]]))
  return { photo: { data, width, height }, corners }
}

test('finds and reads the key card in bright and dim light', () => {
  for (const light of [1, 0.6, 0.28]) {
    const { photo, corners } = drawKey(KEY, light)
    const found = findKeyCorners(photo)
    assert.ok(found, `not found at ${light}`)
    found.forEach((p, i) => assert.ok(Math.hypot(p.x - corners[i].x, p.y - corners[i].y) < 12))
    assert.deepEqual(readKey(photo, found), KEY)
  }
})

test('clue list is well formed', () => {
  assert.equal(new Set(clues.map((c) => c.en.toLowerCase())).size, clues.length)
  assert.deepEqual(clues.filter((c) => !c.en || !c.options.length || c.options.some((o) => !o.sk || (c.options.length > 1 && !o.sense))), [])
})

test('finds clues by meaning, in any form, and from the card words', () => {
  const list = clueList(clues, [...starter, ...dictionary])
  const sk = (text) => findClue(text, list).entry?.options.map((o) => o.sk)
  assert.deepEqual(sk('spring'), ['jar', 'pružina', 'prameň'])
  assert.deepEqual(sk('The Dogs'), ['pes'])
  assert.deepEqual(sk('swimming'), ['plávanie'])
  assert.deepEqual(sk('stopped'), ['zastaviť'])
  assert.deepEqual(sk('beijing'), ['Peking'])
  assert.equal(sk('xylophone'), undefined)
  assert.equal(sk(' '), undefined)
  assert.ok(findClue('straw', list).similar.some((c) => c.en === 'strawberry'))
})

test('warns about clues too close to a word on the table', () => {
  const on = (clue, ...cards) => clash(clue, cards.map((sk) => ({ sk })))?.sk
  assert.equal(on('sneh', 'SNEH'), 'SNEH')
  assert.equal(on('snehuliak', 'SNEH'), 'SNEH')
  assert.equal(on('školský', 'ŠKOLA'), 'ŠKOLA')
  assert.equal(on('zima', 'SNEH', 'ĽAD'), undefined)
  assert.equal(on('pestrý', 'PES'), undefined)
  assert.equal(on('kapitán', 'KAPUSTA'), undefined)
})
