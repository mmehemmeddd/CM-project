import { useState, useMemo } from 'react';
import {
  BookCheck,
  Plus,
  Trash2,
  FileText,
  Download,
  X,
  Check,
  Sparkles,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function getLetterGrade(pct) {
  if (pct >= 90) return 'A';
  if (pct >= 80) return 'B';
  if (pct >= 70) return 'C';
  if (pct >= 60) return 'D';
  return 'F';
}

function getScoreColor(pct) {
  if (pct >= 85) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (pct >= 65) return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-coral-50 text-coral-700 border-coral-200';
}

export default function Gradebook({ students, gradebook, onSaveGradebook, teacherName }) {
  const [showAddCol, setShowAddCol] = useState(false);
  const [colTitle, setColTitle] = useState('');
  const [colMax, setColMax] = useState(100);
  const [colWeight, setColWeight] = useState(20);
  const [search, setSearch] = useState('');

  const { columns, participationWeight, syncParticipation, scores } = gradebook;

  const getParticipationScore = (student) => {
    // 60 baseline + up to 40 from ClassPulse behavior points
    return Math.min(100, Math.round(60 + Math.min(100, student.points) * 0.4));
  };

  const computeStudentSummary = (student) => {
    const studentScores = scores[student.id] || {};
    let weightedSum = 0;
    let totalWeight = 0;

    columns.forEach(col => {
      const raw = studentScores[col.id];
      if (raw !== undefined && raw !== '' && !isNaN(Number(raw))) {
        const pct = Math.min(100, Math.max(0, (Number(raw) / col.maxScore) * 100));
        weightedSum += pct * col.weight;
        totalWeight += col.weight;
      }
    });

    const partScore = getParticipationScore(student);
    if (syncParticipation) {
      weightedSum += partScore * participationWeight;
      totalWeight += participationWeight;
    }

    const finalAvg = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
    return {
      partScore,
      finalAvg,
      letter: totalWeight > 0 ? getLetterGrade(finalAvg) : '—',
      hasData: totalWeight > 0,
    };
  };

  const handleScoreChange = (studentId, colId, value) => {
    const clean = value === '' ? '' : Math.max(0, Number(value));
    const nextScores = {
      ...scores,
      [studentId]: {
        ...(scores[studentId] || {}),
        [colId]: clean,
      },
    };
    onSaveGradebook({ ...gradebook, scores: nextScores });
  };

  const handleAddColumn = (e) => {
    e.preventDefault();
    if (!colTitle.trim()) return;
    const newCol = {
      id: `col-${Date.now()}`,
      title: colTitle.trim(),
      maxScore: Number(colMax) || 100,
      weight: Number(colWeight) || 20,
    };
    onSaveGradebook({ ...gradebook, columns: [...columns, newCol] });
    setColTitle('');
    setColMax(100);
    setColWeight(20);
    setShowAddCol(false);
  };

  const handleRemoveColumn = (colId) => {
    if (!window.confirm('Delete this assignment/exam column?')) return;
    onSaveGradebook({
      ...gradebook,
      columns: columns.filter(c => c.id !== colId),
    });
  };

  const toggleSyncParticipation = () => {
    onSaveGradebook({ ...gradebook, syncParticipation: !syncParticipation });
  };

  const filteredStudents = useMemo(
    () => students.filter(s => s.name.toLowerCase().includes(search.toLowerCase())),
    [students, search]
  );

  // Export Full Class Gradebook PDF
  const exportClassPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(18);
    doc.setTextColor(79, 70, 229);
    doc.text('ClassPulse — Official Class Gradebook', 14, 16);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Teacher: ${teacherName}  |  Generated: ${new Date().toLocaleDateString('en-US')}  |  Students: ${students.length}`, 14, 23);

    const head = [
      [
        'Student',
        ...columns.map(c => `${c.title} (${c.weight}%)`),
        ...(syncParticipation ? [`Participation (${participationWeight}%)`] : []),
        'Behavior Pts',
        'Final %',
        'Grade',
      ],
    ];

    const body = students.map(s => {
      const summary = computeStudentSummary(s);
      const sScores = scores[s.id] || {};
      return [
        s.name,
        ...columns.map(c => (sScores[c.id] !== undefined && sScores[c.id] !== '' ? `${sScores[c.id]}/${c.maxScore}` : '—')),
        ...(syncParticipation ? [`${summary.partScore}%`] : []),
        `${s.points} pts`,
        summary.hasData ? `${summary.finalAvg}%` : '—',
        summary.letter,
      ];
    });

    autoTable(doc, {
      startY: 28,
      head,
      body,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], textColor: 255, fontSize: 8 },
      styles: { fontSize: 8, cellPadding: 2.5 },
    });

    doc.save(`classpulse-gradebook-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  // Export Individual Student Report Card PDF
  const exportStudentReportPDF = (student) => {
    const summary = computeStudentSummary(student);
    const sScores = scores[student.id] || {};
    const doc = new jsPDF();

    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('ClassPulse Student Report Card', 14, 15);
    doc.setFontSize(10);
    doc.text(`Teacher: ${teacherName}  |  Date: ${new Date().toLocaleDateString('en-US')}`, 14, 24);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(14);
    doc.text(`Student: ${student.name}`, 14, 45);
    doc.setFontSize(11);
    doc.text(`Behavior Points: ${student.points} pts   |   Current Streak: ${student.streak || 0}   |   Final Average: ${summary.finalAvg}% (${summary.letter})`, 14, 53);

    const rows = columns.map(c => {
      const val = sScores[c.id];
      const pct = val !== undefined && val !== '' ? `${Math.round((Number(val) / c.maxScore) * 100)}%` : '—';
      return [c.title, `${c.weight}%`, val !== undefined && val !== '' ? `${val} / ${c.maxScore}` : 'Not graded', pct];
    });

    if (syncParticipation) {
      rows.push(['Class Participation (Auto-Synced)', `${participationWeight}%`, `${summary.partScore} / 100`, `${summary.partScore}%`]);
    }

    autoTable(doc, {
      startY: 62,
      head: [['Assessment', 'Weight', 'Score', 'Percentage']],
      body: rows,
      theme: 'striped',
      headStyles: { fillColor: [79, 70, 229] },
    });

    doc.save(`${student.name.replace(/\s+/g, '-').toLowerCase()}-report-card.pdf`);
  };

  // Export CSV
  const exportGradebookCSV = () => {
    const headers = [
      'Student Name',
      ...columns.map(c => `${c.title} (/${c.maxScore})`),
      ...(syncParticipation ? ['Participation %'] : []),
      'Behavior Points',
      'Final Average %',
      'Letter Grade',
    ];
    const rows = students.map(s => {
      const summary = computeStudentSummary(s);
      const sScores = scores[s.id] || {};
      return [
        `"${s.name.replace(/"/g, '""')}"`,
        ...columns.map(c => (sScores[c.id] !== undefined ? sScores[c.id] : '')),
        ...(syncParticipation ? [summary.partScore] : []),
        s.points,
        summary.finalAvg,
        summary.letter,
      ].join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `classpulse-gradebook-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <BookCheck className="w-6 h-6 text-primary-500" />
            Interactive Gradebook
          </h2>
          <p className="text-sm text-slate-500">
            Click any cell to enter grades • Color-coded averages &amp; 1-click PDF report cards
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowAddCol(true)}
            className="btn-primary text-xs sm:text-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Assignment / Exam
          </button>
          <button
            onClick={exportClassPDF}
            className="btn-warning text-xs sm:text-sm flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            Export PDF
          </button>
          <button
            onClick={exportGradebookCSV}
            className="btn-success text-xs sm:text-sm flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="glass-card p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student..."
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 sm:w-64"
        />
        <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={syncParticipation}
            onChange={toggleSyncParticipation}
            className="w-4 h-4 accent-primary-600 rounded"
          />
          <Sparkles className="w-4 h-4 text-amber-500" />
          Auto-sync Participation ({participationWeight}%) from Behavior Points
        </label>
      </div>

      {/* Spreadsheet Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100/80 border-b border-slate-200 text-xs font-bold text-slate-600">
                <th className="p-3 sticky left-0 bg-slate-100 z-10 min-w-[170px]">Student</th>
                {columns.map(col => (
                  <th key={col.id} className="p-3 min-w-[130px]">
                    <div className="flex items-center justify-between gap-1">
                      <div>
                        <p className="text-slate-800">{col.title}</p>
                        <p className="text-[10px] font-medium text-slate-400">
                          Max {col.maxScore} • {col.weight}%
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemoveColumn(col.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-coral-600 hover:bg-coral-50"
                        title="Remove column"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
                {syncParticipation && (
                  <th className="p-3 min-w-[120px]">
                    <p className="text-primary-700">Participation</p>
                    <p className="text-[10px] font-medium text-primary-400">
                      Auto • {participationWeight}%
                    </p>
                  </th>
                )}
                <th className="p-3 text-center min-w-[90px]">Final %</th>
                <th className="p-3 text-center min-w-[70px]">Grade</th>
                <th className="p-3 text-center min-w-[90px]">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredStudents.map(student => {
                const summary = computeStudentSummary(student);
                const sScores = scores[student.id] || {};
                return (
                  <tr key={student.id} className="hover:bg-primary-50/20 transition-colors">
                    <td className="p-3 sticky left-0 bg-white/95 backdrop-blur-sm z-10 font-semibold text-slate-700">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{student.avatar}</span>
                        <span className="truncate max-w-[130px]">{student.name}</span>
                      </div>
                    </td>
                    {columns.map(col => {
                      const val = sScores[col.id] ?? '';
                      const hasVal = val !== '';
                      const pct = hasVal ? (Number(val) / col.maxScore) * 100 : null;
                      return (
                        <td key={col.id} className="p-2">
                          <input
                            type="number"
                            min="0"
                            max={col.maxScore * 1.2}
                            value={val}
                            onChange={(e) => handleScoreChange(student.id, col.id, e.target.value)}
                            placeholder="—"
                            className={`w-20 px-2.5 py-1.5 rounded-xl border text-center text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                              hasVal ? getScoreColor(pct) : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          />
                        </td>
                      );
                    })}
                    {syncParticipation && (
                      <td className="p-3">
                        <span className={`inline-block px-2.5 py-1 rounded-xl text-xs font-bold border ${getScoreColor(summary.partScore)}`}>
                          {summary.partScore}%
                        </span>
                      </td>
                    )}
                    <td className="p-3 text-center font-extrabold text-slate-800">
                      {summary.hasData ? `${summary.finalAvg}%` : '—'}
                    </td>
                    <td className="p-3 text-center">
                      <span className={`inline-block w-8 py-1 rounded-xl text-xs font-extrabold border ${
                        summary.hasData ? getScoreColor(summary.finalAvg) : 'bg-slate-100 text-slate-400 border-slate-200'
                      }`}>
                        {summary.letter}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => exportStudentReportPDF(student)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-700 text-xs font-bold transition-all"
                        title="Download Student Report Card PDF"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        PDF
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Assignment / Exam Modal */}
      {showAddCol && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setShowAddCol(false)}
        >
          <form
            onSubmit={handleAddColumn}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 space-y-4 animate-slide-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">Add Assignment / Exam</h3>
              <button
                type="button"
                onClick={() => setShowAddCol(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Title</label>
              <input
                type="text"
                required
                value={colTitle}
                onChange={(e) => setColTitle(e.target.value)}
                placeholder="e.g., Unit 3 Quiz"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Max Score</label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={colMax}
                  onChange={(e) => setColMax(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Weight (%)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={colWeight}
                  onChange={(e) => setColWeight(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddCol(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary text-sm flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                Create Column
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
