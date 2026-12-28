import { useMemo, useState } from 'react'
import dictionary from '../lib/dictionary.js'
import starter from '../lib/starter.js'
import { addWords, LEARNED_BOX, session } from '../lib/game.js'
import { useStored } from './device.js'
import Board from './Board.jsx'
import Clue from './Clue.jsx'
import NewRound from './NewRound.jsx'
import { Practise, Words } from './Learn.jsx'

export default function App() {
  const [tab, setTab] = useState('board')
  const [board, setBoard] = useStored('board', null)
  const [deck, setDeck] = useStored('deck', addWords({}, starter, 0))
  const [adding, setAdding] = useState(false)
  const words = Object.values(deck)
  // Everything the camera can recognise: words you've met or added yourself, then the wider list.
  const known = useMemo(() => [...Object.values(deck), ...dictionary.filter((w) => !deck[w.sk])], [deck])

  const startRound = ({ cards, key }) => {
    const now = Date.now()
    setBoard({ cards, key, found: [], added: cards.map((c) => c.sk).filter((sk) => !deck[sk]) })
    setDeck((d) => addWords(d, cards, now))
    setAdding(false)
  }

  return (
    <div className="app">
      <main>
        {tab === 'board' && (board && !adding
          ? <Board board={board} known={known} setBoard={setBoard} setDeck={setDeck} onNew={() => setAdding(true)} />
          : <NewRound known={known} onCancel={board && (() => setAdding(false))} onDone={startRound} />)}
        {tab === 'clue' && <Clue known={known} board={board} />}
        {tab === 'practise' && <Practise deck={deck} setDeck={setDeck} />}
        {tab === 'words' && <Words words={words} learned={words.filter((w) => w.box >= LEARNED_BOX).length} />}
      </main>
      <nav>
        {[['board', 'Board'], ['clue', 'Clue'], ['practise', 'Practise'], ['words', 'Words']].map(([id, label]) => (
          <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
            {label}{id === 'practise' && session(deck, Date.now()).length > 0 && tab !== id && <i className="dot" />}
          </button>
        ))}
      </nav>
    </div>
  )
}
