import React, { useState, useEffect } from 'react';
import { ClipboardList, QrCode, Camera, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../utils/api';

export function StudentHomeworkModule({ studentId, onRefresh }) {
  const [homework, setHomework] = useState([]);
  const [answers, setAnswers] = useState({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiFetch('/api/homework').then((d) => setHomework(d.homework || [])).catch(() => {});
  }, []);

  async function submitHw(homeworkId) {
    const answerText = answers[homeworkId];
    if (!answerText?.trim()) return;
    const res = await apiFetch(`/api/homework/${homeworkId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answerText })
    });
    setHomework((prev) => prev.map((h) => (h.homeworkId === homeworkId ? res.homework : h)));
    setMsg('Homework submitted! +15 XP & +15 Coins');
    onRefresh?.();
  }

  return (
    <div className="space-y-4">
      {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">{msg}</div>}
      <div className="grid md:grid-cols-2 gap-4">
        {homework.map((hw) => {
          const mySub = hw.submissions?.find((s) => s.studentId === studentId);
          return (
            <div key={hw.homeworkId} className="card-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                  {hw.subjectId} • Max {hw.maxMarks} Marks
                </span>
                <span className="text-xs text-slate-500">Due: {hw.deadline}</span>
              </div>
              <h4 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-teal-600" /> {hw.title}
              </h4>
              <p className="text-xs text-slate-600">{hw.description}</p>

              {mySub ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                  <div className="font-bold text-emerald-800">
                    Status: {mySub.status.toUpperCase()} {mySub.marks != null ? `(${mySub.marks}/${hw.maxMarks})` : ''}
                  </div>
                  <div className="text-slate-700">Your Answer: {mySub.answerText}</div>
                  {mySub.feedback && <div className="text-teal-800 font-semibold">Teacher Feedback: {mySub.feedback}</div>}
                </div>
              ) : (
                <div className="space-y-2">
                  <textarea
                    value={answers[hw.homeworkId] || ''}
                    onChange={(e) => setAnswers((p) => ({ ...p, [hw.homeworkId]: e.target.value }))}
                    placeholder="Write or paste your homework answer..."
                    rows={3}
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                  />
                  <button
                    onClick={() => submitHw(hw.homeworkId)}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
                  >
                    Upload Homework Answer (+15 XP)
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SmartAttendanceModule({ studentId, onRefresh }) {
  const [sessionCode, setSessionCode] = useState('PIPILI-6A-TODAY');
  const [records, setRecords] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiFetch('/api/attendance').then((d) => setRecords(d.records || [])).catch(() => {});
  }, []);

  async function checkIn(method) {
    const res = await apiFetch('/api/attendance/checkin', {
      method: 'POST',
      body: JSON.stringify({ sessionCode, method })
    });
    if (res.alreadyMarked) {
      setMsg(`Attendance already marked today for session ${sessionCode}!`);
    } else {
      setRecords((p) => [res.record, ...p]);
      setMsg(`Attendance marked via ${method.toUpperCase()}! +10 XP & +10 Coins`);
      onRefresh?.();
    }
  }

  const myRecords = records.filter((r) => r.studentId === studentId);

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <div className="card-surface p-6 space-y-4">
        <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
          <QrCode className="w-5 h-5 text-teal-600" /> Smart Class Attendance
        </h3>
        <p className="text-xs text-slate-600">
          Scan or enter your Teacher’s live QR Class Code, or use optional Face Verification Check-In.
        </p>
        <input
          value={sessionCode}
          onChange={(e) => setSessionCode(e.target.value)}
          placeholder="Enter Teacher QR Session Code"
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
        />
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => checkIn('qr')}
            className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <QrCode className="w-4 h-4" /> Scan / Submit QR Code
          </button>
          <button
            onClick={() => checkIn('face_sim')}
            className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <Camera className="w-4 h-4" /> Face Check-In (Optional)
          </button>
        </div>
        {msg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">{msg}</div>}
      </div>

      <div className="card-surface p-6 space-y-3">
        <h4 className="font-bold text-sm text-slate-900">Your Attendance Log ({myRecords.length} Days)</h4>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {myRecords.map((r) => (
            <div key={r.attendanceId} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-slate-800">{r.date} • Session {r.sessionCode}</div>
                <div className="text-slate-500 uppercase">Method: {r.method}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {r.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
