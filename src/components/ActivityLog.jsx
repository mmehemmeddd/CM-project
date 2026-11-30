import { ClipboardList, TrendingUp, TrendingDown, Trash2 } from 'lucide-react';

export default function ActivityLog({ logs, onReset }) {
  const formatTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ClipboardList className="w-6 h-6 text-primary-500" />
          Activity Log
        </h2>
        <button
          onClick={() => {
            if (window.confirm('Reset all student points and clear the activity log?')) {
              onReset();
            }
          }}
          className="flex items-center gap-1.5 text-sm font-medium text-coral-600 hover:text-coral-700 bg-coral-50 hover:bg-coral-100 px-3 py-1.5 rounded-lg transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Reset Points
        </button>
      </div>

      {logs.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <div className="text-5xl mb-3">📋</div>
          <p className="text-slate-400">No activity yet. Start giving points!</p>
        </div>
      ) : (
        <div className="glass-card p-4 space-y-1">
          {logs.map((log, i) => (
            <div
              key={log.id}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all animate-fade-in ${
                log.points > 0 ? 'bg-emerald-50/60' : 'bg-coral-50/60'
              }`}
              style={{ animationDelay: `${i * 20}ms` }}
            >
              {/* Icon */}
              {log.points > 0 ? (
                <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-lg bg-coral-100 flex items-center justify-center">
                  <TrendingDown className="w-4 h-4 text-coral-600" />
                </div>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 truncate">{log.studentName}</p>
                <p className="text-xs text-slate-500 truncate">{log.reason}</p>
              </div>

              {/* Points */}
              <div className="text-right">
                <span className={`text-sm font-bold ${log.points > 0 ? 'text-emerald-600' : 'text-coral-600'}`}>
                  {log.points > 0 ? '+' : ''}{log.points}
                </span>
              </div>

              {/* Time */}
              <div className="text-right hidden sm:block">
                <p className="text-[10px] text-slate-400">{formatDate(log.timestamp)}</p>
                <p className="text-xs text-slate-500 font-mono">{formatTime(log.timestamp)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
