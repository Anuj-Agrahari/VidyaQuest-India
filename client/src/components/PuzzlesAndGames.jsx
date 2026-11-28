import React, { useState, useEffect } from 'react';
import { Puzzle, Gamepad2, Sparkles, Trophy, RotateCcw } from 'lucide-react';

export function PuzzlesModule({ onReward }) {
  const [active, setActive] = useState('math-grid');
  const [msg, setMsg] = useState('');

  // 1. Math Puzzle
  const [mathAns, setMathAns] = useState('');
  // 2. Word Search
  const words = ['LEAF', 'ROTI', 'SUN', 'CPU'];
  const [foundWords, setFoundWords] = useState([]);
  // 3. Memory Card
  const cardPairs = ['1/2', '2/4', '🌿', 'O2', '1/2', '2/4', '🌿', 'O2'];
  const [cards, setCards] = useState(() =>
    cardPairs.map((val, i) => ({ id: i, val, flipped: false, matched: false }))
  );
  const [picked, setPicked] = useState([]);
  // 4. Shape Puzzle
  const [shapeChoice, setShapeChoice] = useState('');
  // 5. Science Puzzle
  const [sciOrder, setSciOrder] = useState(['Rain', 'Evaporation', 'Clouds']);

  function winPuzzle(subjectId, chapter, label) {
    setMsg(`Solved ${label}! +20 XP & +15 Coins`);
    onReward({ subjectId, chapter, activityType: 'puzzle', score: 10, maxScore: 10 });
  }

  function flipCard(idx) {
    if (picked.length === 2 || cards[idx].flipped || cards[idx].matched) return;
    const next = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextPicked = [...picked, idx];
    setCards(next);
    setPicked(nextPicked);

    if (nextPicked.length === 2) {
      const [a, b] = nextPicked;
      const isPair =
        next[a].val === next[b].val ||
        (next[a].val === '1/2' && next[b].val === '2/4') ||
        (next[a].val === '2/4' && next[b].val === '1/2');
      setTimeout(() => {
        setCards((prev) => {
          const updated = prev.map((c, i) =>
            i === a || i === b ? (isPair ? { ...c, matched: true } : { ...c, flipped: false }) : c
          );
          if (updated.every((c) => c.matched)) {
            winPuzzle('science', 'Memory & Fractions', 'Memory Card Match');
          }
          return updated;
        });
        setPicked([]);
      }, 650);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          ['math-grid', 'Math Puzzle'],
          ['word-search', 'Word Search'],
          ['memory', 'Memory Card'],
          ['shape', 'Shape Puzzle'],
          ['science', 'Science Puzzle']
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => {
              setActive(id);
              setMsg('');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              active === id ? 'bg-purple-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {msg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
          <Sparkles className="w-4 h-4" /> {msg}
        </div>
      )}

      <div className="card-surface p-6">
        {active === 'math-grid' && (
          <div className="space-y-4">
            <h4 className="font-bold text-base">Math Magic Square: Every row sums to 15!</h4>
            <div className="grid grid-cols-3 gap-2 max-w-[210px] text-center font-extrabold text-lg">
              {['8', '1', '6', '3', '5', '7', '4', '?', '2'].map((cell, i) => (
                <div key={i} className={`p-3 rounded-xl border ${cell === '?' ? 'bg-amber-100 border-amber-400 text-amber-900' : 'bg-slate-50 border-slate-200'}`}>
                  {cell}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={mathAns}
                onChange={(e) => setMathAns(e.target.value)}
                placeholder="Missing number?"
                className="px-3 py-2 rounded-xl border border-slate-300 text-sm w-44"
              />
              <button
                onClick={() =>
                  mathAns.trim() === '9'
                    ? winPuzzle('math', 'Logic & Addition', 'Math Magic Square')
                    : setMsg('Hint: 4 + ? + 2 = 15')
                }
                className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold"
              >
                Check
              </button>
            </div>
          </div>
        )}

        {active === 'word-search' && (
          <div className="space-y-3">
            <h4 className="font-bold text-base">Find & Click the 4 Study Words: LEAF, ROTI, SUN, CPU</h4>
            <div className="flex flex-wrap gap-2">
              {['LEAF', 'BALL', 'ROTI', 'SUN', 'CAR', 'CPU', 'MUD'].map((w) => {
                const isTarget = words.includes(w);
                const found = foundWords.includes(w);
                return (
                  <button
                    key={w}
                    onClick={() => {
                      if (!isTarget || found) return;
                      const next = [...foundWords, w];
                      setFoundWords(next);
                      if (next.length === words.length) {
                        winPuzzle('english', 'Vocabulary & Grammar', 'Word Search');
                      }
                    }}
                    className={`px-4 py-2.5 rounded-xl font-mono font-bold text-sm border ${
                      found ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 border-slate-200 hover:bg-purple-50'
                    }`}
                  >
                    {w}
                  </button>
                );
              })}
            </div>
            <div className="text-xs text-slate-500">Found {foundWords.length} / {words.length}</div>
          </div>
        )}

        {active === 'memory' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-base">Memory Card Match (Equivalent Fractions & Pairs)</h4>
              <button
                onClick={() => setCards(cardPairs.map((val, i) => ({ id: i, val, flipped: false, matched: false })))}
                className="text-xs text-purple-700 font-bold flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2.5 max-w-md">
              {cards.map((c, idx) => (
                <button
                  key={c.id}
                  onClick={() => flipCard(idx)}
                  className={`h-16 rounded-xl font-extrabold text-base border transition ${
                    c.matched
                      ? 'bg-emerald-100 border-emerald-400 text-emerald-900'
                      : c.flipped
                        ? 'bg-purple-100 border-purple-400 text-purple-900'
                        : 'bg-slate-800 text-white border-slate-900'
                  }`}
                >
                  {c.flipped || c.matched ? c.val : '?'}
                </button>
              ))}
            </div>
          </div>
        )}

        {active === 'shape' && (
          <div className="space-y-3">
            <h4 className="font-bold text-base">Shape Pattern Puzzle: Which shape completes the sequence?</h4>
            <div className="text-2xl tracking-widest p-3 bg-slate-50 rounded-xl inline-block">
              🔺 🟦 🟢 🔺 🟦 ❓
            </div>
            <div className="flex gap-2">
              {['🔺', '🟦', '🟢', '⭐'].map((sh) => (
                <button
                  key={sh}
                  onClick={() => {
                    setShapeChoice(sh);
                    if (sh === '🟢') winPuzzle('math', 'Shapes & Patterns', 'Shape Puzzle');
                    else setMsg('Look closely at the 3-shape cycle!');
                  }}
                  className={`px-4 py-2 rounded-xl border text-xl ${shapeChoice === sh ? 'border-purple-600 bg-purple-50' : 'border-slate-200'}`}
                >
                  {sh}
                </button>
              ))}
            </div>
          </div>
        )}

        {active === 'science' && (
          <div className="space-y-3">
            <h4 className="font-bold text-base">Science Water Cycle Order: Arrange Evaporation → Clouds → Rain</h4>
            <div className="flex flex-wrap gap-2">
              {sciOrder.map((step, i) => (
                <button
                  key={step}
                  onClick={() => {
                    const copy = [...sciOrder];
                    const nextIdx = (i + 1) % copy.length;
                    [copy[i], copy[nextIdx]] = [copy[nextIdx], copy[i]];
                    setSciOrder(copy);
                    if (JSON.stringify(copy) === JSON.stringify(['Evaporation', 'Clouds', 'Rain'])) {
                      winPuzzle('science', 'Water Cycle', 'Science Sequence Puzzle');
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-300 font-bold text-sm text-sky-900"
                >
                  {i + 1}. {step} (tap to swap)
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function MiniGamesModule({ onReward }) {
  const [game, setGame] = useState('math-runner');
  const [banner, setBanner] = useState('');

  // Math Runner state
  const [runnerQ, setRunnerQ] = useState({ q: '6 + 7 = ?', ans: 13, opts: [11, 13, 15] });
  const [runnerScore, setRunnerScore] = useState(0);

  // Bubble Pop state
  const [bubbles] = useState([
    { word: 'SCHOOL', correct: true },
    { word: 'SKOOL', correct: false },
    { word: 'RIVER', correct: true },
    { word: 'RIVR', correct: false },
    { word: 'PLANET', correct: true },
    { word: 'PLENET', correct: false }
  ]);
  const [popped, setPopped] = useState([]);

  // Science Adventure Bridge state
  const [bridgeStep, setBridgeStep] = useState(0);
  const bridgeQs = [
    { q: 'Which part of a plant absorbs water from soil?', opts: ['Roots', 'Flower', 'Fruit'], ans: 'Roots' },
    { q: 'What gas do plants release in sunlight?', opts: ['Oxygen', 'Smoke', 'Neon'], ans: 'Oxygen' },
    { q: 'Which energy powers photosynthesis?', opts: ['Sunlight', 'Battery', 'Magnet'], ans: 'Sunlight' }
  ];

  // Word Builder state
  const [built, setBuilt] = useState('');
  const letters = ['A', 'H', 'B', 'T', 'R', 'A']; // BHARAT

  // Treasure Hunt state
  const [tile, setTile] = useState(0);

  function nextRunnerRound() {
    const a = Math.floor(Math.random() * 9) + 3;
    const b = Math.floor(Math.random() * 9) + 2;
    const ans = a + b;
    const opts = [ans - 2, ans, ans + 3].sort(() => Math.random() - 0.5);
    setRunnerQ({ q: `${a} + ${b} = ?`, ans, opts });
  }

  function finishGame(subjectId, chapter, name) {
    setBanner(`🏆 ${name} Victory! +25 XP & +30 Coins earned!`);
    onReward({ subjectId, chapter, activityType: 'game', score: 10, maxScore: 10 });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          ['math-runner', '🏃 Math Runner'],
          ['bubble-pop', '🫧 English Bubble Pop'],
          ['science-bridge', '🌉 Science Adventure'],
          ['word-builder', '🔤 Word Builder'],
          ['treasure-hunt', '🗺️ Treasure Hunt']
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => {
              setGame(id);
              setBanner('');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              game === id ? 'bg-orange-500 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {banner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-bold text-emerald-800 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500" /> {banner}
        </div>
      )}

      <div className="card-surface p-6">
        {game === 'math-runner' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-lg">🏃 Math Runner (Collect 3 Right Answers!)</h4>
              <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold">
                Score: {runnerScore} / 3
              </span>
            </div>
            <div className="p-6 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white text-center">
              <div className="text-xs uppercase tracking-wider opacity-90">Jump into the correct lane!</div>
              <div className="text-3xl font-extrabold mt-1">{runnerQ.q}</div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {runnerQ.opts.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    if (opt === runnerQ.ans) {
                      const next = runnerScore + 1;
                      if (next >= 3) {
                        setRunnerScore(0);
                        finishGame('math', 'Addition & Subtraction', 'Math Runner');
                      } else {
                        setRunnerScore(next);
                      }
                      nextRunnerRound();
                    } else {
                      setBanner('Oops! Wrong lane — keep running!');
                    }
                  }}
                  className="py-4 rounded-2xl bg-slate-900 hover:bg-orange-600 text-white font-extrabold text-xl transition"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {game === 'bubble-pop' && (
          <div className="space-y-4">
            <h4 className="font-extrabold text-lg">🫧 English Bubble Pop: Burst ONLY the 3 correctly spelled words!</h4>
            <div className="flex flex-wrap gap-3">
              {bubbles.map((b) => {
                const isPopped = popped.includes(b.word);
                return (
                  <button
                    key={b.word}
                    disabled={isPopped}
                    onClick={() => {
                      if (!b.correct) {
                        setBanner(`"${b.word}" is misspelled! Try another bubble.`);
                        return;
                      }
                      const next = [...popped, b.word];
                      setPopped(next);
                      if (next.length === 3) {
                        finishGame('english', 'Spelling & Vocabulary', 'English Bubble Pop');
                      }
                    }}
                    className={`px-5 py-4 rounded-full font-extrabold text-sm border-2 transition ${
                      isPopped
                        ? 'bg-emerald-100 border-emerald-400 text-emerald-800 scale-95'
                        : 'bg-sky-100 hover:bg-sky-200 border-sky-400 text-sky-900 shadow-sm'
                    }`}
                  >
                    🫧 {b.word}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {game === 'science-bridge' && (
          <div className="space-y-4">
            <h4 className="font-extrabold text-lg">🌉 Science Adventure: Answer 3 questions to cross the River Bridge!</h4>
            <div className="flex items-center gap-2">
              {[0, 1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`flex-1 h-3 rounded-full ${step <= bridgeStep ? 'bg-emerald-500' : 'bg-slate-200'}`}
                />
              ))}
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div className="font-bold text-slate-900">{bridgeQs[bridgeStep]?.q}</div>
              <div className="grid sm:grid-cols-3 gap-2.5 mt-3">
                {bridgeQs[bridgeStep]?.opts.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      if (opt === bridgeQs[bridgeStep].ans) {
                        if (bridgeStep + 1 >= bridgeQs.length) {
                          setBridgeStep(0);
                          finishGame('science', 'Photosynthesis', 'Science Adventure');
                        } else {
                          setBridgeStep((s) => s + 1);
                        }
                      } else {
                        setBanner('Bridge wobbles! Try another answer.');
                      }
                    }}
                    className="p-3 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-600 hover:text-white font-bold text-sm transition"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {game === 'word-builder' && (
          <div className="space-y-4">
            <h4 className="font-extrabold text-lg">🔤 Word Builder: Arrange letters to spell our Nation’s name!</h4>
            <div className="p-4 rounded-2xl bg-slate-100 font-mono text-2xl font-extrabold tracking-widest min-h-[56px]">
              {built || '______'}
            </div>
            <div className="flex flex-wrap gap-2">
              {letters.map((ch, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    const next = built + ch;
                    setBuilt(next);
                    if (next === 'BHARAT') {
                      finishGame('gk', 'India Heritage', 'Word Builder');
                    }
                  }}
                  className="w-12 h-12 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-lg"
                >
                  {ch}
                </button>
              ))}
              <button onClick={() => setBuilt('')} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold">
                Clear
              </button>
            </div>
          </div>
        )}

        {game === 'treasure-hunt' && (
          <div className="space-y-4">
            <h4 className="font-extrabold text-lg">🗺️ Treasure Hunt: Solve each tile to reach the Knowledge Chest!</h4>
            <div className="grid grid-cols-4 gap-2 max-w-md">
              {['Start: 2+3=5', '1/2 + 1/2 = 1', 'CPU = Brain', '🏆 Treasure!'].map((label, i) => (
                <button
                  key={label}
                  onClick={() => {
                    if (i === tile + 1) {
                      setTile(i);
                      if (i === 3) {
                        setTile(0);
                        finishGame('math', 'Fractions', 'Treasure Hunt');
                      }
                    }
                  }}
                  className={`p-3 rounded-xl border text-xs font-bold ${
                    i <= tile ? 'bg-amber-400 border-amber-500 text-slate-900' : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">Tap each next tile in order to advance your explorer!</p>
          </div>
        )}
      </div>
    </div>
  );
}
