import { useState, useRef, useEffect } from 'react';
import { X, Award, AlertTriangle, Plus, Minus, Flame, GraduationCap, Heart } from 'lucide-react';
import confetti from 'canvas-confetti';
import { academicRewards, behaviorRewards, penaltyReasons } from '../data/defaults';
import { getLevelInfo, getStudentBadges } from '../utils/badges';
import { playRewardSound, playPenaltySound } from '../utils/sounds';

export default function StudentModal({ student, onClose, onUpdatePoints }) {
  const [activeTab, setActiveTab] = useState('reward');
  const [customReason, setCustomReason] = useState('');
  const [customPoints, setCustomPoints] = useState(5);
  const [teacherNote, setTeacherNote] = useState('');
  const [shaking, setShaking] = useState(false);
  const shakeTimerRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(shakeTimerRef.current);
    };
  }, [onClose]);

  const streak = student.streak || 0;
  const hasCombo = streak >= 3;
  const { current: level, next, progressPct, ptsToNext } = getLevelInfo(student.points);
  const badges = getStudentBadges(student);

  const handleReward = (reason, points) => {
    const finalPoints = hasCombo ? points * 2 : points;
    const finalReason = hasCombo ? `${reason} (🔥 2x Streak!)` : reason;
    onUpdatePoints(student.id, finalPoints, finalReason, teacherNote);
    setTeacherNote('');
    playRewardSound();
    confetti({
      particleCount: hasCombo ? 120 : 80,
      spread: hasCombo ? 85 : 60,
      origin: { y: 0.7 },
      colors: ['#6366f1', '#10b981', '#fbbf24', '#8b5cf6'],
    });
  };

  const handlePenalty = (reason, points) => {
    onUpdatePoints(student.id, points, reason, teacherNote);
    setTeacherNote('');
    playPenaltySound();
    setShaking(true);
    clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = setTimeout(() => setShaking(false), 500);
  };

  const handleCustom = (isPositive) => {
    if (!customReason.trim()) return;
    const pts = isPositive ? Math.abs(customPoints) : -Math.abs(customPoints);
    if (isPositive) {
      handleReward(customReason.trim(), pts);
    } else {
      handlePenalty(customReason.trim(), pts);
    }
    setCustomReason('');
    setCustomPoints(5);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Manage points for ${student.name}`}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92vh] overflow-y-auto animate-slide-up ${shaking ? 'animate-shake ring-4 ring-coral-400' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-lg rounded-t-3xl p-4 pb-3 border-b border-slate-100 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{student.avatar}</span>
              <div>
                <h2 className="text-lg font-extrabold text-slate-800">{student.name}</h2>
                <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                  <span className="text-sm text-primary-600 font-bold">{student.points} pts</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${level.color}`}>
                    {level.emoji} Lv{level.level} {level.name}
                  </span>
                  {streak > 0 && (
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      hasCombo ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <Flame className="w-3 h-3 text-amber-500" />
                      {streak} streak {hasCombo && '• 2x!'}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* XP Progress Bar */}
          <div className="mt-3">
            <div className="flex justify-between text-[10px] font-semibold text-slate-400 mb-1">
              <span>Level {level.level} XP</span>
              <span>{next ? `${ptsToNext} pts to Level ${next.level} ${next.name}` : 'Max Rank Achieved!'}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-purple-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Unlocked Badges */}
          {badges.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {badges.map(b => (
                <span
                  key={b.id}
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200"
                >
                  <span>{b.emoji}</span>
                  <span>{b.name}</span>
                </span>
              ))}
            </div>
          )}

          {hasCombo && (
            <div className="mt-2.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-xs font-semibold text-amber-800 flex items-center gap-1.5">
              <span>🔥</span>
              <span>Combo Streak Active! All positive rewards give 2x points!</span>
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => setActiveTab('reward')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'reward'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              <Award className="w-4 h-4" />
              Reward (+ Points)
            </button>
            <button
              onClick={() => setActiveTab('penalty')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'penalty'
                  ? 'bg-coral-100 text-coral-700'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              Rule Violations (- Points)
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Optional Teacher Note */}
          <div>
            <input
              type="text"
              value={teacherNote}
              onChange={(e) => setTeacherNote(e.target.value)}
              placeholder="Optional teacher note (e.g., Great teamwork in math lab)..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary-300"
            />
          </div>

          {activeTab === 'reward' ? (
            <div className="space-y-4">
              {/* Academic Category */}
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-primary-600 flex items-center gap-1.5 mb-2">
                  <GraduationCap className="w-4 h-4" /> Academic (+15 / +20)
                </p>
                <div className="space-y-2">
                  {academicRewards.map(r => (
                    <button
                      key={r.label}
                      onClick={() => handleReward(r.label, r.points)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-800 transition-all hover:scale-[1.01] active:scale-95"
                    >
                      <span className="text-2xl">{r.icon}</span>
                      <span className="flex-1 text-sm font-semibold text-left">{r.label}</span>
                      <span className="text-sm font-extrabold text-primary-700">
                        +{hasCombo ? r.points * 2 : r.points}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Behavior & Kindness Category */}
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-600 flex items-center gap-1.5 mb-2">
                  <Heart className="w-4 h-4" /> Behavior &amp; Kindness (+5 / +10)
                </p>
                <div className="space-y-2">
                  {behaviorRewards.map(r => (
                    <button
                      key={r.label}
                      onClick={() => handleReward(r.label, r.points)}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition-all hover:scale-[1.01] active:scale-95"
                    >
                      <span className="text-2xl">{r.icon}</span>
                      <span className="flex-1 text-sm font-semibold text-left">{r.label}</span>
                      <span className="text-sm font-extrabold text-emerald-700">
                        +{hasCombo ? r.points * 2 : r.points}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {penaltyReasons.map(r => (
                <button
                  key={r.label}
                  onClick={() => handlePenalty(r.label, r.points)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl bg-coral-50 hover:bg-coral-100 text-coral-800 transition-all hover:scale-[1.01] active:scale-95"
                >
                  <span className="text-2xl">{r.icon}</span>
                  <span className="flex-1 text-sm font-semibold text-left">{r.label}</span>
                  <span className="text-sm font-extrabold text-coral-600">{r.points}</span>
                </button>
              ))}
            </div>
          )}

          {/* Custom Points */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <p className="text-xs font-bold text-slate-600 mb-2">Custom +/- Point Reason</p>
            <input
              type="text"
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="Enter custom reason..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 mb-2"
            />
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="100"
                value={customPoints}
                onChange={(e) => setCustomPoints(Number(e.target.value))}
                className="w-20 px-3 py-2 rounded-xl border border-slate-200 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
              <span className="text-xs text-slate-400">pts</span>
              <div className="flex-1 flex gap-2 justify-end">
                <button
                  onClick={() => handleCustom(true)}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" /> Give
                </button>
                <button
                  onClick={() => handleCustom(false)}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-coral-500 hover:bg-coral-600 text-white text-sm font-semibold active:scale-95"
                >
                  <Minus className="w-3.5 h-3.5" /> Deduct
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
