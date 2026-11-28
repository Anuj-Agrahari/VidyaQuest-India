import mongoose from 'mongoose';

const { Schema } = mongoose;

export const UserSchema = new Schema({
  userId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['student', 'teacher', 'parent', 'admin'], required: true },
  phone: { type: String, required: true },
  aadhaarLast4: { type: String },
  studentCode: { type: String },
  teacherCode: { type: String },
  schoolId: { type: String },
  village: { type: String },
  district: { type: String },
  state: { type: String, default: 'India' },
  preferredLanguage: { type: String, enum: ['en', 'hi', 'or', 'bn', 'te', 'mr', 'ta'], default: 'en' },
  passwordHash: { type: String },
  linkedStudentIds: [{ type: String }]
}, { timestamps: true });

export const StudentSchema = new Schema({
  studentId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  grade: { type: Number, default: 6 },
  schoolId: { type: String },
  village: { type: String },
  district: { type: String },
  level: { type: Number, default: 1 },
  xp: { type: Number, default: 0 },
  coins: { type: Number, default: 0 },
  diamonds: { type: Number, default: 0 },
  stars: { type: Number, default: 0 },
  streakDays: { type: Number, default: 0 },
  learningHours: { type: Number, default: 0 },
  equippedAvatar: { type: String, default: 'avatar-explorer' },
  equippedTheme: { type: String, default: 'theme-konark' },
  equippedCharacter: { type: String, default: 'char-kalia' },
  unlockedRewards: [{ type: String }],
  badges: [{ type: String }],
  weakChapters: [{ type: String }],
  strongChapters: [{ type: String }],
  dailyMission: [new Schema({
    id: String,
    title: String,
    type: { type: String },
    completed: Boolean,
    rewardXp: Number,
    rewardCoins: Number
  }, { _id: false })],
  dailyChallengeProgress: {
    challengeId: String,
    solved: { type: Number, default: 0 },
    target: { type: Number, default: 10 },
    claimed: { type: Boolean, default: false }
  }
}, { timestamps: true });

export const TeacherSchema = new Schema({
  teacherId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  schoolId: { type: String },
  subjects: [{ type: String }],
  classes: [{
    classId: String,
    name: String,
    grade: Number,
    studentIds: [String]
  }]
}, { timestamps: true });

export const SchoolSchema = new Schema({
  schoolId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  village: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, default: 'Odisha' },
  studentCount: { type: Number, default: 0 },
  teacherCount: { type: Number, default: 0 },
  avgEngagement: { type: Number, default: 0 }
}, { timestamps: true });

export const SubjectSchema = new Schema({
  subjectId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  nameHi: String,
  nameOr: String,
  nameBn: String,
  nameTe: String,
  nameMr: String,
  nameTa: String,
  icon: String,
  color: String,
  description: String
});

export const LessonSchema = new Schema({
  lessonId: { type: String, required: true, unique: true },
  subjectId: { type: String, required: true },
  chapter: { type: String, required: true },
  title: { type: String, required: true },
  titleHi: String,
  titleOr: String,
  titleBn: String,
  titleTe: String,
  titleMr: String,
  titleTa: String,
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  durationMins: { type: Number, default: 8 },
  sizeKb: { type: Number, default: 42 },
  summary: String,
  summaryHi: String,
  summaryOr: String,
  summaryBn: String,
  summaryTe: String,
  summaryMr: String,
  summaryTa: String,
  voiceScript: String,
  voiceScriptHi: String,
  voiceScriptOr: String,
  voiceScriptBn: String,
  voiceScriptTe: String,
  voiceScriptMr: String,
  voiceScriptTa: String,
  visualDiagramType: String,
  slides: [{ title: String, content: String, visualHint: String }],
  lowBandwidthText: String,
  xpReward: { type: Number, default: 25 },
  coinReward: { type: Number, default: 15 }
});

export const VideoSchema = new Schema({
  videoId: { type: String, required: true, unique: true },
  lessonId: { type: String, required: true },
  subjectId: { type: String, required: true },
  title: String,
  durationSec: Number,
  lowBandwidthSizeKb: Number,
  storyboard: [{ timestamp: String, caption: String, scene: String }]
});

export const QuizSchema = new Schema({
  quizId: { type: String, required: true, unique: true },
  subjectId: { type: String, required: true },
  lessonId: String,
  chapter: String,
  title: { type: String, required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard', 'adaptive'], default: 'adaptive' },
  xpReward: { type: Number, default: 20 },
  coinReward: { type: Number, default: 25 },
  createdBy: String
});

export const QuestionSchema = new Schema({
  questionId: { type: String, required: true, unique: true },
  quizId: { type: String, required: true },
  subjectId: { type: String, required: true },
  chapter: String,
  type: {
    type: String,
    enum: ['mcq', 'true_false', 'fill_blank', 'drag_drop', 'match', 'voice', 'image'],
    required: true
  },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  prompt: { type: String, required: true },
  promptHi: String,
  promptOr: String,
  promptBn: String,
  promptTe: String,
  promptMr: String,
  promptTa: String,
  options: [String],
  pairs: [{ left: String, right: String }],
  correctOrder: [String],
  correctAnswer: Schema.Types.Mixed,
  imageSvgType: String,
  explanation: String,
  hint: String
});

export const AchievementSchema = new Schema({
  achievementId: { type: String, required: true, unique: true },
  studentId: { type: String, required: true },
  studentName: String,
  village: String,
  title: String,
  description: String,
  cheers: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export const BadgeSchema = new Schema({
  badgeId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: String,
  icon: String,
  criteriaType: String,
  threshold: Number,
  color: String
});

export const RewardSchema = new Schema({
  rewardId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, enum: ['avatar', 'theme', 'character', 'certificate'] },
  costCoins: { type: Number, required: true },
  previewIcon: String,
  description: String
});

export const LeaderboardSchema = new Schema({
  studentId: { type: String, required: true },
  name: String,
  village: String,
  schoolId: String,
  schoolName: String,
  district: String,
  state: { type: String, default: 'Odisha' },
  xpWeekly: Number,
  xpMonthly: Number,
  xpOverall: Number,
  level: Number,
  avatar: String
});

export const AttendanceSchema = new Schema({
  attendanceId: { type: String, required: true, unique: true },
  sessionCode: { type: String, required: true },
  schoolId: String,
  classId: String,
  teacherId: String,
  studentId: String,
  studentName: String,
  method: { type: String, enum: ['qr', 'face_sim', 'manual'], default: 'qr' },
  date: String,
  status: { type: String, enum: ['present', 'absent'], default: 'present' }
}, { timestamps: true });

export const HomeworkSchema = new Schema({
  homeworkId: { type: String, required: true, unique: true },
  classId: String,
  teacherId: String,
  subjectId: String,
  title: { type: String, required: true },
  description: String,
  deadline: String,
  maxMarks: { type: Number, default: 20 },
  submissions: [{
    studentId: String,
    studentName: String,
    answerText: String,
    submittedAt: String,
    marks: Number,
    feedback: String,
    status: { type: String, enum: ['submitted', 'graded'], default: 'submitted' }
  }]
}, { timestamps: true });

export const ProgressSchema = new Schema({
  progressId: { type: String, required: true, unique: true },
  studentId: { type: String, required: true },
  subjectId: String,
  chapter: String,
  lessonId: String,
  quizId: String,
  activityType: { type: String, enum: ['lesson', 'quiz', 'game', 'puzzle', 'story', 'voice'] },
  score: Number,
  maxScore: Number,
  accuracy: Number,
  avgResponseSec: Number,
  mistakes: [String],
  completedAt: { type: Date, default: Date.now },
  syncedFromOffline: { type: Boolean, default: false }
});

export const CoinLedgerSchema = new Schema({
  txId: { type: String, required: true, unique: true },
  studentId: { type: String, required: true },
  amount: Number,
  type: { type: String, enum: ['earn', 'spend'] },
  reason: String,
  createdAt: { type: Date, default: Date.now }
});

export const XpLedgerSchema = new Schema({
  txId: { type: String, required: true, unique: true },
  studentId: { type: String, required: true },
  amount: Number,
  reason: String,
  createdAt: { type: Date, default: Date.now }
});

export const CertificateSchema = new Schema({
  certificateId: { type: String, required: true, unique: true },
  verificationCode: { type: String, required: true, unique: true },
  studentId: { type: String, required: true },
  studentName: String,
  schoolName: String,
  district: String,
  courseTitle: String,
  scorePercent: Number,
  issuedDate: String
});

export const NotificationSchema = new Schema({
  notificationId: { type: String, required: true, unique: true },
  targetRole: { type: String, enum: ['all', 'student', 'teacher', 'parent', 'admin'], default: 'all' },
  userId: String,
  category: { type: String, enum: ['reminder', 'homework', 'challenge', 'exam', 'achievement', 'system'] },
  title: String,
  message: String,
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export const models = {
  Users: mongoose.models.Users || mongoose.model('Users', UserSchema),
  Students: mongoose.models.Students || mongoose.model('Students', StudentSchema),
  Teachers: mongoose.models.Teachers || mongoose.model('Teachers', TeacherSchema),
  Schools: mongoose.models.Schools || mongoose.model('Schools', SchoolSchema),
  Subjects: mongoose.models.Subjects || mongoose.model('Subjects', SubjectSchema),
  Lessons: mongoose.models.Lessons || mongoose.model('Lessons', LessonSchema),
  Videos: mongoose.models.Videos || mongoose.model('Videos', VideoSchema),
  Quizzes: mongoose.models.Quizzes || mongoose.model('Quizzes', QuizSchema),
  Questions: mongoose.models.Questions || mongoose.model('Questions', QuestionSchema),
  Achievements: mongoose.models.Achievements || mongoose.model('Achievements', AchievementSchema),
  Badges: mongoose.models.Badges || mongoose.model('Badges', BadgeSchema),
  Rewards: mongoose.models.Rewards || mongoose.model('Rewards', RewardSchema),
  Leaderboard: mongoose.models.Leaderboard || mongoose.model('Leaderboard', LeaderboardSchema),
  Attendance: mongoose.models.Attendance || mongoose.model('Attendance', AttendanceSchema),
  Homework: mongoose.models.Homework || mongoose.model('Homework', HomeworkSchema),
  Progress: mongoose.models.Progress || mongoose.model('Progress', ProgressSchema),
  Coins: mongoose.models.Coins || mongoose.model('Coins', CoinLedgerSchema),
  XP: mongoose.models.XP || mongoose.model('XP', XpLedgerSchema),
  Certificates: mongoose.models.Certificates || mongoose.model('Certificates', CertificateSchema),
  Notifications: mongoose.models.Notifications || mongoose.model('Notifications', NotificationSchema)
};
