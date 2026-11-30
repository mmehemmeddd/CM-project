import { useState } from 'react';
import { Plus, UserPlus, Trash2, Flame } from 'lucide-react';
import { levelBadges, avatarOptions } from '../data/defaults';

function getLevel(points) {
  return levelBadges.find(l => points >= l.min && points <= l.max) || levelBadges[0];
}

export default function StudentGrid({ students, onStudentClick, onAddStudent, onRemoveStudent, lastNegativeId }) {
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState('🧑‍🎓');

  const handleAdd = () => {
    if (newName.trim()) {
      onAddStudent(newName.trim(), newAvatar);
      setNewName('');
      setNewAvatar('🧑‍🎓');
      setShowAdd(false);
    }
  };

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
          <span className="text-lg">👨‍🏫</span>
          Student Points
          <span className="text-xs text-slate-400 font-normal">({students.length} students)</span>
        </h3>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg transition-all"
        >
          <UserPlus className="w-3 h-3" />
          Add Student
        </button>
      </div>

      {/* Add Student Form */}
      {showAdd && (
        <div className="mb-4 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 animate-slide-up">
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
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-300"
            />
            <button onClick={handleAdd} className="btn-success text-sm">
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Students Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {students.map((student, i) => {
          const level = getLevel(student.points);
          const streak = student.streak || 0;
          const hasCombo = streak >= 3;
          const isShaking = lastNegativeId === student.id;

          return (
            <div
              key={student.id}
              onClick={() => onStudentClick(student)}
              className={`relative group cursor-pointer p-3 rounded-xl bg-gradient-to-br from-white to-slate-50 border transition-all duration-200 hover:scale-[1.03] active:scale-95 animate-fade-in ${
                isShaking
                  ? 'border-coral-400 bg-coral-50/60 animate-shake ring-2 ring-coral-300'
                  : hasCombo
                    ? 'border-amber-300 hover:border-amber-400 shadow-sm shadow-amber-100'
                    : 'border-slate-100 hover:border-primary-200 hover:shadow-md'
              }`}
              style={{ animationDelay: `${i * 30}ms` }}
            >
              {/* Combo Streak Badge */}
              {hasCombo && (
                <div
                  title={`${streak}x Positive Streak! Next reward is 2x!`}
                  className="absolute -top-2 -left-1.5 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold shadow-sm animate-bounce-in"
                >
                  <Flame className="w-3 h-3 fill-white" />
                  <span>{streak} • 2x</span>
                </div>
              )}

              {/* Delete button */}
              <button
                onClick={(e) => { e.stopPropagation(); onRemoveStudent(student.id); }}
                className="absolute top-1 right-1 p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-coral-100 text-coral-400 hover:text-coral-600 transition-all"
              >
                <Trash2 className="w-3 h-3" />
              </button>

              {/* Avatar */}
              <div className="text-3xl text-center mb-1 mt-1">{student.avatar}</div>
              {/* Name */}
              <p className="text-xs font-semibold text-slate-700 text-center truncate">{student.name}</p>
              {/* Points */}
              <div className="text-center mt-1">
                <span className="text-lg font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                  {student.points}
                </span>
                <span className="text-[10px] text-slate-400 ml-1">pts</span>
              </div>
              {/* Level Badge */}
              <div className="mt-1 text-center">
                <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${level.color}`}>
                  {level.emoji} Lv{level.level} {level.name}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
