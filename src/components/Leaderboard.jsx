import { Trophy, Medal, Crown, Star } from 'lucide-react';
import { levelBadges } from '../data/defaults';

function getLevel(points) {
  return levelBadges.find(l => points >= l.min && points <= l.max) || levelBadges[0];
}

export default function Leaderboard({ students }) {
  const sorted = [...students].sort((a, b) => b.points - a.points);
  const top3 = sorted.slice(0, 3);
  const rest = sorted.slice(3);

  const podiumColors = [
    'from-amber-300 to-amber-500', // Gold
    'from-slate-300 to-slate-400', // Silver
    'from-amber-600 to-amber-700', // Bronze
  ];

  const podiumLabels = ['🥇 Gold', '🥈 Silver', '🥉 Bronze'];
  const podiumHeights = ['h-32', 'h-24', 'h-20'];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center gap-2">
          <Trophy className="w-6 h-6 text-amber-500" />
          Leaderboard & Podium
        </h2>
        <p className="text-sm text-slate-500 mt-1">Top performers shine here!</p>
      </div>

      {/* Podium */}
      {top3.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-end justify-center gap-3 mb-4">
            {/* Reorder: 2nd, 1st, 3rd */}
            {[1, 0, 2].map((idx) => {
              const student = top3[idx];
              if (!student) return <div key={idx} className="w-24" />;
              return (
                <div key={student.id} className="flex flex-col items-center animate-bounce-in" style={{ animationDelay: `${idx * 150}ms` }}>
                  {/* Crown for 1st */}
                  {idx === 0 && <Crown className="w-6 h-6 text-amber-400 mb-1 animate-pulse-glow" />}
                  <div className="text-4xl mb-1">{student.avatar}</div>
                  <p className="text-xs font-semibold text-slate-700 text-center truncate w-20">{student.name}</p>
                  <p className="text-sm font-bold text-primary-600">{student.points} pts</p>
                  {/* Podium bar */}
                  <div className={`w-20 ${podiumHeights[idx]} bg-gradient-to-t ${podiumColors[idx]} rounded-t-xl mt-2 flex items-center justify-center`}>
                    <span className="text-white font-bold text-sm">{podiumLabels[idx]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Rankings */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-500" />
          Full Class Rankings
        </h3>
        <div className="space-y-2">
          {sorted.map((student, i) => {
            const level = getLevel(student.points);
            return (
              <div
                key={student.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-white to-slate-50 border border-slate-100 hover:border-primary-200 transition-all animate-fade-in"
                style={{ animationDelay: `${i * 30}ms` }}
              >
                {/* Rank */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                  i === 0 ? 'bg-amber-100 text-amber-700' :
                  i === 1 ? 'bg-slate-200 text-slate-600' :
                  i === 2 ? 'bg-amber-50 text-amber-600' :
                  'bg-slate-100 text-slate-500'
                }`}>
                  {i + 1}
                </div>
                {/* Avatar */}
                <span className="text-2xl">{student.avatar}</span>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{student.name}</p>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${level.color}`}>
                    {level.emoji} Lv{level.level} {level.name}
                  </span>
                </div>
                {/* Points */}
                <div className="text-right">
                  <span className="text-lg font-bold text-primary-600">{student.points}</span>
                  <span className="text-xs text-slate-400 ml-1">pts</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
