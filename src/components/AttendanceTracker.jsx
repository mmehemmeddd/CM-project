import { useState, useMemo } from 'react';
import { CalendarCheck, CheckCircle2, Download, FileText, Search } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { computeStudentAttendancePct } from '../services/classroomApi';

const STATUS_OPTIONS = [
  { code: 'P', label: 'Present', activeClass: 'bg-emerald-500 text-white shadow-sm', badgeClass: 'bg-emerald-50 text-emerald-700' },
  { code: 'L', label: 'Late', activeClass: 'bg-amber-500 text-white shadow-sm', badgeClass: 'bg-amber-50 text-amber-700' },
  { code: 'A', label: 'Absent', activeClass: 'bg-coral-500 text-white shadow-sm', badgeClass: 'bg-coral-50 text-coral-700' },
  { code: 'E', label: 'Excused', activeClass: 'bg-blue-500 text-white shadow-sm', badgeClass: 'bg-blue-50 text-blue-700' },
];

export default function AttendanceTracker({ students, attendance, onSaveDay, teacherName }) {
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [search, setSearch] = useState('');

  const dayRecords = attendance[selectedDate] || {};

  const setStudentStatus = (studentId, status) => {
    const existing = dayRecords[studentId] || { status: 'P', note: '' };
    onSaveDay(selectedDate, {
      ...dayRecords,
      [studentId]: { ...existing, status },
    });
  };

  const setStudentNote = (studentId, note) => {
    const existing = dayRecords[studentId] || { status: 'P', note: '' };
    onSaveDay(selectedDate, {
      ...dayRecords,
      [studentId]: { ...existing, note },
    });
  };

  const markAllPresent = () => {
    const next = { ...dayRecords };
    students.forEach(s => {
      next[s.id] = { status: 'P', note: next[s.id]?.note || '' };
    });
    onSaveDay(selectedDate, next);
  };

  const dailyStats = useMemo(() => {
    const counts = { P: 0, L: 0, A: 0, E: 0, unmarked: 0 };
    students.forEach(s => {
      const st = dayRecords[s.id]?.status;
      if (st && counts[st] !== undefined) counts[st] += 1;
      else counts.unmarked += 1;
    });
    return counts;
  }, [students, dayRecords]);

  const filteredStudents = useMemo(
    () => students.filter(s => s.name.toLowerCase().includes(search.toLowerCase())),
    [students, search]
  );

  const exportAttendanceCSV = () => {
    const headers = ['Student Name', `Status (${selectedDate})`, 'Note', 'Overall Attendance %'];
    const rows = students.map(s => {
      const rec = dayRecords[s.id] || { status: 'Unmarked', note: '' };
      const pct = computeStudentAttendancePct(attendance, s.id);
      return [
        `"${s.name.replace(/"/g, '""')}"`,
        rec.status,
        `"${(rec.note || '').replace(/"/g, '""')}"`,
        `${pct}%`,
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `classpulse-attendance-${selectedDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAttendancePDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(79, 70, 229);
    doc.text('ClassPulse — Attendance Report', 14, 16);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(
      `Teacher: ${teacherName}  |  Date: ${selectedDate}  |  Present: ${dailyStats.P}  Late: ${dailyStats.L}  Absent: ${dailyStats.A}  Excused: ${dailyStats.E}`,
      14,
      23
    );

    const body = students.map(s => {
      const rec = dayRecords[s.id] || { status: 'Unmarked', note: '' };
      const pct = computeStudentAttendancePct(attendance, s.id);
      return [s.name, rec.status, rec.note || '—', `${pct}%`];
    });

    autoTable(doc, {
      startY: 28,
      head: [['Student', `Status (${selectedDate})`, 'Excuse / Note', 'Overall %']],
      body,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], fontSize: 9 },
      styles: { fontSize: 8.5 },
    });

    doc.save(`classpulse-attendance-${selectedDate}.pdf`);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-primary-500" />
            Attendance Tracker
          </h2>
          <p className="text-sm text-slate-500">
            Blackboard-style daily roll call • Auto-syncs Attendance % with Gradebook
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700"
          />
          <button
            onClick={markAllPresent}
            className="btn-success text-xs sm:text-sm flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            Mark All Present
          </button>
          <button
            onClick={exportAttendancePDF}
            className="btn-warning text-xs sm:text-sm flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            PDF
          </button>
          <button
            onClick={exportAttendanceCSV}
            className="btn-primary text-xs sm:text-sm flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
        </div>
      </div>

      {/* Daily Summary Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div className="glass-card p-3 text-center">
          <p className="text-[11px] font-bold text-emerald-600">Present (P)</p>
          <p className="text-xl font-extrabold text-emerald-700">{dailyStats.P}</p>
        </div>
        <div className="glass-card p-3 text-center">
          <p className="text-[11px] font-bold text-amber-600">Late (L)</p>
          <p className="text-xl font-extrabold text-amber-700">{dailyStats.L}</p>
        </div>
        <div className="glass-card p-3 text-center">
          <p className="text-[11px] font-bold text-coral-600">Absent (A)</p>
          <p className="text-xl font-extrabold text-coral-700">{dailyStats.A}</p>
        </div>
        <div className="glass-card p-3 text-center">
          <p className="text-[11px] font-bold text-blue-600">Excused (E)</p>
          <p className="text-xl font-extrabold text-blue-700">{dailyStats.E}</p>
        </div>
        <div className="glass-card p-3 text-center col-span-2 sm:col-span-1">
          <p className="text-[11px] font-bold text-slate-400">Unmarked</p>
          <p className="text-xl font-extrabold text-slate-600">{dailyStats.unmarked}</p>
        </div>
      </div>

      {/* Search */}
      <div className="glass-card p-3 flex items-center gap-2">
        <Search className="w-4 h-4 text-slate-400 ml-1" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter students..."
          className="flex-1 bg-transparent text-sm focus:outline-none"
        />
      </div>

      {/* Student Roll Call List */}
      <div className="glass-card divide-y divide-slate-100 overflow-hidden">
        {filteredStudents.map(student => {
          const rec = dayRecords[student.id] || { status: '', note: '' };
          const overallPct = computeStudentAttendancePct(attendance, student.id);
          return (
            <div
              key={student.id}
              className="p-3 sm:p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/60 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-[200px]">
                <span className="text-2xl">{student.avatar}</span>
                <div>
                  <p className="text-sm font-bold text-slate-800">{student.name}</p>
                  <p className="text-[11px] font-semibold text-slate-400">
                    Overall Attendance:{' '}
                    <span className={overallPct >= 85 ? 'text-emerald-600' : overallPct >= 70 ? 'text-amber-600' : 'text-coral-600'}>
                      {overallPct}%
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
                {/* Status Toggles */}
                <div className="flex gap-1.5">
                  {STATUS_OPTIONS.map(opt => {
                    const isActive = rec.status === opt.code;
                    return (
                      <button
                        key={opt.code}
                        onClick={() => setStudentStatus(student.id, opt.code)}
                        title={opt.label}
                        className={`w-9 h-9 rounded-xl text-xs font-extrabold transition-all active:scale-95 ${
                          isActive
                            ? opt.activeClass
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {opt.code}
                      </button>
                    );
                  })}
                </div>

                {/* Optional Note */}
                <input
                  type="text"
                  value={rec.note || ''}
                  onChange={(e) => setStudentNote(student.id, e.target.value)}
                  placeholder="Optional note / excuse..."
                  className="w-full sm:w-48 px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-primary-300"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
