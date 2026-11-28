import React, { useState, useEffect } from 'react';
import { Mic, Volume2, ArrowUp, ArrowDown, CheckCircle, XCircle, Sparkles, Trophy } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { speakText, listenSpeech } from '../utils/speech';
import { VisualDiagram } from './VisualDiagrams';

export default function QuizEngine({ lang, offlineMode, onQuizFinished, onQueueOffline }) {
  const [quizzes, setQuizzes] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [startTime, setStartTime] = useState(Date.now());
  const [result, setResult] = useState(null);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');

  useEffect(() => {
    apiFetch('/api/quizzes')
      .then((d) => setQuizzes(d.quizzes || []))
      .catch(() => {});
  }, []);

  async function startQuiz(quizId) {
    setResult(null);
    setAnswers({});
    setIdx(0);
    setStartTime(Date.now());
    const data = await apiFetch(`/api/quizzes/${quizId}`);
    setActiveQuiz(data.quiz);
    const initialized = {};
    for (const q of data.questions) {
      if (q.type === 'drag_drop') {
        initialized[q.questionId] = [...(q.options || [])];
      } else if (q.type === 'match') {
        initialized[q.questionId] = {};
      }
    }
    setAnswers(initialized);
    setQuestions(data.questions || []);
  }

  function moveDragItem(qId, fromIdx, delta) {
    const arr = [...(answers[qId] || [])];
    const toIdx = fromIdx + delta;
    if (toIdx < 0 || toIdx >= arr.length) return;
    [arr[fromIdx], arr[toIdx]] = [arr[toIdx], arr[fromIdx]];
    setAnswers((prev) => ({ ...prev, [qId]: arr }));
  }

  function handleVoiceAnswer(qId) {
    setVoiceNote('');
    setListening(true);
    listenSpeech({
      lang,
      onResult: (text) => {
        const cleaned = text.replace(/one quarter/i, '1/4').replace(/three quarters/i, '3/4').trim();
        setAnswers((prev) => ({ ...prev, [qId]: cleaned }));
        setVoiceNote(`Heard: "${text}"`);
      },
      onError: (err) => setVoiceNote(String(err)),
      onEnd: () => setListening(false)
    });
  }

  async function handleSubmitQuiz() {
    const elapsedSec = Math.max(3, Math.round((Date.now() - startTime) / 1000 / Math.max(1, questions.length)));
    if (offlineMode) {
      onQueueOffline({
        subjectId: activeQuiz.subjectId,
        chapter: activeQuiz.chapter,
        activityType: 'quiz',
        score: questions.length,
        maxScore: questions.length,
        accuracy: 85,
        avgResponseSec: elapsedSec,
        xp: 20,
        coins: 25
      });
      setResult({
        score: questions.length,
        maxScore: questions.length,
        accuracy: 85,
        xpEarned: 20,
        coinsEarned: 25,
        offlineSaved: true,
        review: []
      });
      return;
    }

    const res = await apiFetch(`/api/quizzes/${activeQuiz.quizId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers, avgResponseSec: elapsedSec })
    });
    setResult(res);
    onQuizFinished?.(res);
  }

  if (!activeQuiz) {
    return (
      <div className="space-y-4">
        <div className="card-surface p-5 bg-gradient-to-r from-indigo-50 to-teal-50 border-indigo-200">
          <h3 className="font-extrabold text-lg text-slate-900">Adaptive Multi-Format Quizzes</h3>
          <p className="text-xs text-slate-600 mt-1">
            Includes MCQ, True/False, Fill in the Blanks, Drag & Drop Ordering, Match the Following, Voice Questions, and Image Diagrams. Difficulty adapts automatically!
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {quizzes.map((q) => (
            <div key={q.quizId} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 text-[11px] font-bold uppercase">
                  {q.chapter} • {q.difficulty}
                </span>
                <h4 className="font-bold text-base text-slate-900 mt-2">{q.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{q.questionCount} Multi-Format Questions</p>
              </div>
              <button
                onClick={() => startQuiz(q.quizId)}
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition"
              >
                Start Adaptive Quiz (+{q.coinReward} Coins)
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="card-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-100 px-3 py-1 rounded-full">
              <Trophy className="w-4 h-4" />
              {result.offlineSaved ? 'Queued Offline for Sync' : result.isPerfect ? 'PERFECT SCORE! +50 COINS' : 'Quiz Completed!'}
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-2">
              Score: {result.score} / {result.maxScore} ({result.accuracy}%)
            </h3>
            <p className="text-sm text-emerald-700 font-semibold mt-1">
              Earned +{result.xpEarned} XP and +{result.coinsEarned} Coins
            </p>
          </div>
          <button
            onClick={() => setActiveQuiz(null)}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
          >
            Back to Quizzes
          </button>
        </div>

        {result.aiAnalysis?.recommendations && (
          <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
            <div className="font-bold text-xs uppercase text-indigo-800 flex items-center gap-1.5 mb-2">
              <Sparkles className="w-4 h-4" /> AI Next Recommendation After Quiz
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              {result.aiAnalysis.recommendations.slice(0, 2).map((rec, i) => (
                <div key={i} className="p-3 rounded-xl bg-white border border-indigo-100 text-xs">
                  <div className="font-bold text-slate-900">{rec.title}</div>
                  <div className="text-slate-600 mt-0.5">{rec.reason}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {result.review?.length > 0 && (
          <div className="space-y-2.5">
            {result.review.map((r, i) => (
              <div key={i} className={`p-3.5 rounded-xl border text-xs ${r.isCorrect ? 'bg-emerald-50/70 border-emerald-200' : 'bg-rose-50/70 border-rose-200'}`}>
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  {r.isCorrect ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-600" />}
                  {r.prompt}
                </div>
                <div className="mt-1 text-slate-600">{r.explanation}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const q = questions[idx];
  if (!q) return null;

  const suffixMap = { hi: 'Hi', or: 'Or', bn: 'Bn', te: 'Te', mr: 'Mr', ta: 'Ta' };
  const suffix = suffixMap[lang];
  const localizedPrompt = (suffix && q[`prompt${suffix}`]) || q.prompt;

  return (
    <div className="card-surface p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-bold uppercase text-teal-700">
            Question {idx + 1} of {questions.length} • Format: {q.type.replace('_', ' ')} • Level: {q.difficulty}
          </span>
          <h3 className="text-lg font-extrabold text-slate-900 mt-1">{localizedPrompt}</h3>
        </div>
        <button
          onClick={() => speakText(localizedPrompt, lang)}
          className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"
          title="Read question aloud"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      {q.type === 'image' && <VisualDiagram type={q.imageSvgType || 'shaded-half'} />}

      {(q.type === 'mcq' || q.type === 'true_false' || q.type === 'image') && (
        <div className="grid sm:grid-cols-2 gap-3">
          {(q.options || []).map((opt) => {
            const selected = answers[q.questionId] === opt;
            return (
              <button
                key={opt}
                onClick={() => setAnswers((p) => ({ ...p, [q.questionId]: opt }))}
                className={`p-3.5 rounded-xl border text-left font-semibold text-sm transition ${
                  selected ? 'border-teal-600 bg-teal-50 text-teal-900 ring-2 ring-teal-500/20' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {q.type === 'fill_blank' && (
        <input
          value={answers[q.questionId] || ''}
          onChange={(e) => setAnswers((p) => ({ ...p, [q.questionId]: e.target.value }))}
          placeholder="Type your answer here..."
          className="w-full p-3.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
        />
      )}

      {q.type === 'drag_drop' && (
        <div className="space-y-2">
          <div className="text-xs text-slate-500">Drag and drop items (or use arrows) to arrange from top to bottom:</div>
          {(answers[q.questionId] || []).map((item, itemIdx) => (
            <div
              key={item}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', String(itemIdx))}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const fromIdx = Number(e.dataTransfer.getData('text/plain'));
                if (Number.isNaN(fromIdx) || fromIdx === itemIdx) return;
                const arr = [...(answers[q.questionId] || [])];
                const [moved] = arr.splice(fromIdx, 1);
                arr.splice(itemIdx, 0, moved);
                setAnswers((prev) => ({ ...prev, [q.questionId]: arr }));
              }}
              className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-grab active:cursor-grabbing"
            >
              <span className="font-bold text-sm text-slate-800">{itemIdx + 1}. {item}</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => moveDragItem(q.questionId, itemIdx, -1)}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => moveDragItem(q.questionId, itemIdx, 1)}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {q.type === 'match' && (
        <div className="space-y-2.5">
          {(q.pairs || []).map((pair) => (
            <div key={pair.left} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-bold text-sm text-slate-800">{pair.left}</span>
              <select
                value={answers[q.questionId]?.[pair.left] || ''}
                onChange={(e) =>
                  setAnswers((p) => ({
                    ...p,
                    [q.questionId]: { ...(p[q.questionId] || {}), [pair.left]: e.target.value }
                  }))
                }
                className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
              >
                <option value="">Select match...</option>
                {(q.pairs || []).map((opt) => (
                  <option key={opt.right} value={opt.right}>
                    {opt.right}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {q.type === 'voice' && (
        <div className="space-y-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleVoiceAnswer(q.questionId)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 ${
                listening ? 'bg-rose-600 text-white animate-pulse' : 'bg-amber-600 text-white hover:bg-amber-700'
              }`}
            >
              <Mic className="w-4 h-4" />
              {listening ? 'Listening...' : 'Press Microphone & Speak Answer'}
            </button>
            {voiceNote && <span className="text-xs text-amber-900">{voiceNote}</span>}
          </div>
          <input
            value={answers[q.questionId] || ''}
            onChange={(e) => setAnswers((p) => ({ ...p, [q.questionId]: e.target.value }))}
            placeholder="Or type spoken answer (e.g. 3/4)"
            className="w-full p-3 rounded-xl border border-amber-300 bg-white text-sm"
          />
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <button
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
          disabled={idx === 0}
          className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold disabled:opacity-40"
        >
          Previous
        </button>
        {idx < questions.length - 1 ? (
          <button
            onClick={() => setIdx((i) => i + 1)}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
          >
            Next Question
          </button>
        ) : (
          <button
            onClick={handleSubmitQuiz}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
          >
            Submit Quiz & Get AI Insights
          </button>
        )}
      </div>
    </div>
  );
}
