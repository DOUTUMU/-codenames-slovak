// Looks up words that aren't on the built-in list with MyMemory, a free translation service that needs no key.
// Only the typed word is sent. The free allowance is shared by everyone on the same internet address, so it can run out.
async function ask(text, pair) {
  const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${pair}`, { signal: AbortSignal.timeout(8000) })
  const body = await res.json()
  if (Number(body.responseStatus) !== 200) throw new Error('unavailable')
  const clean = (s) => String(s ?? '').trim().replace(/[.!?]+$/, '')
  const all = [body.responseData?.translatedText, ...(Array.isArray(body.matches) ? body.matches : [])
    .filter((m) => clean(m.segment).toLowerCase() === text.toLowerCase()).map((m) => m.translation)]
  return [...new Map(all.map(clean).filter((s) => s && s.length < 40).map((s) => [s.toLowerCase(), s])).values()]
}

export async function lookUp(text) {
  const word = text.trim()
  if (!navigator.onLine) throw new Error("You're offline, and this word isn't on the built-in list. Try a simpler word.")
  let found
  try { found = (await ask(word, 'en|sk')).slice(0, 3) }
  catch { throw new Error("The free online service isn't available right now. Try a simpler word, or use Google Translate.") }
  if (!found.length) throw new Error('No translation found. Try a simpler word, or use Google Translate.')
  // Translate each one back, so a wrong meaning shows up. It's a bonus: carry on without it if it fails.
  const name = /^\p{Lu}/u.test(word)
  const options = await Promise.all(found.map(async (raw) => {
    const sk = name ? raw : raw.toLocaleLowerCase('sk')
    const back = await ask(sk, 'sk|en').catch(() => [])
    return { sk, sense: back.slice(0, 2).join(', ') }
  }))
  return { en: word, options, online: true }
}
