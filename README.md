# Krycie mená

**Play Codenames in Slovak when you don't speak Slovak yet, and pick up the words as you go.**

Photograph the word cards and the key card. The app gives you one board with every word in English and Slovak, in the right colour.

**[Open the app](https://doutumu.github.io/-codenames-slovak/)** · free, no account, and your photos never leave your phone

<img src="docs/board.png" width="300" alt="A 5 by 5 board of red, blue, beige and black cards, each with an English word above the Slovak one">

- [Why it exists](#why-it-exists)
- [Using it](#using-it)
- [How it works](#how-it-works)
- [Why it's built this way](#why-its-built-this-way)
- [What's in the repo](#whats-in-the-repo)
- [Run it or change it](#run-it-or-change-it)
- [Limits](#limits)
- [Glossary](#glossary)

## Why it exists

Codenames is a game about words. Two teams race to find their secret words on a grid of 25 cards, guided by one-word clues. If you don't know the language on the cards, you can't really play.

It began on a Christmas evening with a Slovak edition of the game. Photos of the table went to an AI assistant, which sent back a translated, coloured grid. That worked, but it meant a new conversation every round. This app does the same job on its own, and adds flashcards so the words stick.

## Using it

1. **Photograph the words**, from straight above, with all 25 cards in view.
2. **Photograph the key card** from the same seat. Skip this if you're guessing, because the key is secret.
3. **Check the dots.** The app shows where it found the grid. If they're off, drag the corners.
4. **Tap Read the board.**

| Tab | What it's for |
|---|---|
| **Board** | Tap a card for its meaning, a note on double meanings, and how it sounds. Mark it guessed, or correct it. *Hide colours* before showing your phone to a teammate. |
| **Clue** | Type or dictate an English word and get the Slovak, split by meaning. It warns you when a clue is too close to a word on the table. |
| **Practise** | Flashcards, ten at a time. |
| **Words** | Every word you've met. It starts with the 148 from our first six boards. |

To keep it on your phone, open the link and choose **Add to Home Screen**. The first round downloads the text reader (about 6 MB). After that it works offline, apart from online clue lookups.

## How it works

```mermaid
flowchart TD
    A[Photo of the words] --> B[Find the 25 white labels]
    B --> C[Straighten and stack them]
    C --> D[Read the letters]
    D --> E[Match to a known word]
    F[Photo of the key card] --> G[Find the red and blue squares]
    G --> H[Rank the 25 colours]
    E --> I[Coloured, bilingual board]
    H --> I
    I --> J[Flashcards]
```

### 1. Find the cards

To a computer, a photo is only a list of coloured dots. The app looks for patches that are bright, almost colourless and wider than they are tall: the white labels. Wood is orange-brown, so it drops out.

Lamp light spoils any single definition of "white", so the app tries several, with and without the lamp's yellow tint, and keeps the cleanest result for each card. It then fits a 5 by 5 grid through the labels, allowing for a camera held at an angle. That also tells it where to look for a label hidden by glare.

### 2. Read the letters

Turning a picture of text into text is called **OCR** (optical character recognition). The app uses [Tesseract](https://github.com/naptha/tesseract.js), a free, open source reader with Slovak data.

OCR struggles with a messy table but does well on clean lines of text. So each label is cut out, straightened, given more contrast and stacked into a neat list first. **Most of the accuracy comes from this preparation, not from a cleverer reader.** Cards can face either way, so doubtful ones are read both ways up.

### 3. Match the word

The reader sometimes returns `STR1EBRO` instead of `STRIEBRO`. The app counts how many letters would have to change to reach each word it knows, and takes the closest if it's close enough. This is called **edit distance**, and spell checkers use the same idea.

Translations come from a word list inside the app. If a word isn't on it, the app asks you once and remembers your answer.

### 4. Read the colours

Under a warm lamp, beige looks pink and blue looks nearly black, so fixed rules such as "blue means this exact shade" fail.

The game's own rules help here. Every key card has 9 squares for one team, 8 for the other, 7 neutral and 1 assassin. So the app never asks "is this square blue?". It asks "which 8 or 9 squares are the *most* blue?". Comparing squares with each other still works when the light changes.

### 5. Learn the words

Practise uses **spaced repetition**: each time you know a word, it waits longer before coming back (1, 3, 7, 14, then 30 days). Miss it and it starts again. Recalling something just before you'd forget it is what makes it last, so your time goes to the words you find hard.

### 6. Give a clue

English words often have several Slovak ones: *spring* is **jar** (season), **pružina** (coil) or **prameň** (water). A plain translator tends to pick one without telling you, and in this game that loses the round. So the app has its own list of about 2,300 clue words, with each meaning labelled.

If a word isn't on the list, you can look it up with [MyMemory](https://mymemory.translated.net), a free online service. The app translates the answer back into English, so a wrong meaning is easy to spot. The free allowance is shared between everyone on the same internet address and can run out, so there's also a link to Google Translate.

## Why it's built this way

**Why not use an AI model?** The first version was built to send each photo to a large language model, which is flexible and quick to build with. But that would cost money every round, need a secret key and a server to protect it, and send photos of the table over the internet.

The job turned out to be narrow: printed capitals, a limited set of words, four colours. Simple tools can do that. The lesson carries over to other projects: **an AI model is a great way to find out what you need, and not always what you need to keep.**

| | AI model (first version) | On the phone (now) |
|---|---|---|
| Cost | A little every round | Free |
| Secret key and server | Needed | None |
| Photos | Sent to a provider | Stay on the phone |
| Offline | No | Yes |
| Unknown words | Translated for you | You add them once |
| Effort to build | Low | Higher |

The last two rows are the price of this choice.

**Why a big list for clues, but a small one for cards?** The two jobs fail in different ways. A photo can be misread, so every extra word on the card list is another chance to pick the wrong one. A clue is typed, so a longer list only helps.

**Why a website and not an App Store app?** One version runs on iPhone and Android, with no store, review or fee. A browser can use photos, work offline and sit on the home screen, which is all this needs.

**Why GitHub Pages?** Without a server, the app is just a set of files. Pages hosts files for free, right next to the code.

**Why ask you to check the dots?** Automatic steps fail sometimes. Showing the result and making it easy to fix is more reliable than hoping, and simpler than handling every odd photo.

**Why save progress only on the phone?** Syncing would need accounts, a database and a privacy policy. For a family game, that's a poor trade.

**How well does it do?** On the photos from that first evening, it read 149 of 150 words and all 75 colours. It was tuned on those same photos, so expect a few more misses on a different table.

## What's in the repo

| Where | What it does |
|---|---|
| `lib/vision.js` | Finds the cards, the grid and the colours |
| `lib/match.js` | Matches a reading to a known word |
| `lib/game.js` | Checks the colours and schedules the flashcards |
| `lib/starter.js` | The 148 words we've met |
| `lib/dictionary.js` | About 500 more that are likely to turn up |
| `lib/clues.js` | About 2,300 English clue words with their Slovak meanings |
| `lib/clue.js` | Finds a clue and checks it against the table |
| `src/` | The screens. `reader.js` connects the photo, the text reader and the matching |
| `public/sw.js` | Keeps a copy on the phone, for offline use |
| `scripts/copy-ocr.js` | Puts the text reader next to the app when it's built |
| `test/` | Automatic checks of the rules above |
| `.github/workflows/deploy.yml` | Publishes the app |

`lib` holds the thinking and `src` holds the screens. Keeping them apart means the logic can be tested without opening a browser.

The screens use [React](https://react.dev), and [Vite](https://vite.dev) packs everything into files a browser can load.

### From a change to your phone

```mermaid
flowchart LR
    A[Change on main] --> B[GitHub runs the tests]
    B -->|pass| C[Build the app]
    C --> D[Publish to Pages]
    B -->|fail| E[Stop, the live version stays]
```

This is **continuous deployment**. Nobody has to remember the steps, and a change that fails its tests never reaches the live app.

## Run it or change it

You need [Node.js](https://nodejs.org) 20 or newer.

```sh
npm install     # download the building blocks
npm run dev     # run it on your computer
npm test        # run the checks
```

**An easy first change: add a word.** Open `lib/dictionary.js` on GitHub, tap the pencil and add a line in the middle of the list, in the form `SLOVAK|english|note`. The note can be empty, but keep both bars. If the word is already there, the tests will stop the change. Commit it, then watch the **Actions** tab publish your change.

## Limits

- Strong glare can hide a word. Move the lamp or fix the card by hand.
- Take both photos from the same side of the table. If the colours don't line up, tap **Turn colours**.
- Looking up a clue online sends that one word to MyMemory or Google. Photos are never sent.
- The clue check looks at spelling, not meaning. Your group has the final say on what's allowed.
- Progress and added words live in one browser on one phone. Clearing its site data erases them.
- The translations were written with AI help and haven't been checked by a native speaker. Corrections are welcome.

## Glossary

| Term | Meaning |
|---|---|
| **Repository (repo)** | The project's folder, with the full history of every change |
| **Commit** | One saved change, with a note saying what it does |
| **Main** | The official version of the code |
| **Build** | Turning code that's easy to write into files that are quick to load |
| **Deploy** | Putting the built app where people can use it |
| **OCR** | Reading text from a picture |
| **API** | A way for one program to ask another for something |
| **Service worker** | A small helper in the browser that stores the app for offline use |

---

An unofficial fan project, not connected to the makers of Codenames.
