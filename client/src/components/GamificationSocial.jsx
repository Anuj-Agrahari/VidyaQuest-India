import React, { useState, useEffect } from 'react';
import { Trophy, ShoppingBag, Heart, Award, FileDown, ShieldCheck, Check } from 'lucide-react';
import { apiFetch } from '../utils/api';

export function LeaderboardModule({ studentId }) {
  const [scope, setScope] = useState('state');
  const [period, setPeriod] = useState('overall');
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    let active = true;
    apiFetch(`/api/leaderboard?scope=${scope}&period=${period}`)
      .then((d) => {
        if (active) setEntries(d.entries || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [scope, period]);

  return (
    <div className="card-surface p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" /> National Gamified Leaderboard
          </h3>
          <p className="text-xs text-slate-500">Compare rankings across Village, School, District & State</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {['village', 'school', 'district', 'state'].map((sc) => (
            <button
              key={sc}
              onClick={() => setScope(sc)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize ${
                scope === sc ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {sc}
            </button>
          ))}
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
          >
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="overall">Overall</option>
          </select>
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {entries.map((e) => {
          const isMe = e.studentId === studentId;
          return (
            <div
              key={e.studentId}
              className={`py-3 px-4 flex items-center justify-between rounded-xl ${isMe ? 'bg-amber-50 border border-amber-200' : ''}`}
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center">
                  #{e.rank}
                </span>
                <span className="text-2xl">{e.avatar || '🧭'}</span>
                <div>
                  <div className="font-bold text-sm text-slate-900">
                    {e.name} {isMe && <span className="text-xs text-amber-700">(You)</span>}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {e.village} • {e.district} • Level {e.level}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-extrabold text-sm text-teal-700">{e.displayXp} XP</div>
                <div className="text-[11px] text-slate-400 uppercase">{period}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function RewardStoreModule({ student, onStudentUpdate }) {
  const [rewards, setRewards] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiFetch('/api/rewards').then((d) => setRewards(d.rewards || [])).catch(() => {});
  }, []);

  async function buyReward(rewardId) {
    setMsg('');
    try {
      const res = await apiFetch('/api/rewards/buy', { method: 'POST', body: JSON.stringify({ rewardId }) });
      onStudentUpdate(res.student);
      setMsg(`Unlocked & equipped "${res.reward.name}"!`);
    } catch (err) {
      setMsg(err.message);
    }
  }

  async function equipReward(rewardId) {
    const res = await apiFetch('/api/rewards/equip', { method: 'POST', body: JSON.stringify({ rewardId }) });
    onStudentUpdate(res.student);
    setMsg('Equipped item updated!');
  }

  return (
    <div className="space-y-4">
      <div className="card-surface p-5 flex items-center justify-between bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
        <div>
          <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-600" /> Gamified Reward Store
          </h3>
          <p className="text-xs text-slate-600">Spend Coins to unlock Avatars, Themes, Study Characters & Certificate Frames</p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-amber-500 text-white font-extrabold text-sm">
          🪙 {student?.coins || 0} Coins
        </div>
      </div>

      {msg && <div className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs font-bold text-teal-800">{msg}</div>}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rewards.map((r) => {
          const unlocked = (student?.unlockedRewards || []).includes(r.rewardId);
          const equipped =
            student?.equippedAvatar === r.rewardId ||
            student?.equippedTheme === r.rewardId ||
            student?.equippedCharacter === r.rewardId;
          return (
            <div key={r.rewardId} className="card-surface p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="text-3xl">{r.previewIcon}</span>
                <div>
                  <span className="text-[10px] uppercase font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                    {r.category}
                  </span>
                  <h4 className="font-bold text-sm text-slate-900 mt-1">{r.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{r.description}</p>
                </div>
              </div>
              {equipped ? (
                <div className="py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold text-center flex items-center justify-center gap-1">
                  <Check className="w-4 h-4" /> Equipped
                </div>
              ) : unlocked ? (
                <button
                  onClick={() => equipReward(r.rewardId)}
                  className="py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  Equip
                </button>
              ) : (
                <button
                  onClick={() => buyReward(r.rewardId)}
                  className="py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                >
                  Unlock for 🪙 {r.costCoins}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CommunityModule() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    apiFetch('/api/community').then((d) => setPosts(d.posts || [])).catch(() => {});
  }, []);

  async function sharePost(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await apiFetch('/api/community', {
      method: 'POST',
      body: JSON.stringify({ title, description })
    });
    setPosts((p) => [res.post, ...p]);
    setTitle('');
    setDescription('');
  }

  async function cheer(id) {
    const res = await apiFetch(`/api/community/${id}/cheer`, { method: 'POST' });
    setPosts((prev) => prev.map((p) => (p.achievementId === id ? res.post : p)));
  }

  return (
    <div className="grid lg:grid-cols-3 gap-5">
      <form onSubmit={sharePost} className="card-surface p-5 space-y-3 h-fit">
        <h3 className="font-extrabold text-base text-slate-900">Share Achievement with Class</h3>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Scored 100% in Fractions!"
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Share a tip or challenge your friends..."
          rows={3}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
        />
        <button className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold">
          Post to Student Community
        </button>
      </form>

      <div className="lg:col-span-2 space-y-3">
        {posts.map((p) => (
          <div key={p.achievementId} className="card-surface p-5 flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-teal-700">
                {p.studentName} • {p.village}
              </div>
              <h4 className="font-extrabold text-base text-slate-900 mt-1">{p.title}</h4>
              <p className="text-xs text-slate-600 mt-1">{p.description}</p>
            </div>
            <button
              onClick={() => cheer(p.achievementId)}
              className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1.5 shrink-0"
            >
              <Heart className="w-4 h-4" /> {p.cheers}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CertificatesAndReportModule({ studentId }) {
  const [certs, setCerts] = useState([]);
  const [report, setReport] = useState(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyResult, setVerifyResult] = useState(null);

  async function loadAll() {
    const [cRes, rRes] = await Promise.all([
      apiFetch(`/api/certificates?studentId=${studentId}`),
      apiFetch(`/api/ai/report-card/${studentId}`)
    ]);
    setCerts(cRes.certificates || []);
    setReport(rRes);
  }

  useEffect(() => {
    if (studentId) loadAll().catch(() => {});
  }, [studentId]);

  async function generateCertificate() {
    const res = await apiFetch('/api/certificates/generate', {
      method: 'POST',
      body: JSON.stringify({ studentId, courseTitle: 'Class 6 Smart Mathematics & Science Mastery' })
    });
    setCerts((prev) => [res.certificate, ...prev]);
  }

  async function downloadPdf(certId) {
    const blob = await apiFetch(`/api/certificates/${certId}/pdf`);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${certId}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleVerify() {
    try {
      const res = await apiFetch(`/api/certificates/verify/${verifyCode.trim()}`);
      setVerifyResult(res);
    } catch {
      setVerifyResult({ valid: false });
    }
  }

  return (
    <div className="space-y-6">
      {/* AI Report Card */}
      {report && (
        <div className="card-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase text-indigo-700">AI Holistic Report Card</span>
              <h3 className="text-xl font-extrabold text-slate-900">{report.student?.name} — {report.school?.name}</h3>
            </div>
            <div className="flex gap-2 text-xs font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800">
                Engagement: {report.analysis.engagementScore}/100
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800">
                Risk: {report.analysis.failureRisk}
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-sky-50 text-sky-800">
                Speed: {report.analysis.learningSpeed}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="font-bold text-xs uppercase text-slate-700">Subject Mastery Graph</div>
              {report.subjectScores.map((s) => (
                <div key={s.subjectId} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{s.name}</span>
                    <span>{s.score}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full bg-teal-600 rounded-full" style={{ width: `${s.score}%` }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-2 text-xs">
              <div className="font-bold text-indigo-900">Strengths: {report.analysis.strongChapters.join(', ') || 'Building momentum'}</div>
              <div className="font-bold text-rose-700">Focus Needed: {report.analysis.weakChapters.join(', ') || 'None'}</div>
              <div className="font-bold text-slate-800 pt-1">AI Improvement Suggestions:</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700">
                {report.analysis.improvementSuggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Generator & QR Verification */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" /> Official PDF Certificates & QR Verification
            </h3>
            <p className="text-xs text-slate-500">Signed by Smart India Education with scannable QR code</p>
          </div>
          <button
            onClick={generateCertificate}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
          >
            + Issue New Certificate
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {certs.map((c) => (
            <div key={c.certificateId} className="p-4 rounded-2xl border-2 border-amber-200 bg-amber-50/40 flex flex-col justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-amber-800 font-bold">QR Verify ID: {c.verificationCode}</div>
                <div className="font-extrabold text-base text-slate-900 mt-1">{c.courseTitle}</div>
                <div className="text-xs text-slate-600 mt-0.5">Score: {c.scorePercent}% • Issued: {c.issuedDate}</div>
              </div>
              <button
                onClick={() => downloadPdf(c.certificateId)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2"
              >
                <FileDown className="w-4 h-4" /> Download Official PDF with QR
              </button>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <input
            value={verifyCode}
            onChange={(e) => setVerifyCode(e.target.value)}
            placeholder="Verify QR code (e.g. INDIA-VQ-88421)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs w-64"
          />
          <button onClick={handleVerify} className="px-3.5 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold">
            Verify
          </button>
          {verifyResult && (
            <span className={`text-xs font-bold ${verifyResult.valid ? 'text-emerald-700' : 'text-rose-600'}`}>
              {verifyResult.valid
                ? `Valid Certificate for ${verifyResult.certificate.studentName} (${verifyResult.certificate.scorePercent}%)`
                : 'Certificate code not found'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
