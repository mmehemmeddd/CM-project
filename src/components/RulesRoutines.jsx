import { useState } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  BookOpen,
  CheckCircle2,
  Circle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

const RULE_ICONS = ['📌', '✋', '💙', '🧹', '🎯', '📚', '🤝', '🔇', '⏰', '✨', '💡', '🌟'];

export default function RulesRoutines({
  rules,
  routines,
  onAddRule,
  onEditRule,
  onRemoveRule,
  onToggleRoutine,
  onResetRoutines,
}) {
  const [showAddRule, setShowAddRule] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [ruleText, setRuleText] = useState('');
  const [ruleIcon, setRuleIcon] = useState('📌');

  const doneCount = routines.filter(r => r.done).length;
  const routineProgress = routines.length > 0 ? Math.round((doneCount / routines.length) * 100) : 0;

  const startAdd = () => {
    setEditingId(null);
    setRuleText('');
    setRuleIcon('📌');
    setShowAddRule(!showAddRule);
  };

  const startEdit = (rule) => {
    setShowAddRule(false);
    setEditingId(rule.id);
    setRuleText(rule.text);
    setRuleIcon(rule.icon);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!ruleText.trim()) return;
    if (editingId) {
      onEditRule(editingId, ruleText.trim(), ruleIcon);
      setEditingId(null);
    } else {
      onAddRule(ruleText.trim(), ruleIcon);
      setShowAddRule(false);
    }
    setRuleText('');
    setRuleIcon('📌');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Class Rules Card */}
      <div className="glass-card p-5 sm:p-6 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-800">Class Rules</h2>
              <p className="text-xs text-slate-400">Our shared classroom agreements</p>
            </div>
          </div>
          <button
            onClick={startAdd}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 px-3.5 py-2 rounded-xl shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Add Rule
          </button>
        </div>

        {/* Add / Edit Rule Form */}
        {(showAddRule || editingId) && (
          <form
            onSubmit={handleSave}
            className="mb-4 p-4 bg-primary-50/70 rounded-2xl border border-primary-100 animate-slide-up space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-primary-700">
                {editingId ? 'Edit Class Rule' : 'New Class Rule'}
              </span>
              <button
                type="button"
                onClick={() => {
                  setShowAddRule(false);
                  setEditingId(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {RULE_ICONS.map(icon => (
                <button
                  type="button"
                  key={icon}
                  onClick={() => setRuleIcon(icon)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-xl transition-all ${
                    ruleIcon === icon ? 'bg-primary-200 scale-110 ring-2 ring-primary-400' : 'bg-white hover:bg-primary-100'
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={ruleText}
                onChange={(e) => setRuleText(e.target.value)}
                placeholder="Enter a clear, positive rule..."
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
              <button type="submit" className="btn-primary text-sm flex items-center gap-1">
                <Check className="w-4 h-4" />
                Save
              </button>
            </div>
          </form>
        )}

        {/* Large Smartboard-Friendly Rules Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
          {rules.map((rule, i) => (
            <div
              key={rule.id}
              className={`group relative flex items-center gap-3.5 p-4 rounded-2xl ${rule.color} shadow-sm transition-all duration-200 hover:scale-[1.02] animate-fade-in`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span className="text-3xl sm:text-4xl flex-shrink-0">{rule.icon}</span>
              <span className="flex-1 text-sm sm:text-base font-bold leading-snug">{rule.text}</span>
              <div className="flex flex-col gap-1 opacity-70 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => startEdit(rule)}
                  className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
                  title="Edit Rule"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onRemoveRule(rule.id)}
                  className="p-1.5 rounded-lg hover:bg-black/10 transition-colors"
                  title="Delete Rule"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily Routines Card */}
      <div className="glass-card p-5 sm:p-6 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-800">Daily Routines</h2>
              <p className="text-xs text-slate-400">
                {doneCount} of {routines.length} completed ({routineProgress}%)
              </p>
            </div>
          </div>
          <button
            onClick={onResetRoutines}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Day
          </button>
        </div>

        {/* Progress Bar */}
        <div className="h-4 bg-slate-100 rounded-full overflow-hidden mb-4 p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              routineProgress === 100
                ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                : 'bg-gradient-to-r from-amber-400 to-orange-500'
            }`}
            style={{ width: `${routineProgress}%` }}
          />
        </div>

        {routineProgress === 100 && (
          <div className="mb-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-sm sm:text-base text-emerald-700 font-extrabold animate-bounce-in">
            🎉 100% Complete! Amazing job today, class!
          </div>
        )}

        {/* Interactive Checklist */}
        <div className="space-y-3 flex-1">
          {routines.map(routine => (
            <button
              key={routine.id}
              onClick={() => onToggleRoutine(routine.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] ${
                routine.done
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 shadow-sm'
                  : 'bg-white border-slate-100 text-slate-700 hover:border-primary-200 hover:bg-primary-50/30'
              }`}
            >
              {routine.done ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />
              ) : (
                <Circle className="w-6 h-6 text-slate-300 flex-shrink-0" />
              )}
              <span className="text-2xl sm:text-3xl">{routine.icon}</span>
              <span className={`text-sm sm:text-base font-bold text-left flex-1 ${routine.done ? 'line-through opacity-60' : ''}`}>
                {routine.text}
              </span>
              {routine.done && (
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
                  Done
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
