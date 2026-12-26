// Puts the text recognition engine and its Slovak data next to the app, so the phone never needs another server.
import { cpSync, mkdirSync } from 'node:fs'
const out = 'public/ocr/v7'
mkdirSync(out, { recursive: true })
const copy = (from, to) => cpSync(`node_modules/${from}`, `${out}/${to}`)
copy('tesseract.js/dist/worker.min.js', 'worker.min.js')
for (const kind of ['', '-simd', '-relaxedsimd']) {
  copy(`tesseract.js-core/tesseract-core${kind}-lstm.wasm.js`, `tesseract-core${kind}-lstm.wasm.js`)
}
copy('@tesseract.js-data/slk/4.0.0_best_int/slk.traineddata.gz', 'slk.traineddata.gz')
