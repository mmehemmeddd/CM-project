import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Timer, Play, Pause, RotateCcw, Volume2 } from 'lucide-react';
import { playAlertSound } from '../utils/sounds';

export default function QuickBar() {
  const [noiseAlert, setNoiseAlert] = useState(false);

  return (
    <div className="space-y-3 mb-4">
      {noiseAlert && (
        <div
          role="alert"
          aria-live="assertive"
          className="w-full px-6 py-6 rounded-3xl bg-coral-600 text-white shadow-xl border-4 border-coral-300 text-center animate-bounce-in"
        >
          <p className="text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-wider leading-tight">
            🤫 PLEASE BE QUIET!
          </p>
          <p className="text-sm sm:text-lg font-extrabold uppercase tracking-widest mt-2 text-coral-100">
            TOO MUCH NOISE IN THE CLASSROOM
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <NoiseMeter onAlertChange={setNoiseAlert} />
        <CountdownTimer />
      </div>
    </div>
  );
}

// ─── Noise Meter ─────────────────────────────────────────
function NoiseMeter({ onAlertChange }) {
  const [isListening, setIsListening] = useState(false);
  const [level, setLevel] = useState(0);
  const [threshold, setThreshold] = useState(70);
  const [alertTriggered, setAlertTriggered] = useState(false);
  const [micError, setMicError] = useState('');
  const analyserRef = useRef(null);
  const audioCtxRef = useRef(null);
  const streamRef = useRef(null);
  const animRef = useRef(null);
  const alertTimeoutRef = useRef(null);

  const startListening = async () => {
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      analyserRef.current = analyser;
      setIsListening(true);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        const normalized = Math.min(100, (avg / 128) * 100);
        setLevel(normalized);
        animRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      setMicError('Microphone permission is required to measure classroom noise.');
    }
  };

  const stopListening = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setIsListening(false);
    setLevel(0);
  };

  useEffect(() => {
    if (level > threshold && !alertTriggered) {
      setAlertTriggered(true);
      onAlertChange?.(true);
      playAlertSound();
      clearTimeout(alertTimeoutRef.current);
      alertTimeoutRef.current = setTimeout(() => {
        setAlertTriggered(false);
        onAlertChange?.(false);
      }, 3000);
    }
  }, [level, threshold, alertTriggered, onAlertChange]);

  useEffect(() => () => {
    stopListening();
    onAlertChange?.(false);
    clearTimeout(alertTimeoutRef.current);
  }, []);

  const getBarColor = () => {
    if (level < 40) return 'bg-emerald-400';
    if (level < 70) return 'bg-amber-400';
    return 'bg-coral-500';
  };

  const getBarEmoji = () => {
    if (level < 40) return '🤫';
    if (level < 70) return '🔊';
    return '🚨';
  };

  return (
    <div className={`glass-card p-4 transition-all duration-300 ${alertTriggered ? 'ring-2 ring-coral-400 animate-shake' : ''}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-primary-500" />
          <span className="text-sm font-semibold text-slate-700">Noise Meter</span>
          <span className="text-lg">{getBarEmoji()}</span>
        </div>
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          aria-label={isListening ? 'Stop microphone noise meter' : 'Start microphone noise meter'}
          className={`p-2 rounded-xl transition-all duration-200 ${
            isListening
              ? 'bg-coral-100 text-coral-600 hover:bg-coral-200'
              : 'bg-emerald-100 text-emerald-600 hover:bg-emerald-200'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>
      </div>
      {micError && (
        <p role="alert" className="text-xs font-semibold text-coral-600 bg-coral-50 px-3 py-1.5 rounded-xl mb-2">
          {micError}
        </p>
      )}
      {alertTriggered && (
        <div
          role="alert"
          className="mb-2 px-3 py-2 rounded-xl bg-coral-600 text-white text-xs sm:text-sm font-black uppercase tracking-wider text-center shadow-md"
        >
          🤫 PLEASE BE QUIET!
        </div>
      )}
      {/* Level bar */}
      <div className="h-4 bg-slate-100 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full rounded-full transition-all duration-150 ${getBarColor()}`}
          style={{ width: `${level}%` }}
        />
      </div>
      {/* Threshold slider */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span>Threshold:</span>
        <input
          type="range"
          min="20"
          max="90"
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="flex-1 h-1 accent-primary-500"
        />
        <span className="font-mono w-8 text-right">{threshold}%</span>
      </div>
    </div>
  );
}

// ─── Countdown Timer ─────────────────────────────────────
function CountdownTimer() {
  const [totalSeconds, setTotalSeconds] = useState(300); // 5 min default
  const [remaining, setRemaining] = useState(300);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            playAlertSound();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, remaining]);

  const toggleTimer = () => setIsRunning(!isRunning);
  const resetTimer = () => {
    setIsRunning(false);
    setRemaining(totalSeconds);
  };

  const handlePreset = (secs) => {
    setIsRunning(false);
    setTotalSeconds(secs);
    setRemaining(secs);
  };

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - remaining) / totalSeconds) * 100 : 0;

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Timer className="w-4 h-4 text-primary-500" />
          <span className="text-sm font-semibold text-slate-700">Countdown Timer</span>
        </div>
        <div className="flex gap-1">
          {[60, 180, 300, 600].map(s => (
            <button
              key={s}
              onClick={() => handlePreset(s)}
              className={`text-[10px] px-2 py-1 rounded-lg font-medium transition-all ${
                totalSeconds === s ? 'bg-primary-100 text-primary-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {s / 60}m
            </button>
          ))}
        </div>
      </div>
      {/* Timer display */}
      <div className="text-center mb-3">
        <span className={`text-4xl font-mono font-bold ${remaining === 0 ? 'text-coral-500 animate-pulse' : 'text-slate-800'}`}>
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </span>
      </div>
      {/* Progress bar */}
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-3">
        <div
          className="h-full bg-gradient-to-r from-primary-400 to-primary-600 rounded-full transition-all duration-1000"
          style={{ width: `${progress}%` }}
        />
      </div>
      {/* Controls */}
      <div className="flex justify-center gap-3">
        <button
          onClick={toggleTimer}
          className="btn-primary flex items-center gap-1.5 text-sm"
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button
          onClick={resetTimer}
          className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </button>
      </div>
    </div>
  );
}
