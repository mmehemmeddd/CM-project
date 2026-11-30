import { Swords, ShieldAlert, Trophy, RotateCcw, Sparkles, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playRewardSound } from '../utils/sounds';

export default function BossBattle({ boss, onResetBoss, onNextBoss }) {
  const hpPercent = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));
  const isDefeated = boss.hp <= 0;

  const triggerVictoryCelebration = () => {
    playRewardSound();
    confetti({
      particleCount: 180,
      spread: 110,
      origin: { y: 0.5 },
      colors: ['#6366f1', '#10b981', '#fbbf24', '#f43f5e', '#8b5cf6'],
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center gap-2">
          <Swords className="w-6 h-6 text-coral-500" />
          Class Boss Battle
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Work together! Positive points deal damage — broken rules heal the Boss!
        </p>
      </div>

      {/* Boss Arena Card */}
      <div
        className={`glass-card p-6 sm:p-8 text-center relative overflow-hidden transition-all duration-500 ${
          isDefeated
            ? 'bg-gradient-to-br from-emerald-50 via-white to-amber-50 border-emerald-300 ring-2 ring-emerald-300'
            : 'bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white border-indigo-700/50'
        }`}
      >
        {/* Level & Defeated Counter */}
        <div className="flex items-center justify-between mb-4">
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${
            isDefeated ? 'bg-emerald-100 text-emerald-700' : 'bg-white/10 text-amber-300'
          }`}>
            Boss Lv.{boss.level}
          </span>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 ${
            isDefeated ? 'bg-amber-100 text-amber-700' : 'bg-white/10 text-slate-200'
          }`}>
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            Defeated: {boss.defeatedCount || 0}
          </span>
        </div>

        {/* Monster Visual */}
        <div className="my-4">
          <div className={`text-8xl inline-block transition-transform duration-300 ${
            isDefeated ? 'grayscale opacity-40 scale-90' : 'animate-bounce'
          }`}>
            {boss.emoji}
          </div>
          <h3 className={`text-2xl font-extrabold mt-2 ${isDefeated ? 'text-emerald-700' : 'text-white'}`}>
            {boss.name}
          </h3>
          {!isDefeated && (
            <p className="text-xs text-indigo-200 mt-1">
              “Only teamwork and focus can defeat me!”
            </p>
          )}
        </div>

        {/* HP Bar */}
        <div className="max-w-md mx-auto mt-5">
          <div className="flex justify-between text-xs font-bold mb-1.5">
            <span className={isDefeated ? 'text-emerald-700' : 'text-coral-300'}>
              BOSS HP
            </span>
            <span className={isDefeated ? 'text-emerald-700' : 'text-white'}>
              {boss.hp} / {boss.maxHp} HP
            </span>
          </div>
          <div className={`h-5 rounded-full overflow-hidden p-0.5 ${
            isDefeated ? 'bg-emerald-200' : 'bg-white/15'
          }`}>
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                hpPercent > 50
                  ? 'bg-gradient-to-r from-coral-500 to-rose-400'
                  : hpPercent > 20
                    ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                    : 'bg-gradient-to-r from-emerald-400 to-teal-400'
              }`}
              style={{ width: `${hpPercent}%` }}
            />
          </div>
        </div>

        {/* Victory or Battle Info */}
        {isDefeated ? (
          <div className="mt-6 p-4 rounded-2xl bg-emerald-100/80 border border-emerald-300 animate-bounce-in">
            <div className="flex items-center justify-center gap-2 text-emerald-800 font-extrabold text-lg">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>BOSS DEFEATED!</span>
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-sm text-emerald-700 font-semibold mt-1">
              🎁 Class Reward Unlocked: {boss.reward}
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              <button
                onClick={triggerVictoryCelebration}
                className="btn-warning text-sm flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                Celebrate Again!
              </button>
              <button
                onClick={onNextBoss}
                className="btn-primary text-sm flex items-center gap-1.5"
              >
                <Flame className="w-4 h-4" />
                Summon Next Boss (Lv.{boss.level + 1})
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 max-w-md mx-auto text-left">
            <div className="p-3 rounded-xl bg-white/10 border border-white/10">
              <p className="text-xs font-bold text-emerald-300 flex items-center gap-1">
                <Swords className="w-3.5 h-3.5" /> Deal Damage
              </p>
              <p className="text-[11px] text-indigo-100 mt-1">
                Give positive points to any student on the Home tab to attack!
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white/10 border border-white/10">
              <p className="text-xs font-bold text-coral-300 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> Boss Heals
              </p>
              <p className="text-[11px] text-indigo-100 mt-1">
                Rule violations heal the Boss back up. Stay focused!
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Reward Preview & Reset */}
      <div className="glass-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Victory Reward</p>
          <p className="text-sm font-bold text-slate-700">🏆 {boss.reward}</p>
        </div>
        <button
          onClick={onResetBoss}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Boss HP
        </button>
      </div>
    </div>
  );
}
