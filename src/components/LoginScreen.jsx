import { useState } from 'react';
import { Zap, Sparkles, Mail, User, ArrowRight, PlayCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { loginWithGoogle, loginQuickTeacher, loginDemoClass, isLoggingIn } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [showQuickForm, setShowQuickForm] = useState(false);

  const handleQuickSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    loginQuickTeacher(name, email);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 via-purple-600 to-indigo-800 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative floating shapes */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-pulse" />
      <div className="absolute bottom-16 right-10 w-48 h-48 bg-emerald-400/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-amber-300/15 rounded-full blur-2xl" />

      <div className="w-full max-w-md bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8 border border-white/40 animate-bounce-in relative z-10">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-primary-500/30">
            <Zap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            ClassPulse
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gamified Classroom Management &amp; Rewards
          </p>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-1.5 mb-6">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            🔥 2x Point Streaks
          </span>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-coral-50 text-coral-700 border border-coral-200">
            🐉 Boss Battles
          </span>
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            🎁 Mystery Box
          </span>
        </div>

        {/* Continue with Google */}
        <button
          onClick={loginWithGoogle}
          disabled={isLoggingIn}
          className="w-full flex items-center justify-center gap-3 py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 hover:border-primary-300 text-slate-700 font-bold shadow-sm hover:shadow-md transition-all duration-200 active:scale-95 disabled:opacity-60"
        >
          {/* Google G SVG */}
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>{isLoggingIn ? 'Signing in...' : 'Continue with Google'}</span>
        </button>

        {/* 1-Click Demo Class */}
        <button
          onClick={loginDemoClass}
          className="w-full mt-3 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.02] active:scale-95"
        >
          <PlayCircle className="w-5 h-5" />
          <span>1-Click Demo Class</span>
        </button>

        {/* Divider */}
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
              {showQuickForm ? 'Hide Quick Teacher Login' : 'Or use Quick Teacher Login'}
            </button>
          </div>
        </div>

        {/* Quick Teacher Login Form */}
        {showQuickForm && (
          <form onSubmit={handleQuickSubmit} className="space-y-3 animate-slide-up">
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Teacher Name (e.g., Mr. Alex)"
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
            <button
              type="submit"
              className="w-full btn-primary flex items-center justify-center gap-2 py-2.5"
            >
              <span>Enter Classroom</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <p className="text-[11px] text-center text-slate-400 mt-5 flex items-center justify-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          All data is saved locally on your device
        </p>
      </div>
    </div>
  );
}
