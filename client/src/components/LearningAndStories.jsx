import React, { useState } from 'react';
import { Volume2, VolumeX, Download, CheckCircle2, Play, Compass, BookOpen, Sparkles, WifiOff } from 'lucide-react';
import { VisualDiagram } from './VisualDiagrams';
import { speakText, stopSpeaking } from '../utils/speech';
import { getSavedOfflineLessons, saveLessonOffline } from '../utils/offline';

const LANG_SUFFIX = { hi: 'Hi', or: 'Or', bn: 'Bn', te: 'Te', mr: 'Mr', ta: 'Ta' };

function pickLang(obj, field, lang) {
  if (!obj) return '';
  const suffix = LANG_SUFFIX[lang];
  if (suffix && obj[`${field}${suffix}`]) return obj[`${field}${suffix}`];
  return obj[field] || '';
}

export function LearningModule({ subjects, lessons, videos, lang, lowBandwidth, offlineMode, onCompleteLesson }) {
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [activeLesson, setActiveLesson] = useState(lessons[0] || null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [savedIds, setSavedIds] = useState(() => getSavedOfflineLessons().map((l) => l.lessonId));
  const [speaking, setSpeaking] = useState(false);

  const visibleLessons =
    selectedSubject === 'all' ? lessons : lessons.filter((l) => l.subjectId === selectedSubject);

  const currentLesson = activeLesson || visibleLessons[0];
  const lessonVideos = videos.filter((v) => v.lessonId === currentLesson?.lessonId);

  function getLocalizedTitle(l) {
    return pickLang(l, 'title', lang);
  }

  function getLocalizedSummary(l) {
    return pickLang(l, 'summary', lang);
  }

  function getVoiceScript(l) {
    return pickLang(l, 'voiceScript', lang) || l?.lowBandwidthText || l?.summary || '';
  }

  function handleSaveOffline(lesson) {
    saveLessonOffline(lesson);
    setSavedIds(getSavedOfflineLessons().map((l) => l.lessonId));
  }

  function toggleSpeak() {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else if (currentLesson) {
      speakText(getVoiceScript(currentLesson), lang);
      setSpeaking(true);
    }
  }

  return (
    <div className="space-y-5">
      {/* Subject Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedSubject('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
            selectedSubject === 'all' ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          All Subjects ({lessons.length})
        </button>
        {subjects.map((sub) => (
          <button
            key={sub.subjectId}
            onClick={() => {
              setSelectedSubject(sub.subjectId);
              const first = lessons.find((l) => l.subjectId === sub.subjectId);
              if (first) {
                setActiveLesson(first);
                setSlideIdx(0);
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              selectedSubject === sub.subjectId
                ? 'bg-teal-600 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: sub.color }} />
            {pickLang(sub, 'name', lang)}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Lesson List */}
        <div className="space-y-2.5">
          {visibleLessons.map((l) => {
            const isSelected = currentLesson?.lessonId === l.lessonId;
            const isSaved = savedIds.includes(l.lessonId);
            return (
              <div
                key={l.lessonId}
                onClick={() => {
                  setActiveLesson(l);
                  setSlideIdx(0);
                  stopSpeaking();
                  setSpeaking(false);
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition ${
                  isSelected ? 'border-teal-600 bg-teal-50/70 shadow-sm' : 'bg-white border-slate-200 hover:border-teal-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">{l.chapter}</span>
                  <span className="text-[11px] text-slate-500">{l.sizeKb || 12} KB</span>
                </div>
                <div className="font-bold text-sm text-slate-900 mt-1">{getLocalizedTitle(l)}</div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>+{l.xpReward} XP • +{l.coinReward} Coins</span>
                  {isSaved && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                      <WifiOff className="w-3 h-3" /> Saved
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Interactive Lesson Viewer */}
        {currentLesson && (
          <div className="lg:col-span-2 card-surface p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
                  <span>{currentLesson.chapter}</span>
                  <span>•</span>
                  <span className="uppercase">{currentLesson.difficulty}</span>
                  {lowBandwidth && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">2G/3G Text Mode</span>
                  )}
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">{getLocalizedTitle(currentLesson)}</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleSpeak}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                    speaking ? 'bg-amber-100 border-amber-300 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {speaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {speaking ? 'Stop Voice' : 'Voice Explain'}
                </button>
                <button
                  onClick={() => handleSaveOffline(currentLesson)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800"
                >
                  <Download className="w-4 h-4" />
                  {savedIds.includes(currentLesson.lessonId) ? 'Offline Ready' : 'Save Offline'}
                </button>
              </div>
            </div>

            {lowBandwidth ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-slate-800 leading-relaxed">
                <div className="font-bold text-amber-900 mb-1">Ultra-Low Bandwidth Study Card ({currentLesson.sizeKb} KB)</div>
                <p>{currentLesson.lowBandwidthText || getLocalizedSummary(currentLesson)}</p>
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-600">{getLocalizedSummary(currentLesson)}</p>
                <VisualDiagram type={currentLesson.visualDiagramType} lowBandwidth={lowBandwidth} />

                {currentLesson.slides && currentLesson.slides.length > 0 && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span className="font-bold text-slate-800">
                        Animated Concept Slide {slideIdx + 1} / {currentLesson.slides.length}
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                          disabled={slideIdx === 0}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
                        >
                          Prev
                        </button>
                        <button
                          onClick={() => setSlideIdx((i) => Math.min(currentLesson.slides.length - 1, i + 1))}
                          disabled={slideIdx >= currentLesson.slides.length - 1}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                    <div className="text-base font-bold text-teal-800">{currentLesson.slides[slideIdx]?.title}</div>
                    <div className="text-sm text-slate-700 mt-1">{currentLesson.slides[slideIdx]?.content}</div>
                  </div>
                )}

                {lessonVideos.length > 0 && (
                  <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-800">
                      <Play className="w-4 h-4" /> Video Storyboard: {lessonVideos[0].title}
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2">
                      {lessonVideos[0].storyboard.map((sb, idx) => (
                        <div key={idx} className="p-2.5 rounded-xl bg-white border border-indigo-100 text-xs">
                          <span className="font-mono text-indigo-600 font-bold">{sb.timestamp}</span>
                          <p className="text-slate-700 mt-1">{sb.caption}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="pt-2 flex items-center justify-between border-t border-slate-100">
              <div className="text-xs text-slate-500">
                {offlineMode ? 'Offline mode active: completion will queue for sync.' : 'Completing awards XP, Coins & updates AI Path.'}
              </div>
              <button
                onClick={() => onCompleteLesson(currentLesson)}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2 shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                Complete Lesson (+{currentLesson.xpReward} XP)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const STORIES = [
  {
    id: 'story-village',
    title: 'Village Adventure: The Canal & Harvest',
    subjectId: 'math',
    chapter: 'Addition & Fractions',
    scenes: [
      {
        title: 'Scene 1: Farmer Hari’s Problem',
        narrative:
          'Welcome to Rampur village! Farmer Hari needs 80 kg of rice seeds to plant his monsoon field. He already has 45 kg in his barn. How many more kg must he buy from the village co-op?',
        question: '45 + ? = 80 kg',
        options: ['25 kg', '35 kg', '40 kg', '30 kg'],
        answer: '35 kg',
        successNote: 'Correct! 45 + 35 = 80 kg. Farmer Hari loads the bullock cart and heads to the canal!'
      },
      {
        title: 'Scene 2: Sharing the Irrigation Water',
        narrative:
          'Four neighboring farmers share one canal equally for 12 hours. If Hari gets 1 equal share out of 4, what fraction of the water time is his?',
        question: 'Select Hari’s fraction of canal time:',
        options: ['1/2', '1/3', '1/4', '3/4'],
        answer: '1/4',
        successNote: 'Brilliant! 1/4 of 12 hours = 3 hours. The paddy fields turn lush green!'
      }
    ]
  },
  {
    id: 'story-coastal',
    title: 'Coastal & River Eco-Mission',
    subjectId: 'science',
    chapter: 'Photosynthesis & Ecology',
    scenes: [
      {
        title: 'Scene 1: Helping Mangrove Trees',
        narrative:
          'Along India’s coastal lagoons, young mangroves protect villages from cyclones. What energy source do mangrove leaves trap in chlorophyll to grow?',
        question: 'Choose the right energy source:',
        options: ['Moonlight', 'Sunlight', 'Wind Power', 'Sand'],
        answer: 'Sunlight',
        successNote: 'Yes! Sunlight powers photosynthesis, keeping the coastal forest strong!'
      },
      {
        title: 'Scene 2: Clean Water Promise',
        narrative:
          'River dolphins love clean river and lagoon water. Which process turns surface water into vapor to form monsoon clouds?',
        question: 'Pick the water cycle step:',
        options: ['Evaporation', 'Freezing', 'Melting', 'Digestion'],
        answer: 'Evaporation',
        successNote: 'Mission Accomplished! Clean rivers nourish farms across India!'
      }
    ]
  }
];

export function StoryLearningModule({ onCompleteStory }) {
  const [storyIdx, setStoryIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);

  const story = STORIES[storyIdx];
  const scene = story.scenes[sceneIdx];

  function pickOption(opt) {
    if (opt === scene.answer) {
      setFeedback(scene.successNote);
      if (sceneIdx + 1 < story.scenes.length) {
        setTimeout(() => {
          setSceneIdx((s) => s + 1);
          setFeedback('');
        }, 1200);
      } else {
        setDone(true);
        onCompleteStory(story);
      }
    } else {
      setFeedback('Not quite — think about the village clue and try again!');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {STORIES.map((st, idx) => (
          <button
            key={st.id}
            onClick={() => {
              setStoryIdx(idx);
              setSceneIdx(0);
              setFeedback('');
              setDone(false);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
              storyIdx === idx ? 'bg-amber-500 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            <Compass className="w-4 h-4" />
            {st.title}
          </button>
        ))}
      </div>

      <div className="card-surface p-6 bg-gradient-to-br from-amber-50/70 via-white to-teal-50/60 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> Interactive Story • Step {sceneIdx + 1} of {story.scenes.length}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
            Reward: +30 XP & +30 Coins
          </span>
        </div>

        <h3 className="text-xl font-extrabold text-slate-900">{scene.title}</h3>
        <p className="text-slate-700 leading-relaxed text-sm sm:text-base">{scene.narrative}</p>

        <div className="p-4 rounded-2xl bg-white border border-amber-200 space-y-3">
          <div className="font-bold text-sm text-slate-900">{scene.question}</div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {scene.options.map((opt) => (
              <button
                key={opt}
                disabled={done}
                onClick={() => pickOption(opt)}
                className="p-3 rounded-xl border border-slate-200 hover:border-amber-500 hover:bg-amber-50 text-left font-semibold text-sm transition"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {feedback && (
          <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-sm text-teal-900 font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
            {feedback}
          </div>
        )}
      </div>
    </div>
  );
}
