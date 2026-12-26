# Krycie mená

A phone helper for playing Codenames in Slovak. Take one photo of the word cards and one of the key card, and get a colour-coded board in English and Slovak. Every word you play joins a flashcard deck.

Everything runs on the phone. There is no paid API, no account and no key, the photos are never uploaded, and it works offline after the first use.

- **Board**: tap a card for its meaning, clue notes and pronunciation, to mark it guessed, or to fix a misread word or colour. *Hide colours* before showing your phone to anyone guessing.
- **Practise**: sets of 10 flashcards. Words you know come back after 1, 3, 7, 14, then 30 days.
- **Words**: everything you've met so far. It starts with the 148 words from our first six boards.

## Put it online (GitHub Pages)

In this repo, open **Settings > Pages** and set **Source** to **GitHub Actions**. Every change to `main` is then tested and published to <https://doutumu.github.io/-codenames-slovak/>. Open that address on your phone and add it to your home screen.

The first round needs a connection, to download the text reader (about 6 MB).

## Run it locally

```sh
npm install
npm run dev
npm test
```

## How it works

- `lib/vision.js` finds the white label on each word card, works out the 5 by 5 grid, and straightens each label. It finds the red and blue squares on the key card the same way. A key card always has 9 + 8 + 7 + 1 squares, so the colours are ranked against each other, which copes with dim light.
- `src/reader.js` reads the labels with [Tesseract](https://github.com/naptha/tesseract.js), an open source text reader, using its Slovak data.
- `lib/match.js` matches each reading to a known word, so a wrong letter or missing accent still lands on the right card.
- `lib/starter.js` holds the words we've met, and `lib/dictionary.js` about 500 more that are likely to turn up. For any other word, the app asks you for the translation once and remembers it.
- `lib/game.js` checks the colours and schedules the flashcards.

The current board, your progress and the words you add are saved in the phone's browser. They don't sync between devices, and clearing site data erases them.

The colours are matched to the words by position, so take both photos from the same side of the table. If they're off, tap **Turn colours**.
