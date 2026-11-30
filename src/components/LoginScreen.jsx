import { useState } from 'react';
import { Zap, Sparkles, Mail, User, ArrowRight, PlayCircle, GraduationCap, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen({ students = [] }) {
  const {
    loginWithGoogle,
    loginAsDefaultTeacher,
    loginQuickTeacher,
    loginAsStudent,
    isLoggingIn,
  } = useAuth();

  const [portalTab, setPortalTab] = useState('teacher'); // 'teacher' | 'student'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showQuickForm, setShowQuickForm] = useState(false);

  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [pin, setPin] = useState('');

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    loginQuickTeacher(name, email);
  };

  const handleStudentLogin = (e) => {
    e.preventDefault();
    const target = students.find(s => s.id === selectedStudentId) || students[0];
    if (!target) return;
    loginAsStudent(target);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-purple-600 to-indigo-800 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-pulse" />
      <div className="absolute bottom-16 right-10 w-48 h-48 bg-emerald-400/20 rounded-full blur-3xl animate-pulse" />

      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8 border border-white/40 animate-bounce-in relative z-10">
        <div className="text-center mb-5">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary-500/30">
            <Zap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            ClassPulse
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Classroom Management &amp; Academic LMS
          </p>
        </div>

        {/* Portal Switcher: Teacher vs Student */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 mb-5">
          <button
            type="button"
            onClick={() => setPortalTab('teacher')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              portalTab === 'teacher'
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <span>👩‍🏫</span> Teacher Portal
          </button>
          <button
            type="button"
            onClick={() => setPortalTab('student')}
            className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              portalTab === 'student'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <GraduationCap className="w-4 h-4" /> Student Portal
          </button>
        </div>

        {portalTab === 'teacher' ? (
          <div>
            <button
              onClick={loginAsDefaultTeacher}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-bold shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.02] active:scale-95"
            >
              <PlayCircle className="w-5 h-5" />
              <span>Continue as Ms. Sahila Mammadli</span>
            </button>

            <button
              onClick={loginWithGoogle}
              disabled={isLoggingIn}
              className="w-full mt-3 flex items-center justify-center gap-3 py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 hover:border-primary-300 text-slate-700 font-bold shadow-sm hover:shadow-md transition-all duration-200 active:scale-95 disabled:opacity-60"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>{isLoggingIn ? 'Signing in...' : 'Continue with Google'}</span>
            </button>

            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <button
                  type="button"
                  onClick={() => setShowQuickForm(!showQuickForm)}
                  className="px-3 bg-white text-slate-400 hover:text-primary-600 font-medium transition-colors"
                >
                  {showQuickForm ? 'Hide Switch Teacher' : 'Switch Teacher / Quick Login'}
                </button>
              </div>
            </div>

            {showQuickForm && (
              <form onSubmit={handleQuickSubmit} className="space-y-3 animate-slide-up">
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Teacher Name"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                  />
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email (optional)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                  />
                </div>
                <button type="submit" className="w-full btn-success flex items-center justify-center gap-2 py-2.5">
                  <span>Enter Classroom</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        ) : (
          <form onSubmit={handleStudentLogin} className="space-y-3 animate-fade-in">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Select Your Name (30-Student Roster)
              </label>
              <select
                value={selectedStudentId || students[0]?.id || ''}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.avatar} {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="4-digit PIN (optional)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <button
              type="submit"
              disabled={students.length === 0}
              className="w-full btn-success flex items-center justify-center gap-2 py-3 text-sm font-bold"
            >
              <GraduationCap className="w-5 h-5" />
              <span>Enter Student Portal</span>
            </button>
          </form>
        )}

        <p className="text-[11px] text-center text-slate-400 mt-5 flex items-center justify-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          All data is saved locally with automatic daily backups
        </p>
      </div>
    </div>
  );
}
