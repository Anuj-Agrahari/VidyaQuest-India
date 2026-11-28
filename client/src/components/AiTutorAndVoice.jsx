import React, { useState } from 'react';
import { Bot, Mic, Volume2, Send, Sparkles } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { LANGUAGES } from '../utils/i18n';
import { speakText, listenSpeech } from '../utils/speech';
import { VisualDiagram } from './VisualDiagrams';

export default function AiTutorAndVoice({ lang, lowBandwidth, onVoicePracticeComplete }) {
  const [tutorLang, setTutorLang] = useState(lang);
  const [question, setQuestion] = useState('What is Photosynthesis?');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      title: 'Namaskar! I am Kalia AI Tutor 🦉',
      answer: 'Ask me any Science, Math, Computer, or English doubt in English, Hindi, Odia, Bengali, Telugu, Marathi, or Tamil. You can also press the microphone to speak!',
      example: 'Try clicking a quick prompt below or ask your own question.',
      diagram: 'general'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceDrillAnswer, setVoiceDrillAnswer] = useState('');
  const [voiceFeedback, setVoiceFeedback] = useState('');

  async function askTutor(customQ) {
    const qText = (customQ ?? question).trim();
    if (!qText) return;
    setMessages((prev) => [...prev, { sender: 'user', answer: qText }]);
    setLoading(true);
    try {
      const reply = await apiFetch('/api/ai/tutor', {
        method: 'POST',
        body: JSON.stringify({ question: qText, language: tutorLang })
      });
      setMessages((prev) => [...prev, { sender: 'ai', ...reply }]);
      speakText(`${reply.title}. ${reply.answer}`, tutorLang);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          title: 'Offline AI Helper',
          answer: 'In offline mode: Photosynthesis = Sunlight + Water + CO2 -> Food + Oxygen. Fraction = Part / Whole.',
          diagram: 'photosynthesis'
        }
      ]);
    } finally {
      setLoading(false);
      if (!customQ) setQuestion('');
    }
  }

  function startMicAsk() {
    setListening(true);
    listenSpeech({
      lang: tutorLang,
      onResult: (transcript) => {
        setQuestion(transcript);
        askTutor(transcript);
      },
      onError: () => setVoiceFeedback('Microphone unavailable in this browser — type your question in the box.'),
      onEnd: () => setListening(false)
    });
  }

  function startVoiceDrill() {
    const drillPrompts = {
      hi: 'आधा को भिन्न में क्या लिखते हैं?',
      or: 'ଅଧାକୁ ଭଗ୍ନାଂଶରେ କଣ ଲେଖାଯାଏ?',
      bn: 'অর্ধেককে ভগ্নাংশে কী লেখা হয়?',
      te: 'సగాన్ని భిన్నంలో ఎలా రాస్తారు?',
      mr: 'अर्ध्याला अपूर्णांकात कसे लिहितात?',
      ta: 'அரை என்பதை பின்னத்தில் எப்படி எழுதுவது?',
      en: 'What fraction equals one half?'
    };
    const prompt = drillPrompts[tutorLang] || drillPrompts.en;
    speakText(prompt, tutorLang);
    setListening(true);
    listenSpeech({
      lang: tutorLang,
      onResult: (transcript) => {
        setVoiceDrillAnswer(transcript);
        if (transcript.includes('1/2') || transcript.toLowerCase().includes('half') || transcript.includes('one by two')) {
          setVoiceFeedback(`Great speaking! "${transcript}" is correct! (+15 XP)`);
          onVoicePracticeComplete?.();
        } else {
          setVoiceFeedback(`Heard "${transcript}". Hint: One half is 1/2.`);
        }
      },
      onError: (err) => setVoiceFeedback(String(err)),
      onEnd: () => setListening(false)
    });
  }

  return (
    <div className="grid lg:grid-cols-3 gap-5">
      {/* Chatbot Tutor */}
      <div className="lg:col-span-2 card-surface p-5 flex flex-col justify-between min-h-[480px]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">AI Doubt-Solving Chatbot Tutor</h3>
              <p className="text-[11px] text-slate-500">Explains with Voice + Diagrams + Indian Village Examples</p>
            </div>
          </div>

          <select
            value={tutorLang}
            onChange={(e) => setTutorLang(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.native} ({l.label})
              </option>
            ))}
          </select>
        </div>

        <div className="my-4 space-y-3 max-h-[340px] overflow-y-auto pr-1">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[88%] rounded-2xl p-3.5 text-sm space-y-2 ${
                  m.sender === 'user' ? 'bg-teal-600 text-white' : 'bg-slate-50 border border-slate-200 text-slate-800'
                }`}
              >
                {m.title && <div className="font-bold text-teal-800">{m.title}</div>}
                <p className="leading-relaxed">{m.answer}</p>
                {m.example && <p className="text-xs text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200">{m.example}</p>}
                {m.diagram && m.diagram !== 'general' && m.sender === 'ai' && (
                  <VisualDiagram type={m.diagram} lowBandwidth={lowBandwidth} />
                )}
                {m.sender === 'ai' && (
                  <button
                    onClick={() => speakText(m.answer, tutorLang)}
                    className="text-[11px] font-bold text-teal-700 flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Listen Again
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {['What is Photosynthesis?', 'Explain Fractions simply', 'How does a Computer CPU work?', 'Explain Water Cycle'].map((q) => (
              <button
                key={q}
                onClick={() => askTutor(q)}
                className="px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-[11px] font-semibold border border-teal-200"
              >
                {q}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={startMicAsk}
              className={`px-3.5 rounded-xl border font-bold text-xs flex items-center gap-1.5 ${
                listening ? 'bg-rose-600 text-white border-rose-600 animate-pulse' : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
              title="Ask with Voice"
            >
              <Mic className="w-4 h-4" />
            </button>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && askTutor()}
              placeholder="Ask anything in 7 Indian languages..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
            />
            <button
              onClick={() => askTutor()}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" /> Ask
            </button>
          </div>
        </div>
      </div>

      {/* Voice Learning Accessibility Panel */}
      <div className="card-surface p-5 space-y-4 bg-gradient-to-b from-amber-50/70 to-white">
        <div className="flex items-center gap-2">
          <Mic className="w-5 h-5 text-amber-600" />
          <h3 className="font-extrabold text-base text-slate-900">Voice Learning Mode</h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">
          Built for students where typing is difficult: press the microphone, listen to AI questions aloud in your language, and answer by voice!
        </p>

        <div className="p-4 rounded-2xl bg-white border border-amber-200 space-y-3">
          <div className="text-xs font-bold uppercase text-amber-700">Voice Drill Question</div>
          <div className="font-bold text-sm text-slate-900">“What fraction equals one half?”</div>
          <button
            onClick={startVoiceDrill}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center justify-center gap-2"
          >
            <Mic className="w-4 h-4" /> Press Mic & Answer Aloud
          </button>
          <input
            value={voiceDrillAnswer}
            onChange={(e) => setVoiceDrillAnswer(e.target.value)}
            placeholder="Or type answer if no mic (1/2)"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
          />
          <button
            onClick={() => {
              if (voiceDrillAnswer.trim() === '1/2') {
                setVoiceFeedback('Correct! 1/2 is one half! (+15 XP)');
                onVoicePracticeComplete?.();
              } else {
                setVoiceFeedback('Try answering 1/2.');
              }
            }}
            className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-bold"
          >
            Check Voice Answer
          </button>
        </div>

        {voiceFeedback && (
          <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 shrink-0 text-teal-600" /> {voiceFeedback}
          </div>
        )}
      </div>
    </div>
  );
}
