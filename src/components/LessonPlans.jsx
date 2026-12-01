import { useState, useRef } from 'react';
import {
  FileText,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Eye,
  Download,
  X,
  Check,
  BookOpen,
  Calendar,
  ArrowUp,
  ArrowDown,
  Globe,
  EyeOff,
  Video,
} from 'lucide-react';
import jsPDF from 'jspdf';
import { savePdfFile, getPdfBlobUrl, deletePdfFile } from '../utils/pdfDb';
import { sanitizeExternalUrl } from '../utils/validation';

export default function LessonPlans({
  lessons,
  rules,
  onSaveLesson,
  onReorderLessons,
  onDeleteLesson,
  teacherName,
}) {
  const [showEditor, setShowEditor] = useState(false);
  const [editingPlan, setEditingPlan] = useState(null);
  const [viewerPdf, setViewerPdf] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    id: '',
    order: 0,
    published: true,
    topic: '',
    grade: 'Grade 5',
    date: new Date().toISOString().slice(0, 10),
    objectives: '',
    readingMaterial: '',
    videoUrl: '',
    warmUp: '',
    mainActivity: '',
    homework: '',
    linkedRules: [],
    attachments: [],
  });

  const openNewEditor = () => {
    setEditingPlan(null);
    setForm({
      id: `lp-${Date.now()}`,
      order: lessons.length,
      published: true,
      topic: '',
      grade: 'Grade 5',
      date: new Date().toISOString().slice(0, 10),
      objectives: '',
      readingMaterial: '',
      videoUrl: '',
      warmUp: '',
      mainActivity: '',
      homework: '',
      linkedRules: [],
      attachments: [],
    });
    setShowEditor(true);
  };

  const openEditEditor = (plan) => {
    setEditingPlan(plan);
    setForm({
      published: true,
      readingMaterial: '',
      videoUrl: '',
      ...plan,
      attachments: plan.attachments || [],
      linkedRules: plan.linkedRules || [],
    });
    setShowEditor(true);
  };

  const toggleRuleLink = (ruleText) => {
    setForm(prev => ({
      ...prev,
      linkedRules: prev.linkedRules.includes(ruleText)
        ? prev.linkedRules.filter(r => r !== ruleText)
        : [...prev.linkedRules, ruleText],
    }));
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const meta = await savePdfFile(file);
      setForm(prev => ({
        ...prev,
        attachments: [...prev.attachments, meta],
      }));
    } catch (err) {
      alert('Failed to store PDF: ' + err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveAttachment = async (attId) => {
    await deletePdfFile(attId);
    setForm(prev => ({
      ...prev,
      attachments: prev.attachments.filter(a => a.id !== attId),
    }));
  };

  const handleOpenPdfViewer = async (attId) => {
    const res = await getPdfBlobUrl(attId);
    if (!res) {
      alert('PDF file not found in local IndexedDB storage.');
      return;
    }
    setViewerPdf(res);
  };

  const closePdfViewer = () => {
    if (viewerPdf?.url) URL.revokeObjectURL(viewerPdf.url);
    setViewerPdf(null);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.topic.trim()) return;
    onSaveLesson({ ...form, topic: form.topic.trim() });
    setShowEditor(false);
  };

  const togglePublish = (plan) => {
    onSaveLesson({ ...plan, published: plan.published === false });
  };

  const moveLesson = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= lessons.length) return;
    const copy = [...lessons];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    onReorderLessons(copy);
  };

  const downloadLessonPlanPDF = (plan) => {
    const doc = new jsPDF();
    doc.setFillColor(79, 70, 229);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text('ClassPulse — Lesson Plan', 14, 14);
    doc.setFontSize(10);
    doc.text(`Teacher: ${teacherName}  |  ${plan.grade}  |  Date: ${plan.date}`, 14, 23);

    doc.setTextColor(30, 41, 59);
    let y = 42;
    const addSection = (title, body) => {
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.setTextColor(79, 70, 229);
      doc.text(title, 14, y);
      y += 6;
      doc.setFont(undefined, 'normal');
      doc.setTextColor(51, 65, 85);
      doc.setFontSize(10);
      const lines = doc.splitTextToSize(body || '—', 180);
      doc.text(lines, 14, y);
      y += lines.length * 5 + 6;
    };

    addSection('Subject / Topic', plan.topic);
    addSection('Learning Objectives', plan.objectives);
    if (plan.readingMaterial) addSection('Reading Material', plan.readingMaterial);
    addSection('Warm-up Activity', plan.warmUp);
    addSection('Main Activity', plan.mainActivity);
    addSection('Homework', plan.homework);
    addSection('Linked Classroom Rules', (plan.linkedRules || []).join(', ') || 'None');

    doc.save(`${plan.topic.replace(/\s+/g, '-').toLowerCase()}-lesson-plan.pdf`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary-500" />
            Manage Lessons &amp; PDF Hub
          </h2>
          <p className="text-sm text-slate-500">
            Create, reorder, publish/unpublish lessons, and attach PDF worksheets or videos
          </p>
        </div>
        <button onClick={openNewEditor} className="btn-primary text-sm flex items-center gap-1.5 self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          New Lesson
        </button>
      </div>

      {/* Empty State */}
      {lessons.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-2">
          <div className="text-5xl">📚</div>
          <h3 className="text-lg font-extrabold text-slate-700">No lessons created yet</h3>
          <p className="text-sm text-slate-400">
            Click &ldquo;New Lesson&rdquo; to publish reading materials, videos, and PDFs for your students.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {lessons.map((plan, idx) => {
            const isPublished = plan.published !== false;
            return (
              <div
                key={plan.id}
                className={`glass-card p-5 flex flex-col justify-between gap-4 transition-all ${
                  !isPublished ? 'opacity-75 border-dashed border-slate-300' : ''
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700">
                          <Calendar className="w-3 h-3" /> {plan.date} • {plan.grade}
                        </span>
                        <button
                          onClick={() => togglePublish(plan)}
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full transition-all ${
                            isPublished
                              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                              : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                          }`}
                          title="Toggle visibility for students"
                        >
                          {isPublished ? <Globe className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          {isPublished ? 'Published' : 'Draft'}
                        </button>
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-800">{plan.topic}</h3>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => moveLesson(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 disabled:opacity-30"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveLesson(idx, 1)}
                        disabled={idx === lessons.length - 1}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 disabled:opacity-30"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openEditEditor(plan)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50"
                        title="Edit"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteLesson(plan.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-coral-600 hover:bg-coral-50"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600">
                    <p><strong className="text-slate-800">Objectives:</strong> {plan.objectives || '—'}</p>
                    {plan.readingMaterial && (
                      <p><strong className="text-slate-800">Reading Material:</strong> {plan.readingMaterial}</p>
                    )}
                    <p><strong className="text-slate-800">Warm-up:</strong> {plan.warmUp || '—'}</p>
                    <p><strong className="text-slate-800">Main Activity:</strong> {plan.mainActivity || '—'}</p>
                    <p><strong className="text-slate-800">Homework:</strong> {plan.homework || '—'}</p>
                  </div>

                  {sanitizeExternalUrl(plan.videoUrl) && (
                    <a
                      href={sanitizeExternalUrl(plan.videoUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 hover:underline"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Watch Video / Resource Link
                    </a>
                  )}

                  {plan.linkedRules?.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {plan.linkedRules.map(r => (
                        <span key={r} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          ✓ {r}
                        </span>
                      ))}
                    </div>
                  )}

                  {plan.attachments?.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <p className="text-[11px] font-bold text-slate-500">Attached PDFs:</p>
                      {plan.attachments.map(att => (
                        <button
                          key={att.id}
                          onClick={() => handleOpenPdfViewer(att.id)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold transition-all"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <FileText className="w-4 h-4 text-amber-600 flex-shrink-0" />
                            <span className="truncate">{att.name}</span>
                          </span>
                          <span className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                            <Eye className="w-3.5 h-3.5" /> View
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={() => downloadLessonPlanPDF(plan)}
                    className="flex items-center gap-1.5 text-xs font-bold text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-2 rounded-xl transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download Lesson Plan PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lesson Plan Editor Modal */}
      {showEditor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setShowEditor(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto space-y-4 animate-slide-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">
                {editingPlan ? 'Edit Lesson' : 'New Lesson'}
              </h3>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Subject / Topic</label>
                <input
                  type="text"
                  required
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  placeholder="e.g., Fractions & Real-World Ratios"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Grade / Subject Tag</label>
                <input
                  type="text"
                  value={form.grade}
                  onChange={(e) => setForm({ ...form, grade: e.target.value })}
                  placeholder="e.g., Grade 5 • Mathematics"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Video / Resource URL (Optional)</label>
                <input
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="https://youtube.com/..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Reading Material &amp; Notes</label>
              <textarea
                rows={3}
                value={form.readingMaterial}
                onChange={(e) => setForm({ ...form, readingMaterial: e.target.value })}
                placeholder="Key concepts, reading passage, or study summary for students..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Learning Objectives</label>
                <textarea
                  rows={2}
                  value={form.objectives}
                  onChange={(e) => setForm({ ...form, objectives: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Warm-up</label>
                <textarea
                  rows={2}
                  value={form.warmUp}
                  onChange={(e) => setForm({ ...form, warmUp: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Main Activity</label>
                <textarea
                  rows={2}
                  value={form.mainActivity}
                  onChange={(e) => setForm({ ...form, mainActivity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Homework</label>
                <textarea
                  rows={2}
                  value={form.homework}
                  onChange={(e) => setForm({ ...form, homework: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.published !== false}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="w-4 h-4 accent-emerald-600 rounded"
              />
              Publish immediately to Student Portal
            </label>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">Link Classroom Rules</label>
              <div className="flex flex-wrap gap-1.5">
                {rules.map(r => {
                  const active = form.linkedRules.includes(r.text);
                  return (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => toggleRuleLink(r.text)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border transition-all ${
                        active
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {r.icon} {r.text}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">PDF Worksheets / Slides</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex items-center gap-1.5 text-xs font-bold text-primary-600 bg-white border border-primary-200 hover:bg-primary-50 px-3 py-1.5 rounded-xl"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? 'Uploading...' : 'Attach PDF'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                />
              </div>
              {form.attachments.length > 0 && (
                <div className="space-y-1">
                  {form.attachments.map(att => (
                    <div key={att.id} className="flex items-center justify-between text-xs bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                      <span className="truncate font-medium text-slate-700">{att.name}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(att.id)}
                        className="text-coral-500 hover:text-coral-700 ml-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary text-sm flex items-center gap-1.5">
                <Check className="w-4 h-4" />
                Save Lesson
              </button>
            </div>
          </form>
        </div>
      )}

      {/* In-App PDF Viewer Modal */}
      {viewerPdf && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-6 animate-fade-in"
          onClick={closePdfViewer}
        >
          <div
            className="w-full max-w-5xl h-[88vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2 truncate">
                <FileText className="w-5 h-5 text-primary-600" />
                <span className="font-bold text-slate-800 text-sm truncate">{viewerPdf.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={viewerPdf.url}
                  download={viewerPdf.name}
                  className="text-xs font-bold text-primary-600 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-xl flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
                <button
                  onClick={closePdfViewer}
                  className="p-2 rounded-xl hover:bg-slate-200 text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <iframe src={viewerPdf.url} title={viewerPdf.name} className="w-full flex-1 border-0" />
          </div>
        </div>
      )}
    </div>
  );
}
