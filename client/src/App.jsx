import React, { useState, useEffect } from 'react';
import {
  Flame, Star, Trophy, Coins, Wifi, WifiOff, SignalLow, Bell, LogOut,
  Sparkles, BookOpen, Compass, BrainCircuit, Puzzle, Gamepad2, Bot, Award,
  ShoppingBag, ClipboardList, QrCode, Users, LayoutDashboard, RefreshCw, CheckCircle2, ArrowRight
} from 'lucide-react';
import { apiFetch, clearAuthSession, getSavedUser, getToken } from './utils/api';
import { LANGUAGES, t } from './utils/i18n';
import { getOfflineQueue, queueOfflineActivity, clearOfflineQueue, getSavedOfflineLessons } from './utils/offline';
import AuthScreen from './components/AuthScreen';
import { LearningModule, StoryLearningModule } from './components/LearningAndStories';
import QuizEngine from './components/QuizEngine';
import { PuzzlesModule, MiniGamesModule } from './components/PuzzlesAndGames';
import AiTutorAndVoice from './components/AiTutorAndVoice';
import { LeaderboardModule, RewardStoreModule, CommunityModule, CertificatesAndReportModule } from './components/GamificationSocial';
import { StudentHomeworkModule, SmartAttendanceModule } from './components/HomeworkAndAttendance';
import { TeacherDashboard, ParentDashboard, AdminDashboard } from './components/RoleDashboards';

const THEME_CLASSES = {
  'theme-konark': 'from-amber-50 via-orange-50/40 to-teal-50/50',
  'theme-chilika': 'from-sky-50 via-cyan-50/50 to-teal-50',
  'theme-similipal': 'from-emerald-50 via-green-50/40 to-lime-50/40'
};

const AVATAR_ICONS = {
  'avatar-explorer': '🧭',
  'avatar-scientist': '👩‍🚀',
  'avatar-coder': '🥷',
  'avatar-royal': '👑'
};

export default function App() {
  const [user, setUser] = useState(() => (getToken() ? getSavedUser() : null));
  const [lang, setLang] = useState('en');
  const [tab, setTab] = useState('dashboard');
  const [offlineMode, setOfflineMode] = useState(false);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState(() => getOfflineQueue());
  const [dashboard, setDashboard] = useState(null);
  const [learningData, setLearningData] = useState({ subjects: [], lessons: [], videos: [] });
  const [toast, setToast] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }

  async function loadStudentExperience() {
    try {
      const [dash, learn] = await Promise.all([
        apiFetch('/api/student/dashboard'),
        apiFetch(`/api/learning/overview?lowBandwidth=${lowBandwidth}`)
      ]);
      setDashboard(dash);
      setLearningData(learn);
    } catch {
      const savedLessons = getSavedOfflineLessons();
      if (savedLessons.length > 0) {
        setLearningData((prev) => ({ ...prev, lessons: savedLessons }));
      }
    }
  }

  useEffect(() => {
    if (!user) return;
    if (user.role === 'student') {
      loadStudentExperience();
    }
  }, [user, lowBandwidth]);

  async function handleCompleteActivity(payload) {
    if (offlineMode) {
      const q = queueOfflineActivity({ ...payload, xp: 25, coins: 20 });
      setOfflineQueue(q);
      showToast('Saved to Offline Sync Queue! Press Sync when online.');
      return;
    }
    const res = await apiFetch('/api/learning/complete', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    showToast(`Awesome! +${res.xpEarned} XP & +${res.coinsEarned} Coins earned!`);
    loadStudentExperience();
  }

  async function handleSyncOffline() {
    if (offlineQueue.length === 0) return;
    const res = await apiFetch('/api/offline/sync', {
      method: 'POST',
      body: JSON.stringify({ items: offlineQueue })
    });
    clearOfflineQueue();
    setOfflineQueue([]);
    setOfflineMode(false);
    showToast(`Synced ${res.syncedCount} offline activities! (+${res.totalXp} XP, +${res.totalCoins} Coins)`);
    loadStudentExperience();
  }

  async function handleClaimDailyChallenge() {
    try {
      const res = await apiFetch('/api/daily-challenge/claim', { method: 'POST' });
      showToast(`Daily Challenge Claimed! +${res.coinsEarned} Coins & +${res.xpEarned} XP`);
      loadStudentExperience();
    } catch (err) {
      showToast(err.message);
    }
  }

  function logout() {
    clearAuthSession();
    setShowNotifs(false);
    setOfflineMode(false);
    setLowBandwidth(false);
    setToast('');
    setUser(null);
    setDashboard(null);
    setTab('dashboard');
  }

  if (!user) {
    return <AuthScreen onLogin={setUser} lang={lang} setLang={setLang} />;
  }

  const student = dashboard?.student;
  const themeClass = THEME_CLASSES[student?.equippedTheme || 'theme-konark'] || THEME_CLASSES['theme-konark'];

  const STUDENT_TABS = [
    { id: 'dashboard', label: t(lang, 'dashboard'), icon: LayoutDashboard },
    { id: 'learn', label: t(lang, 'learn'), icon: BookOpen },
    { id: 'stories', label: t(lang, 'stories'), icon: Compass },
    { id: 'quiz', label: t(lang, 'quiz'), icon: BrainCircuit },
    { id: 'puzzles', label: t(lang, 'puzzles'), icon: Puzzle },
    { id: 'games', label: t(lang, 'games'), icon: Gamepad2 },
    { id: 'ai-tutor', label: t(lang, 'aiTutor'), icon: Bot },
    { id: 'leaderboard', label: t(lang, 'leaderboard'), icon: Trophy },
    { id: 'rewards', label: t(lang, 'rewards'), icon: ShoppingBag },
    { id: 'homework', label: t(lang, 'homework'), icon: ClipboardList },
    { id: 'attendance', label: t(lang, 'attendance'), icon: QrCode },
    { id: 'community', label: t(lang, 'community'), icon: Users },
    { id: 'certificates', label: t(lang, 'certificates'), icon: Award }
  ];

  return (
    <div className={`min-h-screen bg-gradient-to-br ${themeClass} ${lowBandwidth ? 'low-bandwidth' : ''}`}>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-600 to-amber-500 text-white font-extrabold flex items-center justify-center shadow-sm">
              VQ
            </div>
            <div>
              <div className="font-extrabold text-base text-slate-900 leading-tight">{t(lang, 'brand')}</div>
              <div className="text-[11px] font-semibold text-teal-700">{t(lang, 'govtTag')}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language Selector */}
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} disabled={!l.supported}>
                  {l.native}
                </option>
              ))}
            </select>

            {/* Emergency 2G/3G Mode */}
            <button
              onClick={() => setLowBandwidth((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                lowBandwidth ? 'bg-amber-500 text-white border-amber-600' : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <SignalLow className="w-3.5 h-3.5" />
              {t(lang, 'emergencyMode')}
            </button>

            {/* Offline Simulation + Sync */}
            {user.role === 'student' && (
              <>
                <button
                  onClick={() => setOfflineMode((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border ${
                    offlineMode ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  {offlineMode ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5 text-emerald-600" />}
                  {offlineMode ? 'Offline Active' : 'Online'}
                </button>
                {offlineQueue.length > 0 && (
                  <button
                    onClick={handleSyncOffline}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Sync ({offlineQueue.length})
                  </button>
                )}
              </>
            )}

            {/* Notifications Bell */}
            {user.role === 'student' && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifs((s) => !s)}
                  className="p-2 rounded-xl border border-slate-200 bg-white relative"
                >
                  <Bell className="w-4 h-4 text-slate-700" />
                  {(dashboard?.notifications?.length || 0) > 0 && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5" />
                  )}
                </button>
                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 space-y-2 z-50">
                    <div className="font-bold text-xs text-slate-900">Notifications</div>
                    {(dashboard?.notifications || []).slice(0, 4).map((n) => (
                      <div key={n.notificationId} className="p-2 rounded-xl bg-slate-50 text-[11px]">
                        <div className="font-bold text-teal-800">{n.title}</div>
                        <div className="text-slate-600">{n.message}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" /> {t(lang, 'logout')}
            </button>
          </div>
        </div>

        {/* Student Navigation Tabs */}
        {user.role === 'student' && (
          <div className="max-w-7xl mx-auto px-4 pb-2.5 flex flex-wrap gap-1.5">
            {STUDENT_TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
                    active ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {item.label}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {toast && (
          <div className="p-3.5 rounded-2xl bg-slate-900 text-white text-xs font-bold flex items-center gap-2 shadow-lg">
            <Sparkles className="w-4 h-4 text-amber-400" /> {toast}
          </div>
        )}

        {user.role === 'teacher' && <TeacherDashboard />}
        {user.role === 'parent' && <ParentDashboard />}
        {user.role === 'admin' && <AdminDashboard />}

        {user.role === 'student' && tab === 'dashboard' && dashboard && (
          <div className="space-y-6">
            {/* Hero Gamified Student Card */}
            <div className="rounded-3xl bg-gradient-to-r from-teal-700 via-emerald-700 to-amber-600 text-white p-6 sm:p-7 shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-4xl border border-white/30">
                    {AVATAR_ICONS[student.equippedAvatar] || '🧭'}
                  </div>
                  <div>
                    <div className="text-xs uppercase font-bold tracking-wider text-amber-200">
                      ID: {student.studentId} • {student.village}, {student.district} • State Rank #{dashboard.rank}
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold">
                      {t(lang, 'welcome')}, {student.name.split(' ')[0]}!
                    </h1>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                  <div className="px-3.5 py-2 rounded-2xl bg-white/15">
                    <div className="text-[11px] text-amber-200 font-semibold flex items-center justify-center gap-1"><Flame className="w-3.5 h-3.5" /> {t(lang, 'dailyStreak')}</div>
                    <div className="font-extrabold text-lg">{student.streakDays} {t(lang, 'days')}</div>
                  </div>
                  <div className="px-3.5 py-2 rounded-2xl bg-white/15">
                    <div className="text-[11px] text-amber-200 font-semibold flex items-center justify-center gap-1"><Star className="w-3.5 h-3.5" /> {t(lang, 'xp')}</div>
                    <div className="font-extrabold text-lg">{student.xp}</div>
                  </div>
                  <div className="px-3.5 py-2 rounded-2xl bg-white/15">
                    <div className="text-[11px] text-amber-200 font-semibold flex items-center justify-center gap-1"><Trophy className="w-3.5 h-3.5" /> {t(lang, 'level')}</div>
                    <div className="font-extrabold text-lg">{student.level}</div>
                  </div>
                  <div className="px-3.5 py-2 rounded-2xl bg-white/15">
                    <div className="text-[11px] text-amber-200 font-semibold flex items-center justify-center gap-1"><Coins className="w-3.5 h-3.5" /> {t(lang, 'coins')}</div>
                    <div className="font-extrabold text-lg">{student.coins}</div>
                  </div>
                  <div className="px-3.5 py-2 rounded-2xl bg-white/15">
                    <div className="text-[11px] text-amber-200 font-semibold">💎 & ⭐</div>
                    <div className="font-extrabold text-lg">{student.diamonds} / {student.stars}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Today's Mission + Daily Challenge */}
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="card-surface p-5 space-y-3">
                <h2 className="font-extrabold text-base text-slate-900">🎯 {t(lang, 'todaysMission')}</h2>
                <div className="space-y-2">
                  {(student.dailyMission || []).map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setTab(m.type === 'quiz' ? 'quiz' : m.type === 'story' ? 'stories' : 'puzzles')}
                      className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                        m.completed ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200 hover:border-teal-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <CheckCircle2 className={`w-4 h-4 ${m.completed ? 'text-emerald-600' : 'text-slate-300'}`} />
                        <span className="font-bold text-sm text-slate-800">{m.title}</span>
                      </div>
                      <span className="text-xs font-bold text-teal-700">+{m.rewardXp} XP</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-surface p-5 flex flex-col justify-between bg-gradient-to-br from-amber-50 to-white border-amber-200 space-y-3">
                <div>
                  <span className="text-xs font-bold uppercase text-amber-700">⚡ {t(lang, 'dailyChallenge')}</span>
                  <h3 className="font-extrabold text-lg text-slate-900 mt-1">Solve 10 Maths Questions</h3>
                  <p className="text-xs text-slate-600 mt-0.5">Reward: 100 Coins + 50 XP + 1 Diamond</p>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Progress</span>
                    <span>
                      {student.dailyChallengeProgress?.solved || 0} / {student.dailyChallengeProgress?.target || 10}
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-amber-100 overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{
                        width: `${Math.min(100, ((student.dailyChallengeProgress?.solved || 0) / (student.dailyChallengeProgress?.target || 10)) * 100)}%`
                      }}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setTab('quiz')} className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
                    Solve Questions
                  </button>
                  <button
                    onClick={handleClaimDailyChallenge}
                    disabled={student.dailyChallengeProgress?.claimed}
                    className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-bold"
                  >
                    {student.dailyChallengeProgress?.claimed ? 'Claimed Today ✓' : 'Claim 100 Coins'}
                  </button>
                </div>
              </div>
            </div>

            {/* AI Personalized Learning Path */}
            <div className="card-surface p-6 space-y-4 border-indigo-200 bg-gradient-to-r from-indigo-50/60 via-white to-teal-50/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold uppercase text-indigo-700 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> {t(lang, 'aiPathTitle')}
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                    Focus Area Detected: <span className="text-rose-600">{dashboard.aiAnalysis.weakChapters[0] || 'Fractions'}</span>
                  </h3>
                </div>
                <div className="text-xs font-bold text-slate-600">
                  Speed: {dashboard.aiAnalysis.learningSpeed} • Engagement: {dashboard.aiAnalysis.engagementScore}/100
                </div>
              </div>

              <div className="grid sm:grid-cols-5 gap-2.5">
                {dashboard.aiAnalysis.personalizedPath.map((step) => (
                  <button
                    key={step.step}
                    onClick={() =>
                      setTab(
                        step.actionType === 'lesson'
                          ? 'learn'
                          : step.actionType === 'game'
                            ? 'games'
                            : step.actionType === 'quiz'
                              ? 'quiz'
                              : 'ai-tutor'
                      )
                    }
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      step.status === 'recommended'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    <div className="text-[10px] font-bold uppercase opacity-80 flex items-center justify-between">
                      Step {step.step} <ArrowRight className="w-3 h-3" />
                    </div>
                    <div className="font-extrabold text-sm mt-1">{step.title}</div>
                    <div className={`text-[11px] mt-1 ${step.status === 'recommended' ? 'text-indigo-100' : 'text-slate-500'}`}>
                      {step.reason}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Badges */}
            <div className="card-surface p-5 space-y-3">
              <h3 className="font-extrabold text-base text-slate-900">🏅 Badges & Achievements</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {dashboard.badgesCatalog.map((b) => {
                  const unlocked = (student.badges || []).includes(b.badgeId);
                  return (
                    <div
                      key={b.badgeId}
                      className={`p-3 rounded-2xl border text-center ${
                        unlocked ? 'bg-amber-50 border-amber-300' : 'bg-slate-50 border-slate-200 opacity-50'
                      }`}
                    >
                      <div className="text-2xl">{unlocked ? '🏆' : '🔒'}</div>
                      <div className="font-bold text-xs text-slate-900 mt-1">{b.name}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{b.description}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {user.role === 'student' && tab === 'learn' && (
          <LearningModule
            subjects={learningData.subjects}
            lessons={learningData.lessons}
            videos={learningData.videos}
            lang={lang}
            lowBandwidth={lowBandwidth}
            offlineMode={offlineMode}
            onCompleteLesson={(lesson) =>
              handleCompleteActivity({
                subjectId: lesson.subjectId,
                chapter: lesson.chapter,
                lessonId: lesson.lessonId,
                activityType: 'lesson',
                score: 10,
                maxScore: 10
              })
            }
          />
        )}

        {user.role === 'student' && tab === 'stories' && (
          <StoryLearningModule
            onCompleteStory={(story) =>
              handleCompleteActivity({
                subjectId: story.subjectId,
                chapter: story.chapter,
                activityType: 'story',
                missionId: 'm2',
                score: 10,
                maxScore: 10
              })
            }
          />
        )}

        {user.role === 'student' && tab === 'quiz' && (
          <QuizEngine
            lang={lang}
            offlineMode={offlineMode}
            onQuizFinished={() => loadStudentExperience()}
            onQueueOffline={(act) => {
              const q = queueOfflineActivity(act);
              setOfflineQueue(q);
              showToast('Quiz result saved offline for sync!');
            }}
          />
        )}

        {user.role === 'student' && tab === 'puzzles' && (
          <PuzzlesModule onReward={(p) => handleCompleteActivity({ ...p, missionId: 'm3' })} />
        )}

        {user.role === 'student' && tab === 'games' && (
          <MiniGamesModule onReward={(g) => handleCompleteActivity(g)} />
        )}

        {user.role === 'student' && tab === 'ai-tutor' && (
          <AiTutorAndVoice
            lang={lang}
            lowBandwidth={lowBandwidth}
            onVoicePracticeComplete={() =>
              handleCompleteActivity({ subjectId: 'math', chapter: 'Fractions', activityType: 'voice', score: 10, maxScore: 10 })
            }
          />
        )}

        {user.role === 'student' && tab === 'leaderboard' && (
          <LeaderboardModule studentId={student?.studentId || 'STU-OD-101'} />
        )}

        {user.role === 'student' && tab === 'rewards' && (
          <RewardStoreModule student={student} onStudentUpdate={() => loadStudentExperience()} />
        )}

        {user.role === 'student' && tab === 'homework' && (
          <StudentHomeworkModule studentId={student?.studentId || 'STU-OD-101'} onRefresh={loadStudentExperience} />
        )}

        {user.role === 'student' && tab === 'attendance' && (
          <SmartAttendanceModule studentId={student?.studentId || 'STU-OD-101'} onRefresh={loadStudentExperience} />
        )}

        {user.role === 'student' && tab === 'community' && <CommunityModule />}

        {user.role === 'student' && tab === 'certificates' && (
          <CertificatesAndReportModule studentId={student?.studentId || 'STU-OD-101'} />
        )}
      </main>
    </div>
  );
}
