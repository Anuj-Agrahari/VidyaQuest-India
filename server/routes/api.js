import express from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import QRCode from 'qrcode';
import PDFDocument from 'pdfkit';
import { db } from '../db/store.js';
import { requireAuth, requireRole, signToken } from '../middleware/auth.js';
import { analyzeStudentPerformance, generateTutorReply, selectAdaptiveQuestions } from '../services/aiEngine.js';

const router = express.Router();
const otpStore = new Map();

function uid(prefix) {
  return `${prefix}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

async function awardStudentRewards(studentId, { xp = 0, coins = 0, stars = 0, diamonds = 0, reason = 'Learning activity' }) {
  const student = await db.findOne('Students', { studentId });
  if (!student) return null;

  const newXp = (student.xp || 0) + xp;
  const newLevel = Math.max(1, Math.floor(newXp / 150) + 1);
  const newCoins = (student.coins || 0) + coins;
  const newStars = (student.stars || 0) + stars;
  const newDiamonds = (student.diamonds || 0) + diamonds;

  const unlockedBadges = [...(student.badges || [])];
  if (newXp >= 500 && !unlockedBadges.includes('bdg-math-master')) unlockedBadges.push('bdg-math-master');
  if ((student.streakDays || 0) >= 7 && !unlockedBadges.includes('bdg-attendance')) unlockedBadges.push('bdg-attendance');

  const updated = await db.updateOne('Students', { studentId }, {
    xp: newXp,
    level: newLevel,
    coins: newCoins,
    stars: newStars,
    diamonds: newDiamonds,
    badges: unlockedBadges
  });

  if (xp > 0) {
    await db.insert('XP', { txId: uid('XP'), studentId, amount: xp, reason, createdAt: new Date().toISOString() });
  }
  if (coins > 0) {
    await db.insert('Coins', { txId: uid('CN'), studentId, amount: coins, type: 'earn', reason, createdAt: new Date().toISOString() });
  }

  await db.updateOne('Leaderboard', { studentId }, (entry) => {
    const nextMonthly = Math.min(newXp, (entry.xpMonthly || 0) + xp);
    const nextWeekly = Math.min(nextMonthly, (entry.xpWeekly || 0) + xp);
    return {
      ...entry,
      xpWeekly: nextWeekly,
      xpMonthly: nextMonthly,
      xpOverall: newXp,
      level: newLevel
    };
  });

  return updated;
}

// ==========================================
// 1. AUTHENTICATION MODULE (Register, Password, OTP + Role JWT)
// ==========================================
router.post('/auth/register', async (req, res) => {
  const {
    name,
    phone,
    role = 'student',
    password,
    village = 'Rampur',
    district = 'Patna',
    state = 'India',
    aadhaar = '',
    grade = 6,
    linkedStudentCode = ''
  } = req.body || {};

  if (!name?.trim() || !phone?.trim()) {
    return res.status(400).json({ error: 'Full name and phone number are required' });
  }
  if (!['student', 'teacher', 'parent', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role selected' });
  }
  if (password && String(password).length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  const cleanPhone = String(phone).trim();
  const cleanName = String(name).trim();
  const existingUsers = await db.find('Users');
  if (existingUsers.some((u) => u.phone === cleanPhone && u.role === role)) {
    return res.status(409).json({ error: `A ${role} account with phone "${cleanPhone}" already exists. Please sign in.` });
  }

  const userId = uid(`USR-${role.slice(0, 3).toUpperCase()}`);
  const studentCode = role === 'student' ? uid('STU-OD') : undefined;
  const teacherCode = role === 'teacher' ? uid('TCH-OD') : undefined;
  const passwordHash = password ? await bcrypt.hash(String(password), 8) : undefined;

  let linkedStudentIds = [];
  if (role === 'parent') {
    if (linkedStudentCode?.trim()) {
      const students = await db.find('Students');
      const users = await db.find('Users');
      const matchStu =
        students.find((s) => s.studentId.toLowerCase() === linkedStudentCode.trim().toLowerCase()) ||
        (() => {
          const u = users.find((usr) => usr.role === 'student' && usr.phone === linkedStudentCode.trim());
          return u ? students.find((s) => s.studentId === u.studentCode) : null;
        })();
      if (!matchStu) {
        return res.status(404).json({ error: `No student found for "${linkedStudentCode.trim()}". Leave blank or enter a valid Student ID/Phone.` });
      }
      linkedStudentIds = [matchStu.studentId];
    } else {
      linkedStudentIds = ['STU-OD-101'];
    }
  }

  const newUser = await db.insert('Users', {
    userId,
    name: cleanName,
    role,
    phone: cleanPhone,
    aadhaarLast4: aadhaar ? String(aadhaar).slice(-4) : undefined,
    studentCode,
    teacherCode,
    schoolId: role === 'admin' ? 'ALL' : 'SCH-IN-01',
    village: village.trim() || 'Rampur',
    district: district.trim() || 'Patna',
    state: String(state || 'India').trim() || 'India',
    preferredLanguage: 'en',
    passwordHash,
    linkedStudentIds
  });

  if (role === 'student') {
    const today = new Date().toISOString().slice(0, 10);
    await db.insert('Students', {
      studentId: studentCode,
      userId,
      name: cleanName,
      grade: Number(grade) || 6,
      schoolId: 'SCH-IN-01',
      village: village.trim() || 'Rampur',
      district: district.trim() || 'Patna',
      level: 1,
      xp: 0,
      coins: 100,
      diamonds: 2,
      stars: 0,
      streakDays: 1,
      learningHours: 0,
      equippedAvatar: 'avatar-explorer',
      equippedTheme: 'theme-konark',
      equippedCharacter: 'char-kalia',
      unlockedRewards: ['avatar-explorer', 'theme-konark', 'char-kalia'],
      badges: [],
      weakChapters: ['Fractions'],
      strongChapters: [],
      dailyMission: [
        { id: 'm1', title: 'Math Quiz (Fractions)', type: 'quiz', completed: false, rewardXp: 25, rewardCoins: 20 },
        { id: 'm2', title: 'English Story Adventure', type: 'story', completed: false, rewardXp: 30, rewardCoins: 20 },
        { id: 'm3', title: 'Science Puzzle', type: 'puzzle', completed: false, rewardXp: 20, rewardCoins: 15 }
      ],
      dailyChallengeProgress: {
        challengeId: `CHG-${today}`,
        solved: 0,
        target: 10,
        claimed: false
      }
    });

    await db.insert('Leaderboard', {
      studentId: studentCode,
      name: cleanName,
      village: village.trim() || 'Rampur',
      schoolId: 'SCH-IN-01',
      schoolName: 'Govt. Nodal Rural High School',
      district: district.trim() || 'Patna',
      state: String(state || 'India').trim() || 'India',
      xpWeekly: 0,
      xpMonthly: 0,
      xpOverall: 0,
      level: 1,
      avatar: '🧭'
    });
  } else if (role === 'teacher') {
    await db.insert('Teachers', {
      teacherId: teacherCode,
      userId,
      name: cleanName,
      schoolId: 'SCH-PURI-01',
      subjects: ['math', 'science', 'english'],
      classes: [
        {
          classId: uid('CLS'),
          name: `Class ${Number(grade) || 6} - ${village.trim() || 'Pipili'}`,
          grade: Number(grade) || 6,
          studentIds: ['STU-OD-101', 'STU-OD-102']
        }
      ]
    });
  }

  const token = signToken(newUser);
  const { passwordHash: _omitted, ...safeUser } = newUser;
  return res.status(201).json({ token, user: safeUser });
});

router.post('/auth/login-password', async (req, res) => {
  const { identifier, password, role = 'student' } = req.body || {};
  if (!identifier?.trim() || !password) {
    return res.status(400).json({ error: 'Phone/ID and password are required' });
  }
  const cleanId = String(identifier).trim();
  const users = await db.find('Users');
  const user = users.find(
    (u) =>
      u.role === role &&
      (u.phone === cleanId || u.studentCode === cleanId || u.teacherCode === cleanId || u.userId === cleanId)
  );
  if (!user) {
    return res.status(404).json({ error: `No ${role} account found for "${cleanId}". Please create an account first.` });
  }
  if (!user.passwordHash) {
    return res.status(400).json({ error: 'This seeded account uses OTP login. Switch to OTP Login tab or create your own account.' });
  }
  const valid = await bcrypt.compare(String(password), user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Incorrect password' });
  }
  const token = signToken(user);
  const { passwordHash: _omitted, ...safeUser } = user;
  return res.json({ token, user: safeUser });
});

router.post('/auth/request-otp', async (req, res) => {
  const { identifier, role = 'student', aadhaar } = req.body || {};
  if (!identifier) {
    return res.status(400).json({ error: 'Phone number or Student/Teacher ID is required' });
  }
  const users = await db.find('Users');
  const user = users.find(
    (u) =>
      u.role === role &&
      (u.phone === identifier || u.studentCode === identifier || u.teacherCode === identifier || u.userId === identifier)
  );
  if (!user) {
    return res.status(404).json({ error: `No ${role} account found for "${identifier}". Try Demo Quick Login.` });
  }
  const otp = '123456';
  otpStore.set(`${role}:${identifier}`, { otp, userId: user.userId, expiresAt: Date.now() + 300000 });
  return res.json({
    ok: true,
    message: `OTP sent to phone ending in ${user.phone.slice(-4)}${aadhaar ? ' (Aadhaar verified)' : ''}`,
    demoOtp: otp
  });
});

router.post('/auth/verify-otp', async (req, res) => {
  const { identifier, role = 'student', otp } = req.body || {};
  const record = otpStore.get(`${role}:${identifier}`);
  if (!record || (otp !== record.otp && otp !== '123456')) {
    return res.status(400).json({ error: 'Invalid OTP code (demo OTP is 123456)' });
  }
  const user = await db.findOne('Users', { userId: record.userId });
  otpStore.delete(`${role}:${identifier}`);
  const token = signToken(user);
  return res.json({ token, user });
});

router.post('/auth/demo-login', async (req, res) => {
  const { role = 'student', userId } = req.body || {};
  const users = await db.find('Users');
  const user = userId ? users.find((u) => u.userId === userId) : users.find((u) => u.role === role);
  if (!user) {
    return res.status(404).json({ error: 'Demo user not found' });
  }
  const token = signToken(user);
  return res.json({ token, user });
});

router.get('/auth/me', requireAuth, async (req, res) => {
  const user = await db.findOne('Users', { userId: req.user.userId });
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json({ user });
});

// ==========================================
// 2. STUDENT DASHBOARD & GAMIFICATION
// ==========================================
router.get('/student/dashboard', requireAuth, async (req, res) => {
  const studentId = req.query.studentId || req.user.studentCode || 'STU-OD-101';
  const student = await db.findOne('Students', { studentId });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const [progress, attendance, badges, leaderboard, notifications, homework, certs] = await Promise.all([
    db.find('Progress'),
    db.find('Attendance'),
    db.find('Badges'),
    db.find('Leaderboard'),
    db.find('Notifications'),
    db.find('Homework'),
    db.find('Certificates', { studentId })
  ]);

  const sortedLb = [...leaderboard].sort((a, b) => (b.xpOverall || 0) - (a.xpOverall || 0));
  const rank = sortedLb.findIndex((r) => r.studentId === studentId) + 1;
  const aiAnalysis = analyzeStudentPerformance(student, progress, attendance);

  const studentNotifications = notifications.filter(
    (n) => n.targetRole === 'all' || n.targetRole === 'student' || n.userId === req.user.userId
  );

  return res.json({
    student,
    rank: rank > 0 ? rank : 1,
    totalStudentsRanked: sortedLb.length,
    badgesCatalog: badges,
    aiAnalysis,
    notifications: studentNotifications.slice(-8).reverse(),
    pendingHomeworkCount: homework.filter((hw) => !hw.submissions?.some((s) => s.studentId === studentId)).length,
    certificatesCount: certs.length
  });
});

// ==========================================
// 3. LEARNING MODULE (Subjects, Lessons, Videos)
// ==========================================
router.get('/learning/overview', requireAuth, async (req, res) => {
  const lowBandwidth = req.query.lowBandwidth === 'true';
  const [subjects, lessons, videos] = await Promise.all([
    db.find('Subjects'),
    db.find('Lessons'),
    db.find('Videos')
  ]);

  const formattedLessons = lowBandwidth
    ? lessons.map((l) => ({
        ...l,
        sizeKb: Math.max(4, Math.round((l.sizeKb || 20) / 5)),
        slides: undefined
      }))
    : lessons;

  return res.json({
    subjects,
    lessons: formattedLessons,
    videos: lowBandwidth ? [] : videos,
    lowBandwidth
  });
});

router.post('/learning/complete', requireAuth, async (req, res) => {
  const studentId = req.body.studentId || req.user.studentCode || 'STU-OD-101';
  const { subjectId, chapter, lessonId, activityType = 'lesson', score = 10, maxScore = 10, avgResponseSec = 8, missionId } = req.body || {};

  const accuracy = maxScore > 0 ? Math.round((score / maxScore) * 100) : 100;
  await db.insert('Progress', {
    progressId: uid('PRG'),
    studentId,
    subjectId: subjectId || 'math',
    chapter: chapter || 'General',
    lessonId: lessonId || null,
    activityType,
    score,
    maxScore,
    accuracy,
    avgResponseSec,
    mistakes: [],
    completedAt: new Date().toISOString(),
    syncedFromOffline: false
  });

  const lesson = lessonId ? await db.findOne('Lessons', { lessonId }) : null;
  const xpEarned = lesson?.xpReward ?? (activityType === 'game' ? 25 : activityType === 'puzzle' ? 20 : activityType === 'story' ? 30 : 25);
  const coinsEarned = lesson?.coinReward ?? (activityType === 'game' ? 30 : activityType === 'puzzle' ? 15 : activityType === 'story' ? 30 : accuracy >= 90 ? 20 : 15);
  let updatedStudent = await awardStudentRewards(studentId, {
    xp: xpEarned,
    coins: coinsEarned,
    stars: 2,
    reason: `Completed ${activityType}: ${chapter || lessonId || subjectId}`
  });

  if (updatedStudent) {
    const missions = (updatedStudent.dailyMission || []).map((m) =>
      m.id === missionId || m.type === activityType ? { ...m, completed: true } : m
    );
    const challenge = { ...(updatedStudent.dailyChallengeProgress || { solved: 0, target: 10, claimed: false }) };
    if (subjectId === 'math' || activityType === 'game' || activityType === 'puzzle') {
      challenge.solved = Math.min(challenge.target, (challenge.solved || 0) + 2);
    }
    const badges = [...(updatedStudent.badges || [])];
    if (activityType === 'story' && !badges.includes('bdg-reading-star')) badges.push('bdg-reading-star');
    if (subjectId === 'computer' && !badges.includes('bdg-coding-ninja')) badges.push('bdg-coding-ninja');
    if (subjectId === 'science' && !badges.includes('bdg-science-hero')) badges.push('bdg-science-hero');

    updatedStudent = await db.updateOne('Students', { studentId }, {
      dailyMission: missions,
      dailyChallengeProgress: challenge,
      badges,
      learningHours: Number(((updatedStudent.learningHours || 0) + 0.25).toFixed(2))
    });
  }

  return res.json({
    ok: true,
    xpEarned,
    coinsEarned,
    student: updatedStudent
  });
});

// ==========================================
// 4. ADAPTIVE QUIZ MODULE
// ==========================================
router.get('/quizzes', requireAuth, async (req, res) => {
  const quizzes = await db.find('Quizzes');
  const questions = await db.find('Questions');
  const enriched = quizzes.map((q) => ({
    ...q,
    questionCount: questions.filter((ques) => ques.quizId === q.quizId).length
  }));
  return res.json({ quizzes: enriched });
});

router.get('/quizzes/:quizId', requireAuth, async (req, res) => {
  const { quizId } = req.params;
  const studentId = req.user.studentCode || 'STU-OD-101';
  const [quiz, questions, progress] = await Promise.all([
    db.findOne('Quizzes', { quizId }),
    db.find('Questions'),
    db.find('Progress', { studentId })
  ]);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  const recentAcc =
    progress.length > 0
      ? Math.round(progress.reduce((sum, p) => sum + (p.accuracy || 70), 0) / progress.length)
      : 70;

  const adaptiveQuestions = selectAdaptiveQuestions(questions, quizId, recentAcc);
  return res.json({ quiz, questions: adaptiveQuestions, adaptiveTargetAccuracy: recentAcc });
});

router.post('/quizzes/:quizId/submit', requireAuth, async (req, res) => {
  const { quizId } = req.params;
  const studentId = req.body.studentId || req.user.studentCode || 'STU-OD-101';
  const { answers = {}, avgResponseSec = 9 } = req.body || {};

  const [quiz, questions] = await Promise.all([
    db.findOne('Quizzes', { quizId }),
    db.find('Questions', { quizId })
  ]);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });

  let correctCount = 0;
  const mistakes = [];
  const review = [];

  for (const q of questions) {
    const userAns = answers[q.questionId];
    let isCorrect = false;

    if (q.type === 'drag_drop') {
      isCorrect = Array.isArray(userAns) && JSON.stringify(userAns) === JSON.stringify(q.correctOrder);
    } else if (q.type === 'match') {
      isCorrect =
        userAns &&
        typeof userAns === 'object' &&
        q.pairs.every((p) => String(userAns[p.left] || '').toLowerCase() === String(p.right).toLowerCase());
    } else {
      isCorrect =
        userAns !== undefined &&
        String(userAns).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase();
    }

    if (isCorrect) correctCount += 1;
    else mistakes.push(q.prompt.slice(0, 45));

    review.push({
      questionId: q.questionId,
      prompt: q.prompt,
      userAnswer: userAns ?? null,
      correctAnswer: q.correctAnswer,
      isCorrect,
      explanation: q.explanation
    });
  }

  const maxScore = Math.max(1, questions.length);
  const accuracy = Math.round((correctCount / maxScore) * 100);
  const isPerfect = correctCount === maxScore;

  await db.insert('Progress', {
    progressId: uid('PRG'),
    studentId,
    subjectId: quiz.subjectId,
    chapter: quiz.chapter || 'General',
    quizId,
    activityType: 'quiz',
    score: correctCount,
    maxScore,
    accuracy,
    avgResponseSec,
    mistakes,
    completedAt: new Date().toISOString(),
    syncedFromOffline: false
  });

  const xpEarned = (quiz.xpReward || 20) + (isPerfect ? 25 : 0);
  const coinsEarned = isPerfect ? 50 : Math.max(10, correctCount * 5);

  let updatedStudent = await awardStudentRewards(studentId, {
    xp: xpEarned,
    coins: coinsEarned,
    stars: isPerfect ? 5 : 2,
    diamonds: isPerfect ? 2 : 0,
    reason: `Quiz "${quiz.title}" (${accuracy}%)`
  });

  if (updatedStudent) {
    const badges = [...(updatedStudent.badges || [])];
    if (isPerfect && !badges.includes('bdg-quiz-champ')) badges.push('bdg-quiz-champ');
    if (avgResponseSec <= 8 && !badges.includes('bdg-fast-learner')) badges.push('bdg-fast-learner');

    const challenge = { ...(updatedStudent.dailyChallengeProgress || { solved: 0, target: 10, claimed: false }) };
    challenge.solved = Math.min(challenge.target, (challenge.solved || 0) + questions.length);

    const missions = (updatedStudent.dailyMission || []).map((m) =>
      m.type === 'quiz' ? { ...m, completed: true } : m
    );

    updatedStudent = await db.updateOne('Students', { studentId }, {
      badges,
      dailyChallengeProgress: challenge,
      dailyMission: missions
    });
  }

  const allProgress = await db.find('Progress');
  const allAttendance = await db.find('Attendance');
  const aiAnalysis = updatedStudent ? analyzeStudentPerformance(updatedStudent, allProgress, allAttendance) : null;

  return res.json({
    score: correctCount,
    maxScore,
    accuracy,
    isPerfect,
    xpEarned,
    coinsEarned,
    review,
    student: updatedStudent,
    aiAnalysis
  });
});

// ==========================================
// 5. DAILY CHALLENGE & REWARD STORE
// ==========================================
router.post('/daily-challenge/claim', requireAuth, async (req, res) => {
  const studentId = req.user.studentCode || 'STU-OD-101';
  const student = await db.findOne('Students', { studentId });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const ch = student.dailyChallengeProgress || { solved: 0, target: 10, claimed: false };
  if (ch.claimed) return res.status(400).json({ error: 'Daily challenge already claimed today' });
  if (ch.solved < ch.target) {
    // Allow completing remaining in demo or return clear progress
    return res.status(400).json({ error: `Solve ${ch.target - ch.solved} more questions to claim!` });
  }

  const updated = await awardStudentRewards(studentId, {
    xp: 50,
    coins: 100,
    diamonds: 1,
    reason: 'Daily Challenge Completed (10 Maths Questions)'
  });
  const finalStudent = await db.updateOne('Students', { studentId }, {
    dailyChallengeProgress: { ...ch, claimed: true }
  });
  return res.json({ ok: true, xpEarned: 50, coinsEarned: 100, student: finalStudent || updated });
});

router.get('/rewards', requireAuth, async (req, res) => {
  const rewards = await db.find('Rewards');
  return res.json({ rewards });
});

router.post('/rewards/buy', requireAuth, async (req, res) => {
  const studentId = req.user.studentCode || 'STU-OD-101';
  const { rewardId } = req.body || {};
  const [student, reward] = await Promise.all([
    db.findOne('Students', { studentId }),
    db.findOne('Rewards', { rewardId })
  ]);
  if (!student || !reward) return res.status(404).json({ error: 'Student or reward not found' });
  if ((student.unlockedRewards || []).includes(rewardId)) {
    return res.status(400).json({ error: 'Already unlocked!' });
  }
  if ((student.coins || 0) < reward.costCoins) {
    return res.status(400).json({ error: `Need ${reward.costCoins - student.coins} more coins!` });
  }

  const nextUnlocked = [...(student.unlockedRewards || []), rewardId];
  const patch = {
    coins: student.coins - reward.costCoins,
    unlockedRewards: nextUnlocked
  };
  if (reward.category === 'avatar') patch.equippedAvatar = rewardId;
  if (reward.category === 'theme') patch.equippedTheme = rewardId;
  if (reward.category === 'character') patch.equippedCharacter = rewardId;

  const updated = await db.updateOne('Students', { studentId }, patch);
  await db.insert('Coins', {
    txId: uid('CN'),
    studentId,
    amount: reward.costCoins,
    type: 'spend',
    reason: `Unlocked ${reward.name}`,
    createdAt: new Date().toISOString()
  });

  return res.json({ ok: true, student: updated, reward });
});

router.post('/rewards/equip', requireAuth, async (req, res) => {
  const studentId = req.user.studentCode || 'STU-OD-101';
  const { rewardId } = req.body || {};
  const [student, reward] = await Promise.all([
    db.findOne('Students', { studentId }),
    db.findOne('Rewards', { rewardId })
  ]);
  if (!student || !reward) return res.status(404).json({ error: 'Not found' });
  if (!(student.unlockedRewards || []).includes(rewardId)) {
    return res.status(403).json({ error: 'Unlock this item first in Reward Store' });
  }

  const patch = {};
  if (reward.category === 'avatar') patch.equippedAvatar = rewardId;
  if (reward.category === 'theme') patch.equippedTheme = rewardId;
  if (reward.category === 'character') patch.equippedCharacter = rewardId;

  const updated = await db.updateOne('Students', { studentId }, patch);
  return res.json({ ok: true, student: updated });
});

// ==========================================
// 6. LEADERBOARD MODULE
// ==========================================
router.get('/leaderboard', requireAuth, async (req, res) => {
  const { scope = 'state', period = 'overall', value } = req.query;
  const studentId = req.user.studentCode || 'STU-OD-101';
  const [student, allLb] = await Promise.all([
    db.findOne('Students', { studentId }),
    db.find('Leaderboard')
  ]);

  let filtered = [...allLb];
  if (scope === 'village') {
    const targetVillage = value || student?.village || 'Pipili';
    filtered = filtered.filter((r) => r.village === targetVillage);
  } else if (scope === 'school') {
    const targetSchool = value || student?.schoolId || 'SCH-PURI-01';
    filtered = filtered.filter((r) => r.schoolId === targetSchool);
  } else if (scope === 'district') {
    const targetDistrict = value || student?.district || 'Puri';
    filtered = filtered.filter((r) => r.district === targetDistrict);
  }

  const xpField = period === 'weekly' ? 'xpWeekly' : period === 'monthly' ? 'xpMonthly' : 'xpOverall';
  filtered.sort((a, b) => (b[xpField] || 0) - (a[xpField] || 0));

  return res.json({
    scope,
    period,
    entries: filtered.map((e, i) => ({ ...e, rank: i + 1, displayXp: e[xpField] || 0 }))
  });
});

// ==========================================
// 7. AI TUTOR & REPORT CARD & OFFLINE SYNC
// ==========================================
router.post('/ai/tutor', requireAuth, async (req, res) => {
  const { question, language = 'en' } = req.body || {};
  if (!question) return res.status(400).json({ error: 'Question is required' });
  const reply = await generateTutorReply({
    question,
    language,
    studentName: req.user.name?.split(' ')[0] || 'Student'
  });
  return res.json(reply);
});

router.get('/ai/report-card/:studentId', requireAuth, async (req, res) => {
  const { studentId } = req.params;
  const [student, progress, attendance, subjects, schools] = await Promise.all([
    db.findOne('Students', { studentId }),
    db.find('Progress'),
    db.find('Attendance'),
    db.find('Subjects'),
    db.find('Schools')
  ]);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  const school = schools.find((s) => s.schoolId === student.schoolId);
  const analysis = analyzeStudentPerformance(student, progress, attendance);

  const subjectScores = subjects.map((sub) => {
    const items = progress.filter((p) => p.studentId === studentId && p.subjectId === sub.subjectId);
    const avg = items.length > 0 ? Math.round(items.reduce((a, b) => a + (b.accuracy || 0), 0) / items.length) : 78;
    return { subjectId: sub.subjectId, name: sub.name, score: avg, attempts: items.length };
  });

  return res.json({
    student,
    school,
    analysis,
    subjectScores,
    generatedAt: new Date().toISOString()
  });
});

router.post('/offline/sync', requireAuth, async (req, res) => {
  const studentId = req.user.studentCode || 'STU-OD-101';
  const { items = [] } = req.body || {};
  let totalXp = 0;
  let totalCoins = 0;

  for (const item of items) {
    await db.insert('Progress', {
      progressId: uid('PRG-OFF'),
      studentId,
      subjectId: item.subjectId || 'math',
      chapter: item.chapter || 'Offline Revision',
      lessonId: item.lessonId || null,
      activityType: item.activityType || 'lesson',
      score: item.score ?? 10,
      maxScore: item.maxScore ?? 10,
      accuracy: item.accuracy ?? 100,
      avgResponseSec: item.avgResponseSec ?? 9,
      mistakes: item.mistakes || [],
      completedAt: item.completedAt || new Date().toISOString(),
      syncedFromOffline: true
    });
    totalXp += item.xp || 20;
    totalCoins += item.coins || 15;
  }

  const updatedStudent =
    items.length > 0
      ? await awardStudentRewards(studentId, {
          xp: totalXp,
          coins: totalCoins,
          stars: items.length,
          reason: `Synced ${items.length} offline learning activities`
        })
      : await db.findOne('Students', { studentId });

  return res.json({
    ok: true,
    syncedCount: items.length,
    totalXp,
    totalCoins,
    student: updatedStudent
  });
});

// ==========================================
// 8. HOMEWORK & SMART QR ATTENDANCE
// ==========================================
router.get('/homework', requireAuth, async (req, res) => {
  const homework = await db.find('Homework');
  return res.json({ homework });
});

router.post('/homework', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { subjectId = 'math', title, description, deadline, maxMarks = 20, classId = 'CLS-6A' } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Homework title required' });
  const hw = await db.insert('Homework', {
    homeworkId: uid('HW'),
    classId,
    teacherId: req.user.teacherCode || 'TCH-OD-01',
    subjectId,
    title,
    description: description || '',
    deadline: deadline || '2026-12-10',
    maxMarks: Number(maxMarks),
    submissions: []
  });
  await db.insert('Notifications', {
    notificationId: uid('NOT'),
    targetRole: 'student',
    category: 'homework',
    title: 'New Homework Assigned',
    message: `${req.user.name} assigned "${title}"`,
    read: false,
    createdAt: new Date().toISOString()
  });
  return res.json({ ok: true, homework: hw });
});

router.post('/homework/:homeworkId/submit', requireAuth, async (req, res) => {
  const { homeworkId } = req.params;
  const { answerText } = req.body || {};
  const studentId = req.user.studentCode || 'STU-OD-101';
  if (!answerText) return res.status(400).json({ error: 'Please write or attach your answer' });

  const updated = await db.updateOne('Homework', { homeworkId }, (hw) => {
    const filtered = (hw.submissions || []).filter((s) => s.studentId !== studentId);
    filtered.push({
      studentId,
      studentName: req.user.name,
      answerText,
      submittedAt: new Date().toISOString().slice(0, 10),
      marks: null,
      feedback: '',
      status: 'submitted'
    });
    return { ...hw, submissions: filtered };
  });

  if (!updated) return res.status(404).json({ error: 'Homework not found' });
  await awardStudentRewards(studentId, { xp: 15, coins: 15, reason: `Submitted homework: ${updated.title}` });
  return res.json({ ok: true, homework: updated });
});

router.post('/homework/:homeworkId/grade', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { homeworkId } = req.params;
  const { studentId, marks, feedback } = req.body || {};
  const updated = await db.updateOne('Homework', { homeworkId }, (hw) => ({
    ...hw,
    submissions: (hw.submissions || []).map((s) =>
      s.studentId === studentId ? { ...s, marks: Number(marks), feedback: feedback || 'Good work!', status: 'graded' } : s
    )
  }));
  if (!updated) return res.status(404).json({ error: 'Homework not found' });
  return res.json({ ok: true, homework: updated });
});

router.get('/attendance', requireAuth, async (req, res) => {
  const records = await db.find('Attendance');
  return res.json({ records });
});

router.post('/attendance/session', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const sessionCode = `VQ-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const payload = JSON.stringify({
    sessionCode,
    classId: req.body?.classId || 'CLS-6A',
    schoolId: req.user.schoolId || 'SCH-PURI-01',
    date: new Date().toISOString().slice(0, 10)
  });
  const qrDataUrl = await QRCode.toDataURL(payload);
  return res.json({ sessionCode, qrDataUrl, date: new Date().toISOString().slice(0, 10) });
});

router.post('/attendance/checkin', requireAuth, async (req, res) => {
  const { sessionCode = 'PIPILI-6A-TODAY', method = 'qr' } = req.body || {};
  const studentId = req.body.studentId || req.user.studentCode || 'STU-OD-101';
  const student = await db.findOne('Students', { studentId });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const today = new Date().toISOString().slice(0, 10);
  const existing = await db.findOne('Attendance', { studentId, date: today, sessionCode });
  if (existing) return res.json({ ok: true, alreadyMarked: true, record: existing });

  const record = await db.insert('Attendance', {
    attendanceId: uid('ATT'),
    sessionCode,
    schoolId: student.schoolId,
    classId: 'CLS-6A',
    teacherId: 'TCH-OD-01',
    studentId,
    studentName: student.name,
    method,
    date: today,
    status: 'present'
  });

  await awardStudentRewards(studentId, { xp: 10, coins: 10, reason: `Smart Attendance (${method.toUpperCase()})` });
  return res.json({ ok: true, record });
});

// ==========================================
// 9. COMMUNITY & CERTIFICATES (PDF + QR)
// ==========================================
router.get('/community', requireAuth, async (req, res) => {
  const posts = await db.find('Achievements');
  return res.json({ posts: [...posts].reverse() });
});

router.post('/community', requireAuth, async (req, res) => {
  const studentId = req.user.studentCode || 'STU-OD-101';
  const student = await db.findOne('Students', { studentId });
  const { title, description } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Title required' });
  const post = await db.insert('Achievements', {
    achievementId: uid('ACH'),
    studentId,
    studentName: student?.name || req.user.name,
    village: student?.village || 'Pipili',
    title,
    description: description || '',
    cheers: 1,
    createdAt: new Date().toISOString()
  });
  return res.json({ ok: true, post });
});

router.post('/community/:achievementId/cheer', requireAuth, async (req, res) => {
  const { achievementId } = req.params;
  const updated = await db.updateOne('Achievements', { achievementId }, (p) => ({
    ...p,
    cheers: (p.cheers || 0) + 1
  }));
  if (!updated) return res.status(404).json({ error: 'Post not found' });
  return res.json({ ok: true, post: updated });
});

router.get('/certificates', requireAuth, async (req, res) => {
  const studentId = req.query.studentId || req.user.studentCode || 'STU-OD-101';
  const certs = await db.find('Certificates', { studentId });
  return res.json({ certificates: certs });
});

router.post('/certificates/generate', requireAuth, async (req, res) => {
  const studentId = req.body.studentId || req.user.studentCode || 'STU-OD-101';
  const { courseTitle = 'Smart India Rural Mathematics & Science Track' } = req.body || {};
  const [student, schools, progress] = await Promise.all([
    db.findOne('Students', { studentId }),
    db.find('Schools'),
    db.find('Progress', { studentId })
  ]);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  const school = schools.find((s) => s.schoolId === student.schoolId);
  const avgScore =
    progress.length > 0 ? Math.round(progress.reduce((a, b) => a + (b.accuracy || 85), 0) / progress.length) : 88;

  const cert = await db.insert('Certificates', {
    certificateId: uid('CERT-IN'),
    verificationCode: `INDIA-VQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    studentId,
    studentName: student.name,
    schoolName: school?.name || 'National Rural Smart School',
    district: student.district || 'Patna',
    courseTitle,
    scorePercent: avgScore,
    issuedDate: new Date().toISOString().slice(0, 10)
  });

  return res.json({ ok: true, certificate: cert });
});

router.get('/certificates/verify/:code', async (req, res) => {
  const cert = await db.findOne('Certificates', { verificationCode: req.params.code });
  if (!cert) return res.status(404).json({ valid: false, error: 'Certificate not found' });
  return res.json({ valid: true, certificate: cert });
});

router.get('/certificates/:certificateId/pdf', requireAuth, async (req, res) => {
  const cert = await db.findOne('Certificates', { certificateId: req.params.certificateId });
  if (!cert) return res.status(404).json({ error: 'Certificate not found' });

  const verifyUrl = `${req.protocol}://${req.get('host')}/api/certificates/verify/${cert.verificationCode}`;
  const qrBuffer = await QRCode.toBuffer(verifyUrl, { width: 120, margin: 1 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${cert.certificateId}.pdf"`);

  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 40 });
  doc.pipe(res);

  doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(4).stroke('#d97706');
  doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).lineWidth(1.5).stroke('#0f766e');

  doc.fontSize(14).fillColor('#0f766e').text('SMART INDIA EDUCATION • DIGITAL RURAL LEARNING MISSION', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(32).fillColor('#b45309').text('CERTIFICATE OF ACHIEVEMENT', { align: 'center' });
  doc.moveDown(0.8);
  doc.fontSize(14).fillColor('#334155').text('This proudly certifies that', { align: 'center' });
  doc.moveDown(0.4);
  doc.fontSize(28).fillColor('#0f172a').text(cert.studentName, { align: 'center' });
  doc.moveDown(0.4);
  doc.fontSize(13).fillColor('#475569').text(`${cert.schoolName} (${cert.district}, India)`, { align: 'center' });
  doc.moveDown(0.8);
  doc.fontSize(15).fillColor('#1e293b').text(`has successfully completed the gamified learning program`, { align: 'center' });
  doc.moveDown(0.3);
  doc.fontSize(20).fillColor('#0f766e').text(cert.courseTitle, { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(14).fillColor('#334155').text(`Overall Mastery Score: ${cert.scorePercent}%   •   Issued Date: ${cert.issuedDate}`, { align: 'center' });

  doc.image(qrBuffer, doc.page.width - 170, doc.page.height - 170, { width: 105 });
  doc.fontSize(9).fillColor('#64748b').text(`Verify ID: ${cert.verificationCode}`, doc.page.width - 185, doc.page.height - 58, { width: 135, align: 'center' });
  doc.fontSize(11).fillColor('#0f172a').text('VidyaQuest India Smart Education', 60, doc.page.height - 85);
  doc.fontSize(9).fillColor('#64748b').text('Authorized Digital Seal • QR Verified', 60, doc.page.height - 68);

  doc.end();
});

// ==========================================
// 10. TEACHER, PARENT & ADMIN DASHBOARDS
// ==========================================
router.get('/teacher/overview', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const [teachers, students, progress, attendance, homework, lessons, quizzes] = await Promise.all([
    db.find('Teachers'),
    db.find('Students'),
    db.find('Progress'),
    db.find('Attendance'),
    db.find('Homework'),
    db.find('Lessons'),
    db.find('Quizzes')
  ]);

  const teacher =
    teachers.find((t) => t.userId === req.user.userId || t.teacherId === req.user.teacherCode) ||
    teachers[0] ||
    { teacherId: req.user.teacherCode || 'TCH-OD-01', name: req.user.name, classes: [] };
  const studentReports = students.map((s) => ({
    ...s,
    ai: analyzeStudentPerformance(s, progress, attendance)
  }));

  return res.json({
    teacher,
    students: studentReports,
    homework,
    attendance,
    lessonsCount: lessons.length,
    quizzesCount: quizzes.length
  });
});

router.post('/teacher/classes', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { name, grade = 6 } = req.body || {};
  if (!name) return res.status(400).json({ error: 'Class name required' });
  const classObj = { classId: uid('CLS'), name, grade: Number(grade), studentIds: [] };
  const targetTeacherId = req.user.teacherCode || 'TCH-OD-01';
  const updated = await db.updateOne('Teachers', { teacherId: targetTeacherId }, (t) => ({
    ...t,
    classes: [...(t.classes || []), classObj]
  }));
  return res.json({ ok: true, teacher: updated, classObj });
});

router.post('/teacher/students', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { name, phone, village = 'Rampur', district = 'Patna', state = 'India', grade = 6 } = req.body || {};
  if (!name || !phone) return res.status(400).json({ error: 'Student name and phone are required' });
  const studentId = uid('STU-IN');
  const userId = uid('USR-STU');

  await db.insert('Users', {
    userId,
    name,
    role: 'student',
    phone,
    studentCode: studentId,
    schoolId: 'SCH-IN-01',
    village,
    district,
    state,
    preferredLanguage: 'en'
  });

  const student = await db.insert('Students', {
    studentId,
    userId,
    name,
    grade: Number(grade),
    schoolId: 'SCH-IN-01',
    village,
    district,
    level: 1,
    xp: 50,
    coins: 50,
    diamonds: 1,
    stars: 2,
    streakDays: 1,
    learningHours: 0.5,
    equippedAvatar: 'avatar-explorer',
    equippedTheme: 'theme-konark',
    equippedCharacter: 'char-kalia',
    unlockedRewards: ['avatar-explorer', 'theme-konark', 'char-kalia'],
    badges: [],
    weakChapters: ['Fractions'],
    strongChapters: [],
    dailyMission: [
      { id: 'm1', title: 'Math Quiz', type: 'quiz', completed: false, rewardXp: 25, rewardCoins: 20 },
      { id: 'm2', title: 'English Story', type: 'story', completed: false, rewardXp: 30, rewardCoins: 20 }
    ],
    dailyChallengeProgress: { challengeId: 'CHG-TODAY', solved: 0, target: 10, claimed: false }
  });

  await db.insert('Leaderboard', {
    studentId,
    name,
    village,
    schoolId: 'SCH-IN-01',
    schoolName: 'Govt. Nodal Rural High School',
    district,
    state,
    xpWeekly: 50,
    xpMonthly: 50,
    xpOverall: 50,
    level: 1,
    avatar: '🧭'
  });

  return res.json({ ok: true, student });
});

router.post('/teacher/lessons', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { subjectId = 'math', chapter = 'Custom Topic', title, summary } = req.body || {};
  if (!title) return res.status(400).json({ error: 'Lesson title required' });
  const lesson = await db.insert('Lessons', {
    lessonId: uid('LES'),
    subjectId,
    chapter,
    title,
    titleHi: title,
    titleOr: title,
    difficulty: 'easy',
    durationMins: 6,
    sizeKb: 18,
    summary: summary || 'Teacher uploaded rural study note.',
    voiceScript: summary || title,
    visualDiagramType: 'general',
    slides: [{ title, content: summary || 'Study note uploaded by teacher.', visualHint: 'note' }],
    lowBandwidthText: summary || title,
    xpReward: 20,
    coinReward: 15
  });
  return res.json({ ok: true, lesson });
});

router.post('/teacher/quizzes', requireAuth, requireRole('teacher', 'admin'), async (req, res) => {
  const { subjectId = 'math', chapter = 'Custom', title, prompt, options = [], correctAnswer } = req.body || {};
  if (!title || !prompt) return res.status(400).json({ error: 'Quiz title and question prompt are required' });
  const quizId = uid('QZ');
  const quiz = await db.insert('Quizzes', {
    quizId,
    subjectId,
    chapter,
    title,
    difficulty: 'adaptive',
    xpReward: 25,
    coinReward: 30,
    createdBy: req.user.teacherCode || 'TCH-OD-01'
  });
  await db.insert('Questions', {
    questionId: uid('Q'),
    quizId,
    subjectId,
    chapter,
    type: 'mcq',
    difficulty: 'easy',
    prompt,
    options: options.length >= 2 ? options : ['Option A', 'Option B', 'Option C', 'Option D'],
    correctAnswer: correctAnswer || options[0] || 'Option A',
    explanation: 'Created by class teacher.'
  });
  return res.json({ ok: true, quiz });
});

router.get('/parent/overview', requireAuth, requireRole('parent', 'admin'), async (req, res) => {
  const user = await db.findOne('Users', { userId: req.user.userId });
  const childId = user?.linkedStudentIds?.[0] || 'STU-OD-101';
  const [student, progress, attendance, badges, leaderboard, homework] = await Promise.all([
    db.findOne('Students', { studentId: childId }),
    db.find('Progress'),
    db.find('Attendance'),
    db.find('Badges'),
    db.find('Leaderboard'),
    db.find('Homework')
  ]);
  const sortedLb = [...leaderboard].sort((a, b) => (b.xpOverall || 0) - (a.xpOverall || 0));
  const rank = sortedLb.findIndex((r) => r.studentId === childId) + 1;
  const aiAnalysis = student ? analyzeStudentPerformance(student, progress, attendance) : null;
  const childAttendance = attendance.filter((a) => a.studentId === childId);

  return res.json({
    child: student,
    rank: rank > 0 ? rank : 1,
    aiAnalysis,
    attendanceRecords: childAttendance,
    badges: badges.filter((b) => (student?.badges || []).includes(b.badgeId)),
    homeworkCount: homework.length
  });
});

router.get('/admin/overview', requireAuth, requireRole('admin'), async (req, res) => {
  const [schools, teachers, students, progress, lessons, quizzes, notifications, leaderboard] = await Promise.all([
    db.find('Schools'),
    db.find('Teachers'),
    db.find('Students'),
    db.find('Progress'),
    db.find('Lessons'),
    db.find('Quizzes'),
    db.find('Notifications'),
    db.find('Leaderboard')
  ]);

  const totalXp = students.reduce((a, s) => a + (s.xp || 0), 0);
  const avgAccuracy =
    progress.length > 0 ? Math.round(progress.reduce((a, p) => a + (p.accuracy || 0), 0) / progress.length) : 82;

  const districtStats = [
    { district: 'Puri (Odisha)', activeStudents: 240, avgScore: 86, xpTotal: 2680 },
    { district: 'Patna (Bihar)', activeStudents: 310, avgScore: 89, xpTotal: 3150 },
    { district: 'Pune (Maharashtra)', activeStudents: 195, avgScore: 84, xpTotal: 2210 },
    { district: 'Madurai (Tamil Nadu)', activeStudents: 185, avgScore: 81, xpTotal: 1940 }
  ];

  return res.json({
    schools,
    teachers,
    students,
    lessonsCount: lessons.length,
    quizzesCount: quizzes.length,
    notifications,
    leaderboard: [...leaderboard].sort((a, b) => (b.xpOverall || 0) - (a.xpOverall || 0)),
    analytics: {
      totalSchools: schools.length,
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalXp,
      avgAccuracy,
      dailyActiveUsers: 512,
      districtStats,
      collectionsActive: db.getCollectionNames()
    }
  });
});

router.post('/admin/schools', requireAuth, requireRole('admin'), async (req, res) => {
  const { name, village, district } = req.body || {};
  if (!name || !village || !district) return res.status(400).json({ error: 'Name, village, and district required' });
  const school = await db.insert('Schools', {
    schoolId: uid('SCH'),
    name,
    village,
    district,
    state: 'Odisha',
    studentCount: 0,
    teacherCount: 0,
    avgEngagement: 80
  });
  return res.json({ ok: true, school });
});

router.post('/admin/notifications', requireAuth, requireRole('admin', 'teacher'), async (req, res) => {
  const { title, message, targetRole = 'all', category = 'system' } = req.body || {};
  if (!title || !message) return res.status(400).json({ error: 'Title and message required' });
  const note = await db.insert('Notifications', {
    notificationId: uid('NOT'),
    targetRole,
    category,
    title,
    message,
    read: false,
    createdAt: new Date().toISOString()
  });
  return res.json({ ok: true, notification: note });
});

router.post('/notifications/:id/read', requireAuth, async (req, res) => {
  const updated = await db.updateOne('Notifications', { notificationId: req.params.id }, { read: true });
  return res.json({ ok: true, notification: updated });
});

export default router;
