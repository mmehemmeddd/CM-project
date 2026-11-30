import { useState, useEffect, useRef } from 'react';
import { Shuffle, Sparkles, Users } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playRewardSound } from '../utils/sounds';

export default function RandomPicker({ students }) {
  const [picking, setPicking] = useState(false);
  const [selected, setSelected] = useState(null);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [teamSize, setTeamSize] = useState(2);
  const [groups, setGroups] = useState([]);
  const intervalRef = useRef(null);

  const startPick = () => {
    if (students.length === 0) return;
    clearInterval(intervalRef.current);
    setPicking(true);
    setSelected(null);

    let count = 0;
    const totalTicks = 20 + Math.floor(Math.random() * 10);

    intervalRef.current = setInterval(() => {
      setDisplayIndex(Math.floor(Math.random() * students.length));
      count++;

      if (count >= totalTicks) {
        clearInterval(intervalRef.current);
        const winner = students[Math.floor(Math.random() * students.length)];
        setSelected(winner);
        setPicking(false);
        playRewardSound();
        confetti({
          particleCount: 120,
          spread: 100,
          origin: { y: 0.5 },
          colors: ['#6366f1', '#10b981', '#fbbf24', '#f43f5e', '#8b5cf6'],
        });
      }
    }, 85);
  };

  const generateGroups = () => {
    if (students.length === 0) return;
    const shuffled = [...students].sort(() => Math.random() - 0.5);
    const result = [];
    for (let i = 0; i < shuffled.length; i += teamSize) {
      result.push(shuffled.slice(i, i + teamSize));
    }
    setGroups(result);
    playRewardSound();
    confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const safeIndex = students.length > 0 ? displayIndex % students.length : 0;
  const displayStudent = picking ? students[safeIndex] : selected;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center gap-2">
          <Shuffle className="w-6 h-6 text-primary-500" />
          Random Picker &amp; Group Maker
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Call on a random student or split the class into teams in one click!
        </p>
      </div>

      {/* Spotlight Picker */}
      <div className="glass-card p-6 sm:p-8 text-center">
        <div className={`transition-all duration-300 ${picking ? 'animate-pulse' : ''}`}>
          {displayStudent ? (
            <div className="animate-bounce-in">
              <div className="text-7xl mb-3">{displayStudent.avatar}</div>
              <h3 className="text-2xl font-bold text-slate-800">{displayStudent.name}</h3>
              {selected && !picking && (
                <div className="mt-2 flex items-center justify-center gap-2 text-primary-600">
                  <Sparkles className="w-5 h-5" />
                  <span className="text-base font-semibold">Selected!</span>
                  <Sparkles className="w-5 h-5" />
                </div>
              )}
            </div>
          ) : (
            <div className="py-6">
              <div className="text-6xl mb-3">🎯</div>
              <p className="text-slate-400 text-base">Press the button to pick a student</p>
            </div>
          )}
        </div>

        <div className="mt-5">
          <button
            onClick={startPick}
            disabled={picking || students.length === 0}
            className="btn-primary text-base px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {picking ? (
              <span className="flex items-center gap-2">
                <Shuffle className="w-5 h-5 animate-spin" />
                Picking...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Shuffle className="w-5 h-5" />
                Pick a Student
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Random Group Maker */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-500" />
              Random Group Generator
            </h3>
            <p className="text-xs text-slate-500">Split students into balanced random teams</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Team Size:</span>
            {[2, 3, 4].map(size => (
              <button
                key={size}
                onClick={() => setTeamSize(size)}
                className={`w-8 h-8 rounded-xl text-xs font-bold transition-all ${
                  teamSize === size
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {size}
              </button>
            ))}
            <button
              onClick={generateGroups}
              disabled={students.length === 0}
              className="btn-success text-xs px-4 py-2 ml-1"
            >
              Generate Teams
            </button>
          </div>
        </div>

        {groups.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
            {groups.map((team, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-gradient-to-br from-primary-50/70 to-white border border-primary-100 animate-bounce-in"
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <p className="text-xs font-extrabold text-primary-700 uppercase tracking-wide mb-2">
                  Team {idx + 1}
                </p>
                <div className="space-y-1.5">
                  {team.map(member => (
                    <div key={member.id} className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <span className="text-lg">{member.avatar}</span>
                      <span className="truncate">{member.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
