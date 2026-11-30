import { useMemo } from 'react';
import {
  BarChart3,
  Download,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Award,
  Trash2,
  ClipboardList,
} from 'lucide-react';

export default function AnalyticsReports({ students, logs, onExportCSV, onResetSemester }) {
  // Compute weekly positive vs negative trends (last 7 days)
  const weeklyData = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayLogs = logs.filter(l => l.timestamp && l.timestamp.slice(0, 10) === dateStr);
      const pos = dayLogs.filter(l => l.points > 0).reduce((sum, l) => sum + l.points, 0);
      const neg = dayLogs.filter(l => l.points < 0).reduce((sum, l) => sum + Math.abs(l.points), 0);
      days.push({ dateStr, label, pos, neg });
    }
    return days;
  }, [logs]);

  const maxBar = Math.max(10, ...weeklyData.map(d => Math.max(d.pos, d.neg)));

  // Most common rule violations
  const topViolations = useMemo(() => {
    const counts = {};
    logs.filter(l => l.points < 0 && !l.reason.startsWith('Redeemed:') && !l.reason.startsWith('Mystery Box:')).forEach(l => {
      counts[l.reason] = (counts[l.reason] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [logs]);

  // Top performing students
  const topStudents = useMemo(() => {
    return [...students].sort((a, b) => b.points - a.points).slice(0, 5);
  }, [students]);

  const totalPositive = logs.filter(l => l.points > 0).reduce((s, l) => s + l.points, 0);
  const totalNegative = logs.filter(l => l.points < 0).reduce((s, l) => s + Math.abs(l.points), 0);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-primary-500" />
            Analytics &amp; Teacher Reports
          </h2>
          <p className="text-sm text-slate-500">
            Weekly behavior trends, top performers, and activity history
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onExportCSV}
            className="btn-success text-xs sm:text-sm flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Export CSV / Excel
          </button>
          <button
            onClick={() => {
              if (window.confirm('Reset all student points and clear the activity log for a new semester?')) {
                onResetSemester();
              }
            }}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-coral-600 bg-coral-50 hover:bg-coral-100 px-3.5 py-2 rounded-xl transition-all"
          >
            <Trash2 className="w-4 h-4" />
            Reset Semester
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="glass-card p-4">
          <p className="text-xs font-semibold text-slate-400">Total Students</p>
          <p className="text-2xl font-extrabold text-slate-800 mt-1">{students.length}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs font-semibold text-emerald-600">Positive Points</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">+{totalPositive}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs font-semibold text-coral-500">Points Deducted / Spent</p>
          <p className="text-2xl font-extrabold text-coral-500 mt-1">-{totalNegative}</p>
        </div>
        <div className="glass-card p-4">
          <p className="text-xs font-semibold text-primary-600">Logged Events</p>
          <p className="text-2xl font-extrabold text-primary-600 mt-1">{logs.length}</p>
        </div>
      </div>

      {/* Weekly Behavior Chart */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-700">Weekly Positive vs. Negative Trends</h3>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="flex items-center gap-1 text-emerald-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" /> Positive
            </span>
            <span className="flex items-center gap-1 text-coral-500">
              <span className="w-2.5 h-2.5 rounded-full bg-coral-400 inline-block" /> Negative
            </span>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2 h-36 items-end pt-2">
          {weeklyData.map(day => (
            <div key={day.dateStr} className="flex flex-col items-center h-full justify-end gap-1">
              <div className="flex items-end gap-1 h-24 w-full justify-center">
                <div
                  title={`+${day.pos} pts`}
                  className="w-3 sm:w-4 bg-emerald-400 rounded-t-md transition-all duration-500"
                  style={{ height: `${Math.max(4, (day.pos / maxBar) * 100)}%` }}
                />
                <div
                  title={`-${day.neg} pts`}
                  className="w-3 sm:w-4 bg-coral-400 rounded-t-md transition-all duration-500"
                  style={{ height: `${Math.max(4, (day.neg / maxBar) * 100)}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-500">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Performers & Common Violations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card p-4">
          <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-3">
            <Award className="w-4 h-4 text-amber-500" />
            Top Performing Students
          </h3>
          <div className="space-y-2">
            {topStudents.map((s, idx) => (
              <div key={s.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50">
                <span className="w-6 h-6 rounded-lg bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="text-xl">{s.avatar}</span>
                <span className="flex-1 text-sm font-semibold text-slate-700 truncate">{s.name}</span>
                <span className="text-sm font-bold text-emerald-600">{s.points} pts</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-4">
          <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-coral-500" />
            Most Common Rule Violations
          </h3>
          {topViolations.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              No rule violations logged yet! 🎉
            </p>
          ) : (
            <div className="space-y-2">
              {topViolations.map(([reason, count]) => (
                <div key={reason} className="flex items-center justify-between p-2.5 rounded-xl bg-coral-50/70">
                  <span className="text-sm font-medium text-slate-700 truncate">{reason}</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-coral-100 text-coral-700">
                    {count}x
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Real-time Activity Log */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2 mb-3">
          <ClipboardList className="w-4 h-4 text-primary-500" />
          Recent Activity Log
        </h3>
        {logs.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">No activity recorded yet.</p>
        ) : (
          <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
            {logs.slice(0, 50).map(log => (
              <div
                key={log.id}
                className={`flex items-center gap-3 p-2.5 rounded-xl ${
                  log.points > 0 ? 'bg-emerald-50/60' : 'bg-coral-50/60'
                }`}
              >
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  log.points > 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-coral-100 text-coral-600'
                }`}>
                  {log.points > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{log.studentName}</p>
                  <p className="text-xs text-slate-500 truncate">{log.reason}</p>
                </div>
                <span className={`text-sm font-bold ${log.points > 0 ? 'text-emerald-600' : 'text-coral-600'}`}>
                  {log.points > 0 ? '+' : ''}{log.points}
                </span>
                <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                  {new Date(log.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
