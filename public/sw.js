// Keeps the app and the reading engine on the phone, so it works without a connection after the first use.
const CACHE = 'krycie-mena-1'

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE)
  const page = await fetch('./', { cache: 'reload' })
  const files = [...new Set([...(await page.clone().text()).matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]))]
  await cache.put('./', page)
  await cache.addAll(files)
  await self.skipWaiting()
})()))

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const page = e.request.mode === 'navigate' && url.pathname === new URL('./', location).pathname
    const saved = await cache.match(page ? './' : e.request)
    // Built files and the engine never change under the same name. Everything else is fetched fresh when online.
    if (saved && /\/(assets|ocr)\//.test(url.pathname)) return saved
    try {
      const res = await fetch(e.request)
      if (res.ok) cache.put(page ? './' : e.request, res.clone())
      return res
    } catch (err) { if (saved) return saved; throw err }
  })())
})
