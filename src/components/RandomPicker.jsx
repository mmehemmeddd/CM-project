import { useState, useEffect, useRef } from 'react';
import { Shuffle, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playRewardSound } from '../utils/sounds';

export default function RandomPicker({ students }) {
  const [picking, setPicking] = useState(false);
  const [selected, setSelected] = useState(null);
  const [displayIndex, setDisplayIndex] = useState(0);
  const intervalRef = useRef(null);

  const startPick = () => {
    if (students.length === 0) return;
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
    }, 80 + count * 5);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const displayStudent = picking ? students[displayIndex] : selected;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center gap-2">
          <Shuffle className="w-6 h-6 text-primary-500" />
          Random Student Picker
        </h2>
        <p className="text-sm text-slate-500 mt-1">Pick a random student for the next question!</p>
      </div>

      {/* Spotlight area */}
      <div className="glass-card p-8 text-center">
        <div className={`transition-all duration-300 ${picking ? 'animate-pulse' : ''}`}>
          {displayStudent ? (
            <div className="animate-bounce-in">
              <div className="text-7xl mb-4">{displayStudent.avatar}</div>
              <h3 className="text-2xl font-bold text-slate-800">{displayStudent.name}</h3>
              {selected && !picking && (
                <div className="mt-3 flex items-center justify-center gap-2 text-primary-600">
                  <Sparkles className="w-5 h-5" />
                  <span className="text-lg font-semibold">Selected!</span>
                  <Sparkles className="w-5 h-5" />
                </div>
              )}
            </div>
          ) : (
            <div className="py-8">
              <div className="text-6xl mb-4">🎯</div>
              <p className="text-slate-400 text-lg">Press the button to pick a student</p>
            </div>
          )}
        </div>
      </div>

      {/* Pick button */}
      <div className="text-center">
        <button
          onClick={startPick}
          disabled={picking || students.length === 0}
          className="btn-primary text-lg px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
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

      {/* Student list preview */}
      <div className="glass-card p-4">
        <p className="text-xs font-semibold text-slate-500 mb-2">Students in Pool ({students.length})</p>
        <div className="flex flex-wrap gap-2">
          {students.map(s => (
            <span
              key={s.id}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                selected?.id === s.id
                  ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-300 scale-110'
                  : picking && students[displayIndex]?.id === s.id
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span>{s.avatar}</span>
              {s.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
