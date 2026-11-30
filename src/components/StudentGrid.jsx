import { useState } from 'react';
import {
  Plus,
  UserPlus,
  Trash2,
  Flame,
  CheckSquare,
  Square,
  Sparkles,
  Check,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { avatarOptions } from '../data/defaults';
import { getLevelInfo, getStudentBadges } from '../utils/badges';
import { playRewardSound, playPenaltySound } from '../utils/sounds';

export default function StudentGrid({
  students,
  onStudentClick,
  onAddStudent,
  onRemoveStudent,
  onBatchAward,
  lastNegativeId,
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState('🧑‍🎓');

  const [multiMode, setMultiMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const handleAdd = () => {
    if (newName.trim()) {
      onAddStudent(newName.trim(), newAvatar);
      setNewName('');
      setNewAvatar('🧑‍🎓');
      setShowAdd(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleWholeClassAward = () => {
    if (students.length === 0) return;
    onBatchAward(
      students.map(s => s.id),
      5,
      'Whole Class Bonus (+5)'
    );
    playRewardSound();
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.6 } });
  };

  const handleBatchAction = (pts, reason) => {
    if (selectedIds.length === 0) return;
    onBatchAward(selectedIds, pts, reason);
    if (pts > 0) {
      playRewardSound();
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.7 } });
    } else {
      playPenaltySound();
    }
    setSelectedIds([]);
    setMultiMode(false);
  };

  return (
    <div className="glass-card p-4 sm:p-5 space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-800 flex items-center gap-2">
            <span>👨‍🏫</span>
            Student Points &amp; Ranks
            <span className="text-xs text-slate-400 font-semibold">({students.length} students)</span>
          </h2>
          <p className="text-xs text-slate-500">
            Click a student to award/deduct points, or use Multi-Select for batch rewards
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleWholeClassAward}
            className="flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 px-3 py-2 rounded-xl shadow-sm transition-all active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Award Whole Class +5
          </button>

          <button
            onClick={() => {
              setMultiMode(!multiMode);
              setSelectedIds([]);
            }}
            className={`flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl transition-all ${
              multiMode
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            {multiMode ? 'Exit Multi-Select' : 'Multi-Select'}
          </button>

          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-xl transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Student
          </button>
        </div>
      </div>

      {/* Multi-Select Batch Action Bar */}
      {multiMode && (
        <div className="p-3 rounded-2xl bg-primary-50 border border-primary-200 flex flex-wrap items-center justify-between gap-2 animate-slide-up">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-primary-800">
              {selectedIds.length} selected
            </span>
            <button
              onClick={() => setSelectedIds(students.map(s => s.id))}
              className="text-[11px] font-semibold text-primary-600 hover:underline"
            >
              Select All
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="text-[11px] font-semibold text-slate-500 hover:underline"
            >
              Clear
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => handleBatchAction(5, 'Batch Award: Great Focus')}
              disabled={selectedIds.length === 0}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold disabled:opacity-40"
            >
              +5 pts
            </button>
            <button
              onClick={() => handleBatchAction(10, 'Batch Award: Teamwork')}
              disabled={selectedIds.length === 0}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-40"
            >
              +10 pts
            </button>
            <button
              onClick={() => handleBatchAction(15, 'Batch Award: Academic Excellence')}
              disabled={selectedIds.length === 0}
              className="px-3 py-1.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold disabled:opacity-40"
            >
              +15 pts
            </button>
            <button
              onClick={() => handleBatchAction(-5, 'Batch Reminder: Focus Needed')}
              disabled={selectedIds.length === 0}
              className="px-3 py-1.5 rounded-xl bg-coral-500 hover:bg-coral-600 text-white text-xs font-bold disabled:opacity-40"
            >
              -5 pts
            </button>
            <button
              onClick={() => { setMultiMode(false); setSelectedIds([]); }}
              className="p-1.5 rounded-xl bg-white text-slate-500 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Add Student Form */}
      {showAdd && (
        <div className="p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100 animate-slide-up">
          <div className="flex gap-2 mb-2 flex-wrap">
            {avatarOptions.map(av => (
              <button
                key={av}
                onClick={() => setNewAvatar(av)}
                className={`w-9 h-9 rounded-lg flex items-center justify-center text-xl transition-all ${
                  newAvatar === av ? 'bg-emerald-200 scale-110 ring-2 ring-emerald-400' : 'bg-white hover:bg-emerald-100'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Student name..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
            />
            <button onClick={handleAdd} className="btn-success text-sm flex items-center gap-1">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
        </div>
      )}

      {/* 30-Student Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {students.map((student, i) => {
          const { current: level, next, progressPct, ptsToNext } = getLevelInfo(student.points);
          const badges = getStudentBadges(student);
          const streak = student.streak || 0;
          const hasCombo = streak >= 3;
          const isShaking = lastNegativeId === student.id;
          const isSelected = selectedIds.includes(student.id);

          return (
            <div
              key={student.id}
              onClick={() => (multiMode ? toggleSelect(student.id) : onStudentClick(student))}
              className={`relative group cursor-pointer p-3 rounded-2xl bg-gradient-to-br from-white to-slate-50 border transition-all duration-200 hover:scale-[1.03] active:scale-95 animate-fade-in ${
                isSelected
                  ? 'border-primary-500 ring-2 ring-primary-300 bg-primary-50/40'
                  : isShaking
                    ? 'border-coral-400 bg-coral-50/60 animate-shake ring-2 ring-coral-300'
                    : hasCombo
                      ? 'border-amber-300 hover:border-amber-400 shadow-sm shadow-amber-100'
                      : 'border-slate-100 hover:border-primary-200 hover:shadow-md'
              }`}
              style={{ animationDelay: `${Math.min(i, 15) * 20}ms` }}
            >
              {/* Multi-select checkbox */}
              {multiMode && (
                <div className="absolute top-2 left-2 z-10">
                  {isSelected ? (
                    <div className="w-5 h-5 rounded-md bg-primary-600 text-white flex items-center justify-center">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <Square className="w-5 h-5 text-slate-300" />
                  )}
                </div>
              )}

              {/* Combo Streak Badge */}
              {!multiMode && hasCombo && (
                <div
                  title={`${streak}x Positive Streak! Next reward is 2x!`}
                  className="absolute -top-2 -left-1.5 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold shadow-sm animate-bounce-in"
                >
                  <Flame className="w-3 h-3 fill-white" />
                  <span>{streak} • 2x</span>
                </div>
              )}

              {/* Delete button */}
              {!multiMode && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveStudent(student.id);
                  }}
                  className="absolute top-1.5 right-1.5 p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-coral-100 text-coral-400 hover:text-coral-600 transition-all"
                  title="Remove student"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}

              {/* Avatar */}
              <div className="text-3xl text-center mb-1 mt-1">{student.avatar}</div>
              {/* Name */}
              <p className="text-xs font-bold text-slate-700 text-center truncate">{student.name}</p>

              {/* Points */}
              <div className="text-center mt-0.5">
                <span className="text-lg font-extrabold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                  {student.points}
                </span>
                <span className="text-[10px] text-slate-400 ml-1">pts</span>
              </div>

              {/* Level Badge */}
              <div className="mt-1 text-center">
                <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${level.color}`}>
                  {level.emoji} Lv{level.level} {level.name}
                </span>
              </div>

              {/* XP Progress Bar to Next Level */}
              <div className="mt-2">
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-400 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="text-[9px] text-slate-400 text-center mt-0.5">
                  {next ? `${ptsToNext} pts to Lv${next.level}` : 'Max Rank!'}
                </p>
              </div>

              {/* Achievement Badges */}
              {badges.length > 0 && (
                <div className="flex justify-center gap-1 mt-1.5 flex-wrap">
                  {badges.map(b => (
                    <span
                      key={b.id}
                      title={`${b.name}: ${b.description}`}
                      className="text-xs bg-amber-50 border border-amber-200 rounded-full px-1.5 py-0.5"
                    >
                      {b.emoji}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
