import React, { useState, useEffect } from 'react';
import { Users, PlusCircle, QrCode, AlertTriangle, BarChart3, School, Bell, Award, BookOpen } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { CertificatesAndReportModule } from './GamificationSocial';

export function TeacherDashboard() {
  const [data, setData] = useState(null);
  const [qrSession, setQrSession] = useState(null);
  const [msg, setMsg] = useState('');
  const [newClass, setNewClass] = useState('');
  const [newStudent, setNewStudent] = useState({ name: '', phone: '', village: 'Pipili' });
  const [newNote, setNewNote] = useState({ subjectId: 'math', chapter: 'Fractions', title: '', summary: '' });
  const [newHw, setNewHw] = useState({ subjectId: 'math', title: '', description: '', deadline: '2026-12-10', maxMarks: 20 });
  const [newQuiz, setNewQuiz] = useState({ title: '', prompt: '', opt1: '', opt2: '' });
  const [selectedReportId, setSelectedReportId] = useState('STU-OD-101');

  async function refresh() {
    const res = await apiFetch('/api/teacher/overview');
    setData(res);
  }

  useEffect(() => {
    refresh().catch(() => {});
  }, []);

  async function generateQr() {
    const res = await apiFetch('/api/attendance/session', { method: 'POST', body: JSON.stringify({ classId: 'CLS-6A' }) });
    setQrSession(res);
  }

  async function addClass(e) {
    e.preventDefault();
    await apiFetch('/api/teacher/classes', { method: 'POST', body: JSON.stringify({ name: newClass, grade: 6 }) });
    setNewClass('');
    setMsg('New class created!');
    refresh();
  }

  async function addStudent(e) {
    e.preventDefault();
    await apiFetch('/api/teacher/students', { method: 'POST', body: JSON.stringify(newStudent) });
    setNewStudent({ name: '', phone: '', village: 'Pipili' });
    setMsg('Student enrolled!');
    refresh();
  }

  async function uploadNote(e) {
    e.preventDefault();
    await apiFetch('/api/teacher/lessons', { method: 'POST', body: JSON.stringify(newNote) });
    setNewNote({ subjectId: 'math', chapter: 'Fractions', title: '', summary: '' });
    setMsg('Lesson note published for offline & online students!');
    refresh();
  }

  async function createHomework(e) {
    e.preventDefault();
    await apiFetch('/api/homework', { method: 'POST', body: JSON.stringify(newHw) });
    setNewHw({ subjectId: 'math', title: '', description: '', deadline: '2026-12-10', maxMarks: 20 });
    setMsg('Homework assigned & notification sent!');
    refresh();
  }

  async function createQuiz(e) {
    e.preventDefault();
    await apiFetch('/api/teacher/quizzes', {
      method: 'POST',
      body: JSON.stringify({
        title: newQuiz.title,
        prompt: newQuiz.prompt,
        options: [newQuiz.opt1, newQuiz.opt2],
        correctAnswer: newQuiz.opt1
      })
    });
    setNewQuiz({ title: '', prompt: '', opt1: '', opt2: '' });
    setMsg('Custom quiz published!');
    refresh();
  }

  async function gradeSubmission(homeworkId, studentId, marks = 18) {
    await apiFetch(`/api/homework/${homeworkId}/grade`, {
      method: 'POST',
      body: JSON.stringify({ studentId, marks, feedback: 'Well done! Keep practicing.' })
    });
    setMsg('Submission graded!');
    refresh();
  }

  if (!data) return <div className="p-8 text-center text-sm text-slate-500">Loading Teacher Portal...</div>;

  return (
    <div className="space-y-6">
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">{msg}</div>}

      {/* Top KPIs + QR Attendance */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">Teacher Dashboard — {data.teacher.name}</h2>
              <p className="text-xs text-slate-500">Classes: {data.teacher.classes?.map((c) => c.name).join(', ')}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold">
              {data.students.length} Students • {data.lessonsCount} Lessons
            </span>
          </div>

          {/* Student AI Risk & Performance Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2">Student</th>
                  <th>Lvl / XP</th>
                  <th>Accuracy</th>
                  <th>Weak Chapters</th>
                  <th>AI Risk</th>
                  <th>Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.students.map((s) => (
                  <tr key={s.studentId}>
                    <td className="py-2.5 font-bold text-slate-900">{s.name}</td>
                    <td>Lvl {s.level} ({s.xp})</td>
                    <td>{s.ai.overallAccuracy}%</td>
                    <td className="text-rose-700">{s.ai.weakChapters.join(', ') || 'None'}</td>
                    <td>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold ${
                          s.ai.failureRisk === 'High'
                            ? 'bg-rose-100 text-rose-800'
                            : s.ai.failureRisk === 'Medium'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {s.ai.failureRisk}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => setSelectedReportId(s.studentId)}
                        className="text-teal-700 font-bold underline"
                      >
                        View AI Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Smart QR Attendance Generator */}
        <div className="card-surface p-6 space-y-3 text-center">
          <h3 className="font-extrabold text-base text-slate-900 flex items-center justify-center gap-2">
            <QrCode className="w-5 h-5 text-teal-600" /> Smart QR Attendance
          </h3>
          <button onClick={generateQr} className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold">
            Generate Live Class QR Code
          </button>
          {qrSession ? (
            <div className="space-y-2 pt-2">
              <img src={qrSession.qrDataUrl} alt="Attendance QR" className="w-36 h-36 mx-auto rounded-xl border border-slate-200" />
              <div className="text-xs font-mono font-bold text-slate-800">Code: {qrSession.sessionCode}</div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 pt-2">Generate a session QR code so students can scan to mark attendance.</p>
          )}
          <div className="text-xs text-slate-600 pt-2 border-t border-slate-100">
            Today’s Check-ins: <strong>{data.attendance.length}</strong>
          </div>
        </div>
      </div>

      {/* Teacher Action Forms */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <form onSubmit={addClass} className="card-surface p-4 space-y-2.5">
          <h4 className="font-bold text-xs uppercase text-slate-700 flex items-center gap-1.5"><PlusCircle className="w-4 h-4" /> Create Class</h4>
          <input value={newClass} onChange={(e) => setNewClass(e.target.value)} placeholder="e.g., Class 7 Science" className="w-full p-2 rounded-lg border text-xs" required />
          <button className="w-full py-2 rounded-lg bg-slate-900 text-white text-xs font-bold">Add Class</button>
        </form>

        <form onSubmit={addStudent} className="card-surface p-4 space-y-2">
          <h4 className="font-bold text-xs uppercase text-slate-700 flex items-center gap-1.5"><Users className="w-4 h-4" /> Add Student</h4>
          <input value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} placeholder="Student Name" className="w-full p-2 rounded-lg border text-xs" required />
          <input value={newStudent.phone} onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })} placeholder="Phone Number" className="w-full p-2 rounded-lg border text-xs" required />
          <button className="w-full py-2 rounded-lg bg-teal-600 text-white text-xs font-bold">Enroll Student</button>
        </form>

        <form onSubmit={uploadNote} className="card-surface p-4 space-y-2">
          <h4 className="font-bold text-xs uppercase text-slate-700 flex items-center gap-1.5"><BookOpen className="w-4 h-4" /> Upload Note/Lesson</h4>
          <input value={newNote.title} onChange={(e) => setNewNote({ ...newNote, title: e.target.value })} placeholder="Lesson Title" className="w-full p-2 rounded-lg border text-xs" required />
          <input value={newNote.summary} onChange={(e) => setNewNote({ ...newNote, summary: e.target.value })} placeholder="Short summary..." className="w-full p-2 rounded-lg border text-xs" required />
          <button className="w-full py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold">Publish Note</button>
        </form>

        <form onSubmit={createQuiz} className="card-surface p-4 space-y-2">
          <h4 className="font-bold text-xs uppercase text-slate-700">Create Quick Quiz</h4>
          <input value={newQuiz.title} onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })} placeholder="Quiz Title" className="w-full p-2 rounded-lg border text-xs" required />
          <input value={newQuiz.prompt} onChange={(e) => setNewQuiz({ ...newQuiz, prompt: e.target.value })} placeholder="Question" className="w-full p-2 rounded-lg border text-xs" required />
          <div className="grid grid-cols-2 gap-1">
            <input value={newQuiz.opt1} onChange={(e) => setNewQuiz({ ...newQuiz, opt1: e.target.value })} placeholder="Correct Ans" className="p-2 rounded-lg border text-xs" required />
            <input value={newQuiz.opt2} onChange={(e) => setNewQuiz({ ...newQuiz, opt2: e.target.value })} placeholder="Wrong Ans" className="p-2 rounded-lg border text-xs" required />
          </div>
          <button className="w-full py-2 rounded-lg bg-amber-600 text-white text-xs font-bold">Create Quiz</button>
        </form>
      </div>

      {/* Assign & Grade Homework */}
      <div className="grid lg:grid-cols-2 gap-5">
        <form onSubmit={createHomework} className="card-surface p-5 space-y-3">
          <h4 className="font-extrabold text-sm text-slate-900">Assign Homework</h4>
          <input value={newHw.title} onChange={(e) => setNewHw({ ...newHw, title: e.target.value })} placeholder="Homework Title" className="w-full p-2.5 rounded-xl border text-xs" required />
          <textarea value={newHw.description} onChange={(e) => setNewHw({ ...newHw, description: e.target.value })} placeholder="Instructions..." rows={2} className="w-full p-2.5 rounded-xl border text-xs" />
          <button className="px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold">Post Homework</button>
        </form>

        <div className="card-surface p-5 space-y-3">
          <h4 className="font-extrabold text-sm text-slate-900">Student Homework Submissions</h4>
          {data.homework.map((hw) => (
            <div key={hw.homeworkId} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="font-bold text-slate-900">{hw.title}</div>
              {(hw.submissions || []).length === 0 && <div className="text-slate-500">No submissions yet.</div>}
              {(hw.submissions || []).map((sub) => (
                <div key={sub.studentId} className="flex items-center justify-between gap-2 bg-white p-2 rounded-lg border">
                  <div>
                    <span className="font-bold">{sub.studentName}:</span> {sub.answerText}
                  </div>
                  {sub.status === 'graded' ? (
                    <span className="text-emerald-700 font-bold shrink-0">{sub.marks}/{hw.maxMarks}</span>
                  ) : (
                    (() => {
                      const suggested = Math.max(1, Math.round((hw.maxMarks || 20) * 0.9));
                      return (
                        <button
                          onClick={() => gradeSubmission(hw.homeworkId, sub.studentId, suggested)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold shrink-0"
                        >
                          Grade {suggested}/{hw.maxMarks}
                        </button>
                      );
                    })()
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <CertificatesAndReportModule studentId={selectedReportId} />
    </div>
  );
}

export function ParentDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    apiFetch('/api/parent/overview').then(setData).catch(() => {});
  }, []);

  if (!data) return <div className="p-8 text-center text-sm text-slate-500">Loading Parent Portal...</div>;
  const { child, rank, aiAnalysis, attendanceRecords, badges } = data;

  return (
    <div className="space-y-6">
      <div className="card-surface p-6 bg-gradient-to-r from-teal-700 to-emerald-700 text-white">
        <div className="text-xs uppercase font-semibold text-teal-200">Parent Monitoring Portal</div>
        <h2 className="text-2xl font-extrabold mt-1">{child.name} — Class {child.grade} ({child.village})</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <div className="p-3 rounded-xl bg-white/15">
            <div className="text-xs text-teal-100">Attendance Records</div>
            <div className="text-xl font-extrabold">{attendanceRecords.length} Present</div>
          </div>
          <div className="p-3 rounded-xl bg-white/15">
            <div className="text-xs text-teal-100">Learning Hours</div>
            <div className="text-xl font-extrabold">{child.learningHours} hrs</div>
          </div>
          <div className="p-3 rounded-xl bg-white/15">
            <div className="text-xs text-teal-100">State Rank</div>
            <div className="text-xl font-extrabold">#{rank}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/15">
            <div className="text-xs text-teal-100">Daily Streak</div>
            <div className="text-xl font-extrabold">🔥 {child.streakDays} Days</div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="card-surface p-5 space-y-3">
          <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" /> Weak Subjects & AI Focus Alert
          </h3>
          <p className="text-xs text-slate-600">
            Weak Chapters: <strong className="text-rose-700">{aiAnalysis.weakChapters.join(', ') || 'None'}</strong>
          </p>
          <p className="text-xs text-slate-600">
            Strong Chapters: <strong className="text-emerald-700">{aiAnalysis.strongChapters.join(', ')}</strong>
          </p>
        </div>

        <div className="card-surface p-5 space-y-3">
          <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" /> Earned Achievements & Badges
          </h3>
          <div className="flex flex-wrap gap-2">
            {badges.map((b) => (
              <span key={b.badgeId} className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
                🏅 {b.name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <CertificatesAndReportModule studentId={child.studentId} />
    </div>
  );
}

export function AdminDashboard() {
  const [data, setData] = useState(null);
  const [schoolForm, setSchoolForm] = useState({ name: '', village: '', district: 'Cuttack' });
  const [notifForm, setNotifForm] = useState({ title: '', message: '', targetRole: 'all' });
  const [msg, setMsg] = useState('');

  async function refresh() {
    const res = await apiFetch('/api/admin/overview');
    setData(res);
  }

  useEffect(() => {
    refresh().catch(() => {});
  }, []);

  async function addSchool(e) {
    e.preventDefault();
    await apiFetch('/api/admin/schools', { method: 'POST', body: JSON.stringify(schoolForm) });
    setSchoolForm({ name: '', village: '', district: 'Patna' });
    setMsg('New school registered!');
    refresh();
  }

  async function broadcastNotification(e) {
    e.preventDefault();
    await apiFetch('/api/admin/notifications', { method: 'POST', body: JSON.stringify(notifForm) });
    setNotifForm({ title: '', message: '', targetRole: 'all' });
    setMsg('Statewide notification sent!');
    refresh();
  }

  if (!data) return <div className="p-8 text-center text-sm text-slate-500">Loading State Admin Console...</div>;

  return (
    <div className="space-y-6">
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">{msg}</div>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ['Schools Connected', data.analytics.totalSchools, 'bg-teal-50 text-teal-800'],
          ['Daily Active Users', data.analytics.dailyActiveUsers, 'bg-amber-50 text-amber-800'],
          ['Avg Quiz Accuracy', `${data.analytics.avgAccuracy}%`, 'bg-indigo-50 text-indigo-800'],
          ['Total State XP', data.analytics.totalXp, 'bg-emerald-50 text-emerald-800']
        ].map(([label, val, cls]) => (
          <div key={label} className={`card-surface p-4 ${cls}`}>
            <div className="text-xs font-semibold opacity-80">{label}</div>
            <div className="text-2xl font-extrabold mt-1">{val}</div>
          </div>
        ))}
      </div>

      {/* Analytics Dashboard Charts */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card-surface p-5 space-y-3">
          <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-600" /> District Analytics (Engagement & Quiz Score)
          </h3>
          {data.analytics.districtStats.map((d) => (
            <div key={d.district} className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>{d.district} District ({d.activeStudents} active)</span>
                <span>{d.avgScore}% Avg Score</span>
              </div>
              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-teal-500 to-amber-500 rounded-full" style={{ width: `${d.avgScore}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="card-surface p-5 space-y-3">
          <h3 className="font-extrabold text-base text-slate-900">Active Database Collections ({data.analytics.collectionsActive.length})</h3>
          <div className="flex flex-wrap gap-1.5">
            {data.analytics.collectionsActive.map((c) => (
              <span key={c} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-mono font-bold">
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Schools + Notifications */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card-surface p-5 space-y-3">
          <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
            <School className="w-5 h-5 text-amber-600" /> National Schools Registry
          </h3>
          <div className="space-y-2">
            {data.schools.map((s) => (
              <div key={s.schoolId} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{s.name}</div>
                  <div className="text-slate-500">{s.village}, {s.district}</div>
                </div>
                <span className="font-bold text-teal-700">{s.avgEngagement}% Engagement</span>
              </div>
            ))}
          </div>
          <form onSubmit={addSchool} className="grid sm:grid-cols-3 gap-2 pt-2">
            <input value={schoolForm.name} onChange={(e) => setSchoolForm({ ...schoolForm, name: e.target.value })} placeholder="School Name" className="p-2 rounded-lg border text-xs" required />
            <input value={schoolForm.village} onChange={(e) => setSchoolForm({ ...schoolForm, village: e.target.value })} placeholder="Village" className="p-2 rounded-lg border text-xs" required />
            <button className="p-2 rounded-lg bg-teal-600 text-white text-xs font-bold">+ Add School</button>
          </form>
        </div>

        <form onSubmit={broadcastNotification} className="card-surface p-5 space-y-3">
          <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-600" /> Broadcast Notification
          </h3>
          <input value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} placeholder="Announcement Title" className="w-full p-2.5 rounded-xl border text-xs" required />
          <textarea value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} placeholder="Message to students, teachers & parents..." rows={3} className="w-full p-2.5 rounded-xl border text-xs" required />
          <button className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Send Broadcast</button>
        </form>
      </div>
    </div>
  );
}
