import { useState, useRef } from 'react';
import {
  ClipboardCheck,
  Plus,
  Trash2,
  FileText,
  Upload,
  Eye,
  X,
  Check,
  Clock,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { savePdfFile, getPdfBlobUrl, deletePdfFile } from '../utils/pdfDb';
import { sanitizeExternalUrl } from '../utils/validation';

const CATEGORIES = ['Homework', 'Quiz', 'Project', 'Exam'];

export default function AssignmentsHub({
  students,
  assignments,
  onSaveAssignment,
  onDeleteAssignment,
  onGradeAndSync,
}) {
  const [selectedAssignId, setSelectedAssignId] = useState(assignments[0]?.id || '');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All'); // All | Submitted | Pending | Late
  const [gradingStudent, setGradingStudent] = useState(null);
  const [gradeScore, setGradeScore] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');
  const [viewerPdf, setViewerPdf] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    category: 'Homework',
    instructions: '',
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    maxPoints: 100,
    weight: 15,
    attachment: null,
  });

  const activeAssignment =
    assignments.find(a => a.id === selectedAssignId) || assignments[0] || null;

  const handleAttachPdf = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const meta = await savePdfFile(file);
      setForm(prev => ({ ...prev, attachment: meta }));
    } catch (err) {
      alert('PDF upload failed: ' + err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const newAssign = {
      id: `assign-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      instructions: form.instructions.trim(),
      dueDate: form.dueDate,
      maxPoints: Number(form.maxPoints) || 100,
      weight: Number(form.weight) || 15,
      attachment: form.attachment,
      submissions: {},
      createdAt: new Date().toISOString(),
    };
    await onSaveAssignment(newAssign);
    setSelectedAssignId(newAssign.id);
    setForm({
      title: '',
      category: 'Homework',
      instructions: '',
      dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      maxPoints: 100,
      weight: 15,
      attachment: null,
    });
    setShowCreateModal(false);
  };

  const openGradingDrawer = (student) => {
    const sub = activeAssignment?.submissions?.[student.id];
    setGradingStudent(student);
    setGradeScore(sub?.score !== undefined ? String(sub.score) : '');
    setGradeFeedback(sub?.feedback || '');
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!activeAssignment || !gradingStudent || gradeScore === '') return;
    await onGradeAndSync(
      activeAssignment.id,
      gradingStudent.id,
      Number(gradeScore),
      gradeFeedback
    );
    setGradingStudent(null);
  };

  const openPdf = async (attId) => {
    const res = await getPdfBlobUrl(attId);
    if (!res) {
      alert('PDF file not found.');
      return;
    }
    setViewerPdf(res);
  };

  const closePdf = () => {
    if (viewerPdf?.url) URL.revokeObjectURL(viewerPdf.url);
    setViewerPdf(null);
  };

  const getStudentStatus = (studentId) => {
    const sub = activeAssignment?.submissions?.[studentId];
    if (!sub) return 'Pending';
    return sub.status || 'Submitted';
  };

  const counts = { Submitted: 0, Late: 0, Pending: 0 };
  if (activeAssignment) {
    students.forEach(s => {
      const st = getStudentStatus(s.id);
      counts[st] = (counts[st] || 0) + 1;
    });
  }

  const filteredStudents = students.filter(s => {
    if (statusFilter === 'All') return true;
    return getStudentStatus(s.id) === statusFilter;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-primary-500" />
            Assignments Hub
          </h2>
          <p className="text-sm text-slate-500">
            Create assignments, track student submissions, and sync grades directly to the Gradebook
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary text-sm flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Create Assignment
        </button>
      </div>

      {/* Assignment Selector Pills */}
      {assignments.length === 0 ? (
        <div className="glass-card p-10 text-center">
          <p className="text-slate-400">No assignments yet. Click &ldquo;Create Assignment&rdquo; to start!</p>
        </div>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {assignments.map(a => {
              const active = activeAssignment?.id === a.id;
              return (
                <button
                  key={a.id}
                  onClick={() => setSelectedAssignId(a.id)}
                  className={`flex-shrink-0 px-4 py-2.5 rounded-2xl text-left border transition-all ${
                    active
                      ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-primary-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      active ? 'bg-white/20 text-white' : 'bg-primary-50 text-primary-700'
                    }`}>
                      {a.category}
                    </span>
                    <span className="text-xs font-bold">{a.title}</span>
                  </div>
                  <p className={`text-[10px] mt-1 ${active ? 'text-indigo-100' : 'text-slate-400'}`}>
                    Due {a.dueDate} • {a.maxPoints} pts
                  </p>
                </button>
              );
            })}
          </div>

          {activeAssignment && (
            <div className="space-y-4">
              {/* Active Assignment Details Card */}
              <div className="glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700">
                      {activeAssignment.category}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">
                      Due: {activeAssignment.dueDate} • Max: {activeAssignment.maxPoints} pts • Weight: {activeAssignment.weight}%
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-800">{activeAssignment.title}</h3>
                  <p className="text-sm text-slate-600">{activeAssignment.instructions || 'No extra instructions provided.'}</p>
                  {activeAssignment.attachment && (
                    <button
                      onClick={() => openPdf(activeAssignment.attachment.id)}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Open Worksheet PDF: {activeAssignment.attachment.name}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (window.confirm('Delete this assignment?')) {
                        onDeleteAssignment(activeAssignment.id);
                      }
                    }}
                    className="p-2.5 rounded-xl bg-coral-50 hover:bg-coral-100 text-coral-600"
                    title="Delete Assignment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Submission Filter Bar */}
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'All', label: `All (${students.length})` },
                  { key: 'Submitted', label: `Submitted (${counts.Submitted})` },
                  { key: 'Late', label: `Late (${counts.Late})` },
                  { key: 'Pending', label: `Pending (${counts.Pending})` },
                ].map(f => (
                  <button
                    key={f.key}
                    onClick={() => setStatusFilter(f.key)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      statusFilter === f.key
                        ? 'bg-primary-600 text-white shadow-sm'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* 30-Student Submission Tracker */}
              <div className="glass-card divide-y divide-slate-100 overflow-hidden">
                {filteredStudents.map(student => {
                  const sub = activeAssignment.submissions?.[student.id];
                  const status = getStudentStatus(student.id);
                  const isGraded = sub?.score !== undefined;

                  return (
                    <div
                      key={student.id}
                      className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{student.avatar}</span>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{student.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {status === 'Submitted' && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3 h-3" /> Submitted
                              </span>
                            )}
                            {status === 'Late' && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                                <Clock className="w-3 h-3" /> Late
                              </span>
                            )}
                            {status === 'Pending' && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                <AlertCircle className="w-3 h-3" /> Pending
                              </span>
                            )}
                            {isGraded && (
                              <span className="text-xs font-extrabold text-primary-700">
                                Score: {sub.score}/{activeAssignment.maxPoints}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => openGradingDrawer(student)}
                        className="btn-primary text-xs px-4 py-2 self-start sm:self-center"
                      >
                        {isGraded ? 'Edit Grade' : 'Review & Grade'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {/* Create Assignment Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setShowCreateModal(false)}
        >
          <form
            onSubmit={handleCreateAssignment}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-slide-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">Create Assignment</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Assignment Title</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Chapter 4 Vocabulary Quiz"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Due Date</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Max Points</label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={form.maxPoints}
                  onChange={(e) => setForm({ ...form, maxPoints: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Gradebook Weight (%)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Instructions</label>
              <textarea
                rows={3}
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                placeholder="Write instructions for students..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 truncate">
                {form.attachment ? `Attached: ${form.attachment.name}` : 'Optional PDF Worksheet'}
              </span>
              <div className="flex items-center gap-2">
                {form.attachment && (
                  <button
                    type="button"
                    onClick={async () => {
                      await deletePdfFile(form.attachment.id);
                      setForm(prev => ({ ...prev, attachment: null }));
                    }}
                    className="text-coral-500 text-xs font-bold"
                  >
                    Remove
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="text-xs font-bold text-primary-600 bg-white border border-primary-200 px-3 py-1.5 rounded-xl flex items-center gap-1"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? 'Uploading...' : 'Attach PDF'}
                </button>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleAttachPdf}
                className="hidden"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary text-sm flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                Publish Assignment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Inline Grading Drawer */}
      {gradingStudent && activeAssignment && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm animate-fade-in"
          onClick={() => setGradingStudent(null)}
        >
          <form
            onSubmit={handleSaveGrade}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto animate-slide-up"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{gradingStudent.avatar}</span>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-800">{gradingStudent.name}</h3>
                    <p className="text-xs text-slate-500">{activeAssignment.title}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGradingStudent(null)}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Student Submission Preview */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-xs font-bold text-slate-500 uppercase">Student Submission</p>
                {activeAssignment.submissions?.[gradingStudent.id] ? (
                  <>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap">
                      {activeAssignment.submissions[gradingStudent.id].text || 'No written text submitted.'}
                    </p>
                    {sanitizeExternalUrl(activeAssignment.submissions[gradingStudent.id].link) && (
                      <a
                        href={sanitizeExternalUrl(activeAssignment.submissions[gradingStudent.id].link)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {activeAssignment.submissions[gradingStudent.id].link}
                      </a>
                    )}
                    {activeAssignment.submissions[gradingStudent.id].fileName && (
                      <p className="text-xs font-semibold text-emerald-700">
                        📎 File: {activeAssignment.submissions[gradingStudent.id].fileName}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-sm text-slate-400 italic">No submission uploaded yet.</p>
                )}
              </div>

              {/* Score & Feedback */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Score (out of {activeAssignment.maxPoints})
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  max={activeAssignment.maxPoints * 1.2}
                  value={gradeScore}
                  onChange={(e) => setGradeScore(e.target.value)}
                  placeholder={`0 - ${activeAssignment.maxPoints}`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-base font-bold focus:outline-none focus:ring-2 focus:ring-primary-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Teacher Feedback</label>
                <textarea
                  rows={4}
                  value={gradeFeedback}
                  onChange={(e) => setGradeFeedback(e.target.value)}
                  placeholder="Write encouraging and constructive feedback..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex gap-2">
              <button
                type="button"
                onClick={() => setGradingStudent(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100"
              >
                Cancel
              </button>
              <button type="submit" className="flex-1 btn-success text-sm font-bold">
                Save &amp; Sync to Gradebook
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {viewerPdf && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={closePdf}
        >
          <div
            className="w-full max-w-5xl h-[88vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50">
              <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-primary-600" />
                {viewerPdf.name}
              </span>
              <button onClick={closePdf} className="p-2 rounded-xl hover:bg-slate-200 text-slate-500">
                <X className="w-5 h-5" />
              </button>
            </div>
            <iframe src={viewerPdf.url} title={viewerPdf.name} className="w-full flex-1 border-0" />
          </div>
        </div>
      )}
    </div>
  );
}
