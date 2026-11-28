import React, { useState } from 'react';
import { ShieldCheck, Phone, Sparkles, GraduationCap, Users, UserCog, BookOpen, Lock, User, MapPin, Globe, WifiOff, Bot, Gamepad2 } from 'lucide-react';
import { apiFetch, setAuthSession } from '../utils/api';
import { LANGUAGES, t } from '../utils/i18n';

const ROLES = [
  { id: 'student', label: 'Student', icon: GraduationCap, hint: 'Phone or Student ID' },
  { id: 'teacher', label: 'Teacher', icon: BookOpen, hint: 'Phone or Teacher ID' },
  { id: 'parent', label: 'Parent', icon: Users, hint: 'Registered Phone' },
  { id: 'admin', label: 'Admin', icon: UserCog, hint: 'Registered Phone' }
];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Gujarat',
  'Haryana', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra',
  'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal'
];

export default function AuthScreen({ onLogin, lang, setLang }) {
  const [authMode, setAuthMode] = useState('signup'); // 'signup' | 'password' | 'otp'
  const [role, setRole] = useState('student');

  // Login states
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState('');

  // Registration states
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regVillage, setRegVillage] = useState('');
  const [regDistrict, setRegDistrict] = useState('');
  const [regState, setRegState] = useState('Bihar');
  const [regGrade, setRegGrade] = useState('6');
  const [regChildCode, setRegChildCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleRegister(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: regName,
          phone: regPhone,
          role,
          password: regPassword,
          village: regVillage.trim() || 'Rampur',
          district: regDistrict.trim() || 'Patna',
          state: regState,
          aadhaar,
          grade: Number(regGrade) || 6,
          linkedStudentCode: regChildCode
        })
      });
      setAuthSession(res.token, res.user);
      onLogin(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/login-password', {
        method: 'POST',
        body: JSON.stringify({ identifier, password, role })
      });
      setAuthSession(res.token, res.user);
      onLogin(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestOtp(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/request-otp', {
        method: 'POST',
        body: JSON.stringify({ identifier, role, aadhaar })
      });
      setOtpSent(true);
      setDemoOtpHint(res.demoOtp || '123456');
      setOtp(res.demoOtp || '123456');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ identifier, role, otp })
      });
      setAuthSession(res.token, res.user);
      onLogin(res.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-teal-50 flex flex-col justify-center p-4 sm:p-8">
      <div className="max-w-5xl w-full mx-auto grid md:grid-cols-2 gap-6 items-stretch">
        {/* Left Hero */}
        <div className="rounded-3xl bg-gradient-to-br from-teal-700 via-emerald-700 to-amber-600 text-white p-7 sm:p-9 flex flex-col justify-between shadow-xl">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold tracking-wide mb-4">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              SMART INDIA • RURAL DIGITAL EDUCATION
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              {t(lang, 'brand')}
            </h1>
            <p className="mt-3 text-teal-50/90 text-sm sm:text-base leading-relaxed">
              Gamified, Offline-First & AI-Personalized Learning Platform built for students across rural India — supporting English, Hindi, Odia, Bengali, Telugu, Marathi & Tamil, interactive mini-games, voice learning, QR attendance, and 2G/3G emergency mode.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/15 border border-white/20">
              <Globe className="w-5 h-5 text-amber-300 mb-1.5" />
              <div className="font-bold text-sm">7 Indian Languages</div>
              <div className="text-[11px] text-teal-100">UI + AI Tutor + Voice Support</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/15 border border-white/20">
              <WifiOff className="w-5 h-5 text-amber-300 mb-1.5" />
              <div className="font-bold text-sm">Offline & 2G/3G Mode</div>
              <div className="text-[11px] text-teal-100">Study offline & auto-sync later</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/15 border border-white/20">
              <Bot className="w-5 h-5 text-amber-300 mb-1.5" />
              <div className="font-bold text-sm">AI Personalized Path</div>
              <div className="text-[11px] text-teal-100">Adaptive quizzes & doubt solver</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/15 border border-white/20">
              <Gamepad2 className="w-5 h-5 text-amber-300 mb-1.5" />
              <div className="font-bold text-sm">Games, Stories & QR</div>
              <div className="text-[11px] text-teal-100">XP, Coins, Badges & Certificates</div>
            </div>
          </div>
        </div>

        {/* Right Personal Account Auth Form */}
        <div className="card-surface p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {authMode === 'signup' ? t(lang, 'createAccount') : authMode === 'password' ? t(lang, 'accountLogin') : t(lang, 'otpLogin')}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">JWT Secured • Student, Teacher, Parent & Admin Accounts</p>
              </div>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-slate-50"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native}
                  </option>
                ))}
              </select>
            </div>

            {/* Auth Mode Switcher */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 mb-4">
              {[
                ['signup', t(lang, 'signUp')],
                ['password', t(lang, 'passwordLogin')],
                ['otp', t(lang, 'otpLogin')]
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setAuthMode(id);
                    setError('');
                    setOtpSent(false);
                  }}
                  className={`py-2 rounded-lg text-xs font-bold transition ${
                    authMode === id ? 'bg-white text-teal-800 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Role Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const active = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRole(r.id);
                      setOtpSent(false);
                      setError('');
                    }}
                    className={`p-2.5 rounded-xl border text-center transition ${
                      active
                        ? 'border-teal-600 bg-teal-50 text-teal-800 font-semibold'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4 mx-auto mb-1" />
                    <div className="text-[11px]">{r.label}</div>
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {error}
              </div>
            )}

            {authMode === 'signup' && (
              <form onSubmit={handleRegister} className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="10-digit mobile"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min 4 characters"
                        minLength={4}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">State (India)</label>
                    <select
                      value={regState}
                      onChange={(e) => setRegState(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Village / Town</label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        value={regVillage}
                        onChange={(e) => setRegVillage(e.target.value)}
                        placeholder="e.g., Rampur"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
                    <input
                      value={regDistrict}
                      onChange={(e) => setRegDistrict(e.target.value)}
                      placeholder="e.g., Patna"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                {role === 'student' && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Class / Grade</label>
                      <select
                        value={regGrade}
                        onChange={(e) => setRegGrade(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((g) => (
                          <option key={g} value={g}>Class {g}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Aadhaar (Optional)</label>
                      <input
                        value={aadhaar}
                        onChange={(e) => setAadhaar(e.target.value)}
                        placeholder="Last 4 digits (optional)"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                )}

                {role === 'parent' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Child’s Student ID or Phone (Optional)
                    </label>
                    <input
                      value={regChildCode}
                      onChange={(e) => setRegChildCode(e.target.value)}
                      placeholder="e.g., STU-IN-101 or child's phone (optional)"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition shadow-sm"
                >
                  {loading ? 'Creating Account...' : `Create ${ROLES.find((r) => r.id === role)?.label} Account & Sign In`}
                </button>
              </form>
            )}

            {authMode === 'password' && (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number or {role === 'student' ? 'Student ID' : role === 'teacher' ? 'Teacher ID' : 'Registered Phone'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="Enter your phone or ID"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition shadow-sm"
                >
                  {loading ? 'Signing In...' : `Sign In as ${ROLES.find((r) => r.id === role)?.label}`}
                </button>
              </form>
            )}

            {authMode === 'otp' && (
              <form onSubmit={otpSent ? handleVerifyOtp : handleRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number or {role === 'student' ? 'Student ID' : role === 'teacher' ? 'Teacher ID' : 'Registered Phone'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={ROLES.find((r) => r.id === role)?.hint || 'Phone or ID'}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                      required
                    />
                  </div>
                </div>

                {role === 'student' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Aadhaar Number (Optional for Scholarship Sync)
                    </label>
                    <input
                      value={aadhaar}
                      onChange={(e) => setAadhaar(e.target.value)}
                      placeholder="XXXX-XXXX-4829 (Optional)"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                )}

                {otpSent && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                    <div className="text-xs text-emerald-800 font-medium flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      OTP generated: <strong className="font-mono">{demoOtpHint}</strong>
                    </div>
                    <input
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="w-full px-3 py-2 rounded-lg border border-emerald-300 bg-white text-sm font-mono"
                      required
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition shadow-sm"
                >
                  {loading ? 'Processing...' : otpSent ? 'Verify OTP & Sign In' : 'Send OTP'}
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Works offline with local cache & sync</span>
            <span className="font-semibold text-teal-700">Smart India Education</span>
          </div>
        </div>
      </div>
    </div>
  );
}
