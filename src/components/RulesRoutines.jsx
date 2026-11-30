import { useState } from 'react';
import { Plus, Trash2, BookOpen, CheckCircle2, Circle, RotateCcw, Sparkles } from 'lucide-react';

export default function RulesRoutines({ rules, routines, onAddRule, onRemoveRule, onToggleRoutine, onResetRoutines }) {
  const [showAddRule, setShowAddRule] = useState(false);
  const [newRuleText, setNewRuleText] = useState('');
  const [newRuleIcon, setNewRuleIcon] = useState('📌');

  const ruleIcons = ['📌', '✋', '💙', '🧹', '🎯', '📚', '🤝', '🔇', '⏰', '✨'];

  const doneCount = routines.filter(r => r.done).length;
  const routineProgress = routines.length > 0 ? (doneCount / routines.length) * 100 : 0;

  const handleAddRule = () => {
    if (newRuleText.trim()) {
      onAddRule(newRuleText.trim(), newRuleIcon);
      setNewRuleText('');
      setNewRuleIcon('📌');
      setShowAddRule(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Class Rules */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-primary-500" />
            <h3 className="text-sm font-bold text-slate-700">Class Rules</h3>
          </div>
          <button
            onClick={() => setShowAddRule(!showAddRule)}
            className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-all"
          >
            <Plus className="w-3 h-3" />
            Add Rule
          </button>
        </div>

        {/* Add Rule Form */}
        {showAddRule && (
          <div className="mb-3 p-3 bg-primary-50/50 rounded-xl border border-primary-100 animate-slide-up">
            <div className="flex gap-2 mb-2 flex-wrap">
              {ruleIcons.map(icon => (
                <button
                  key={icon}
                  onClick={() => setNewRuleIcon(icon)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg transition-all ${
                    newRuleIcon === icon ? 'bg-primary-200 scale-110' : 'bg-white hover:bg-primary-100'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newRuleText}
                onChange={(e) => setNewRuleText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddRule()}
                placeholder="Enter a new class rule..."
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
              />
              <button onClick={handleAddRule} className="btn-primary text-sm">Add</button>
            </div>
          </div>
        )}

        {/* Rules Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {rules.map((rule, i) => (
            <div
              key={rule.id}
              className={`flex items-center gap-3 p-3 rounded-xl ${rule.color} transition-all duration-200 hover:scale-[1.02] animate-fade-in`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span className="text-2xl">{rule.icon}</span>
              <span className="flex-1 text-sm font-medium">{rule.text}</span>
              <button
                onClick={() => onRemoveRule(rule.id)}
                className="p-1 rounded-lg hover:bg-black/10 transition-colors opacity-50 hover:opacity-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Routines */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-700">Daily Routines</h3>
            <span className="text-xs text-slate-400">{doneCount}/{routines.length}</span>
          </div>
          <button
            onClick={onResetRoutines}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        {/* Progress bar */}
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden mb-3">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              routineProgress === 100
                ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                : 'bg-gradient-to-r from-amber-400 to-amber-500'
            }`}
            style={{ width: `${routineProgress}%` }}
          />
        </div>
        {routineProgress === 100 && (
          <div className="text-center text-sm text-emerald-600 font-semibold mb-2 animate-bounce-in">
            🎉 All routines complete! Great job!
          </div>
        )}

        {/* Routine checklist */}
        <div className="space-y-2">
          {routines.map(routine => (
            <button
              key={routine.id}
              onClick={() => onToggleRoutine(routine.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                routine.done
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {routine.done ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-slate-300 flex-shrink-0" />
              )}
              <span className="text-xl">{routine.icon}</span>
              <span className={`text-sm font-medium ${routine.done ? 'line-through opacity-60' : ''}`}>
                {routine.text}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
