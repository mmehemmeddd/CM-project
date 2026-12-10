import { useState } from 'react';
import {
  Home,
  ClipboardCheck,
  BookCheck,
  CalendarCheck,
  Flame,
  Eye,
  Send,
  CheckCircle2,
  X,
  FileText,
  Megaphone,
  User,
  BookOpen,
  Video,
  Check,
  Search,
} from 'lucide-react';
import { getLevelInfo, getStudentBadges } from '../utils/badges';
import { computeStudentAttendancePct } from '../services/classroomApi';
import { getPdfBlobUrl } from '../utils/pdfDb';
import { getLetterGrade } from './Gradebook';
import { avatarOptions } from '../data/defaults';
import { sanitizeExternalUrl } from '../utils/validation';

const STUDENT_TABS = [
  { id: 'overview', label: 'My Home', icon: Home },
  { id: 'lessons', label: 'Lessons', icon: BookOpen },
  { id: 'assignments', label: 'Assignments', icon: ClipboardCheck },
  { id: 'grades', label: 'My Grades', icon: BookCheck },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function StudentPortal({
  student,
  userEmail,
  rules,
  routines,
  announcements = [],
  lessons = [],
  completedLessonIds = [],
  assignments = [],
  gradebook,
  attendance,
  onToggleLessonComplete,
  onSubmitAssignment,
  onUpdateAvatar,
}) {
  const [tab, setTab] = useState('overview');
  const [lessonFilter, setLessonFilter] = useState('all'); // all | in_progress | completed
  const [lessonSearch, setLessonSearch] = useState('');
  const [activeAssign, setActiveAssign] = useState(null);
  const [subText, setSubText] = useState('');
  const [subLink, setSubLink] = useState('');
  const [subFileName, setSubFileName] = useState('');
  const [viewerPdf, setViewerPdf] = useState(null);

  if (!student) {
    return (
      <div className="glass-card p-10 text-center">
        <p className="text-slate-500">Student profile not found.</p>
      </div>
    );
  }

  const { current: level, next, progressPct, ptsToNext } = getLevelInfo(student.points);
  const badges = getStudentBadges(student);
  const attPct = computeStudentAttendancePct(attendance, student.id);

  // Attendance breakdown
  const attBreakdown = { P: 0, L: 0, A: 0, E: 0 };
  const attRecords = Object.entries(attendance || {})
    .filter(([, recs]) => recs[student.id])
    .map(([date, recs]) => {
      const r = recs[student.id];
      if (attBreakdown[r.status] !== undefined) attBreakdown[r.status] += 1;
      return { date, ...r };
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const openSubmitModal = (a) => {
    const existing = a.submissions?.[student.id];
    setActiveAssign(a);
    setSubText(existing?.text || '');
    setSubLink(existing?.link || '');
    setSubFileName(existing?.fileName || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeAssign) return;
    await onSubmitAssignment(activeAssign.id, student.id, {
      text: subText,
      link: subLink,
      fileName: subFileName,
    });
    setActiveAssign(null);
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

  return (
    <div className="space-y-5 pb-16">
      {/* Student Sub-Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {STUDENT_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all flex-shrink-0 ${
              tab === id
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-5">
          {/* Class Announcements */}
          {announcements.length > 0 && (
            <div className="glass-card p-4 bg-gradient-to-r from-primary-50/80 via-white to-amber-50/60 border-primary-100 space-y-2">
              <div className="flex items-center gap-2 text-primary-700 font-extrabold text-sm">
                <Megaphone className="w-4 h-4 text-primary-600" />
                <span>Class Announcements</span>
              </div>
              {announcements.slice(0, 3).map(a => (
                <div key={a.id} className="px-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-100">
                  <p className="text-sm font-semibold text-slate-800">{a.text}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {a.author} • {new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Student Hero Stats */}
          <div className="glass-card p-6 bg-gradient-to-br from-emerald-50 via-white to-primary-50 border-emerald-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="text-5xl">{student.avatar}</span>
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-800">{student.name}</h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${level.color}`}>
                      {level.emoji} Lv{level.level} {level.name}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      {student.streak || 0} Streak
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                      {attPct}% Attendance
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-3xl font-extrabold text-primary-600">{student.points} XP</p>
                <p className="text-xs text-slate-500">
                  {next ? `${ptsToNext} pts to Lv${next.level} ${next.name}` : 'Max Rank!'}
                </p>
              </div>
            </div>

            <div className="mt-4 h-2.5 bg-slate-200/70 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-primary-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {badges.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {badges.map(b => (
                  <span key={b.id} className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-white border border-amber-200 text-amber-800 shadow-sm">
                    <span>{b.emoji}</span>
                    <span>{b.name}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Class Rules & Daily Routines (Read-only for Students) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card p-5">
              <h3 className="text-base font-extrabold text-slate-800 mb-3">Class Rules</h3>
              <div className="space-y-2">
                {rules.map(r => (
                  <div key={r.id} className={`flex items-center gap-3 p-3 rounded-xl ${r.color}`}>
                    <span className="text-2xl">{r.icon}</span>
                    <span className="text-sm font-bold">{r.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="text-base font-extrabold text-slate-800 mb-3">Today&apos;s Routines</h3>
              <div className="space-y-2">
                {routines.map(rt => (
                  <div
                    key={rt.id}
                    className={`flex items-center gap-3 p-3 rounded-xl border ${
                      rt.done ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span className="text-xl">{rt.icon}</span>
                    <span className={`text-sm font-bold flex-1 ${rt.done ? 'line-through opacity-60' : ''}`}>
                      {rt.text}
                    </span>
                    {rt.done && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Point History */}
          <div className="glass-card p-5">
            <h3 className="text-base font-extrabold text-slate-800 mb-3">My Recent Point History</h3>
            {(!student.history || student.history.length === 0) ? (
              <p className="text-sm text-slate-400">No point events yet.</p>
            ) : (
              <div className="space-y-2">
                {[...student.history].reverse().slice(0, 10).map((h, i) => (
                  <div key={i} className={`flex items-center justify-between p-2.5 rounded-xl text-sm ${
                    h.points > 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-coral-50 text-coral-800'
                  }`}>
                    <span className="font-medium">{h.reason}</span>
                    <span className="font-extrabold">{h.points > 0 ? '+' : ''}{h.points} pts</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'lessons' && (() => {
        const publishedLessons = lessons.filter(l => l.published !== false);
        const completedCount = publishedLessons.filter(l => completedLessonIds.includes(l.id)).length;
        const progressPctLessons = publishedLessons.length > 0
          ? Math.round((completedCount / publishedLessons.length) * 100)
          : 0;
        const filteredLessons = publishedLessons.filter(l => {
          const matchesSearch =
            l.topic.toLowerCase().includes(lessonSearch.toLowerCase()) ||
            (l.grade || '').toLowerCase().includes(lessonSearch.toLowerCase());
          const isDone = completedLessonIds.includes(l.id);
          if (lessonFilter === 'completed') return matchesSearch && isDone;
          if (lessonFilter === 'in_progress') return matchesSearch && !isDone;
          return matchesSearch;
        });

        return (
          <div className="space-y-4">
            {/* Lesson Progress Banner */}
            <div className="glass-card p-4 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700">Lesson Completion Progress</span>
                <span className="text-emerald-600">{completedCount} / {publishedLessons.length} ({progressPctLessons}%)</span>
              </div>
              <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
                  style={{ width: `${progressPctLessons}%` }}
                />
              </div>
            </div>

            {/* Filter & Search */}
            <div className="glass-card p-3 flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
              <div className="flex items-center gap-2 flex-1">
                <Search className="w-4 h-4 text-slate-400 ml-1" />
                <input
                  type="text"
                  value={lessonSearch}
                  onChange={(e) => setLessonSearch(e.target.value)}
                  placeholder="Search lessons..."
                  className="flex-1 bg-transparent text-sm focus:outline-none"
                />
              </div>
              <div className="flex gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'in_progress', label: 'In Progress' },
                  { id: 'completed', label: 'Completed' },
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setLessonFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      lessonFilter === f.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Empty State or Lesson Cards */}
            {filteredLessons.length === 0 ? (
              <div className="glass-card p-12 text-center space-y-2">
                <div className="text-5xl">📖</div>
                <p className="text-base font-bold text-slate-700">No lessons published yet</p>
                <p className="text-xs text-slate-400">
                  Check back soon when Mahammad&apos;s Class publishes new lessons.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLessons.map(l => {
                  const isDone = completedLessonIds.includes(l.id);
                  return (
                    <div
                      key={l.id}
                      className={`glass-card p-5 flex flex-col justify-between gap-4 border ${
                        isDone ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-100'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700">
                            {l.date} • {l.grade}
                          </span>
                          {isDone && (
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              ✓ Completed
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-extrabold text-slate-800">{l.topic}</h3>
                        <p className="text-xs text-slate-600">
                          <strong className="text-slate-800">Objectives:</strong> {l.objectives || '—'}
                        </p>
                        {l.readingMaterial && (
                          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700">
                            <p className="font-bold text-slate-800 mb-0.5">Reading Material</p>
                            <p>{l.readingMaterial}</p>
                          </div>
                        )}
                        {l.homework && (
                          <p className="text-xs text-slate-600">
                            <strong className="text-slate-800">Homework:</strong> {l.homework}
                          </p>
                        )}
                        {sanitizeExternalUrl(l.videoUrl) && (
                          <a
                            href={sanitizeExternalUrl(l.videoUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-50 text-primary-700 text-xs font-bold hover:bg-primary-100"
                          >
                            <Video className="w-3.5 h-3.5" />
                            Watch Video / Resource
                          </a>
                        )}
                        {l.attachments?.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {l.attachments.map(att => (
                              <button
                                key={att.id}
                                onClick={() => openPdf(att.id)}
                                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold"
                              >
                                <span className="flex items-center gap-2 truncate">
                                  <FileText className="w-4 h-4 text-amber-600 flex-shrink-0" />
                                  <span className="truncate">{att.name}</span>
                                </span>
                                <span className="flex items-center gap-1 font-bold">
                                  <Eye className="w-3.5 h-3.5" /> Open PDF
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => onToggleLessonComplete && onToggleLessonComplete(l.id)}
                        className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                          isDone
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-primary-600 hover:bg-primary-700 text-white shadow-sm'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        {isDone ? 'Completed' : 'Mark as Completed'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })()}

      {tab === 'assignments' && (
        <div className="space-y-3">
          {assignments.length === 0 ? (
            <div className="glass-card p-12 text-center space-y-2">
              <div className="text-5xl">📝</div>
              <p className="text-base font-bold text-slate-700">No assignments posted yet</p>
              <p className="text-xs text-slate-400">Your upcoming homework and quizzes will appear here.</p>
            </div>
          ) : (
          assignments.map(a => {
            const sub = a.submissions?.[student.id];
            return (
              <div key={a.id} className="glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700">
                      {a.category}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">
                      Due {a.dueDate} • {a.maxPoints} pts
                    </span>
                    {sub && (
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        {sub.status}
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-extrabold text-slate-800">{a.title}</h3>
                  <p className="text-sm text-slate-600">{a.instructions}</p>
                  {sub?.score !== undefined && (
                    <p className="text-xs font-bold text-primary-700 pt-1">
                      Grade: {sub.score}/{a.maxPoints} {sub.feedback ? `— "${sub.feedback}"` : ''}
                    </p>
                  )}
                  {a.attachment && (
                    <button
                      onClick={() => openPdf(a.attachment.id)}
                      className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold"
                    >
                      <Eye className="w-3.5 h-3.5" /> View PDF: {a.attachment.name}
                    </button>
                  )}
                </div>

                <button onClick={() => openSubmitModal(a)} className="btn-primary text-xs flex items-center gap-1.5 self-start sm:self-center">
                  <Send className="w-3.5 h-3.5" />
                  {sub ? 'Update Submission' : 'Submit Work'}
                </button>
              </div>
            );
          })
          )}
        </div>
      )}

      {tab === 'grades' && (
        <div className="glass-card p-5 space-y-3">
          <h3 className="text-base font-extrabold text-slate-800">My Grades &amp; Teacher Feedback</h3>
          <div className="divide-y divide-slate-100">
            {(gradebook?.columns || []).map(col => {
              const score = gradebook?.scores?.[student.id]?.[col.id];
              const fb = gradebook?.feedback?.[student.id]?.[col.id];
              const pct = score !== undefined && score !== '' ? Math.round((Number(score) / col.maxScore) * 100) : null;
              return (
                <div key={col.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{col.title}</p>
                    <p className="text-xs text-slate-400">Weight: {col.weight}% • Max: {col.maxScore}</p>
                    {fb && <p className="text-xs text-primary-600 mt-0.5 italic">&ldquo;{fb}&rdquo;</p>}
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-slate-800">
                      {score !== undefined && score !== '' ? `${score}/${col.maxScore}` : 'Pending'}
                    </span>
                    {pct !== null && (
                      <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded-lg bg-primary-50 text-primary-700">
                        {pct}% ({getLetterGrade(pct)})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="glass-card p-4 text-center">
              <p className="text-xs font-bold text-emerald-600">Present</p>
              <p className="text-2xl font-extrabold text-emerald-700">{attBreakdown.P}</p>
            </div>
            <div className="glass-card p-4 text-center">
              <p className="text-xs font-bold text-amber-600">Late</p>
              <p className="text-2xl font-extrabold text-amber-700">{attBreakdown.L}</p>
            </div>
            <div className="glass-card p-4 text-center">
              <p className="text-xs font-bold text-coral-600">Absent</p>
              <p className="text-2xl font-extrabold text-coral-700">{attBreakdown.A}</p>
            </div>
            <div className="glass-card p-4 text-center">
              <p className="text-xs font-bold text-blue-600">Excused</p>
              <p className="text-2xl font-extrabold text-blue-700">{attBreakdown.E}</p>
            </div>
          </div>

          <div className="glass-card p-5">
            <h3 className="text-base font-extrabold text-slate-800 mb-3">Attendance History ({attPct}%)</h3>
            {attRecords.length === 0 ? (
              <p className="text-sm text-slate-400">No attendance records logged yet.</p>
            ) : (
              <div className="space-y-2">
                {attRecords.map(r => (
                  <div key={r.date} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-sm">
                    <span className="font-semibold text-slate-700">{r.date}</span>
                    <div className="flex items-center gap-2">
                      {r.note && <span className="text-xs text-slate-500">{r.note}</span>}
                      <span className="font-extrabold px-2.5 py-0.5 rounded-lg bg-white border border-slate-200">{r.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <div className="glass-card p-6 max-w-xl mx-auto space-y-5">
          <div className="flex items-center gap-4">
            <span className="text-6xl">{student.avatar}</span>
            <div>
              <h3 className="text-xl font-extrabold text-slate-800">{student.name}</h3>
              <p className="text-xs text-slate-500">{userEmail || student.linkedEmail || 'Student Account'}</p>
              <p className="text-xs font-bold text-primary-600 mt-1">
                {student.points} XP • {level.emoji} Lv{level.level} {level.name} • {attPct}% Attendance
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-slate-600 mb-2">Choose Your Avatar</p>
            <div className="flex flex-wrap gap-2">
              {avatarOptions.map(av => (
                <button
                  key={av}
                  onClick={() => onUpdateAvatar && onUpdateAvatar(student.id, av)}
                  className={`w-11 h-11 rounded-2xl text-2xl flex items-center justify-center transition-all ${
                    student.avatar === av
                      ? 'bg-primary-100 ring-2 ring-primary-500 scale-110'
                      : 'bg-slate-50 hover:bg-slate-100'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Submit Assignment Modal */}
      {activeAssign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
          onClick={() => setActiveAssign(null)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">Submit: {activeAssign.title}</h3>
              <button type="button" onClick={() => setActiveAssign(null)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Written Response</label>
              <textarea
                rows={4}
                required
                value={subText}
                onChange={(e) => setSubText(e.target.value)}
                placeholder="Type your answer or notes..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Optional Link (Google Doc / Drive)</label>
              <input
                type="url"
                value={subLink}
                onChange={(e) => setSubLink(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Optional File Attachment</label>
              <input
                type="file"
                onChange={(e) => setSubFileName(e.target.files?.[0]?.name || '')}
                className="text-xs text-slate-500"
              />
              {subFileName && <p className="text-xs text-emerald-700 font-semibold mt-1">Selected: {subFileName}</p>}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActiveAssign(null)} className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100">
                Cancel
              </button>
              <button type="submit" className="btn-success text-sm font-bold">
                Submit Assignment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* PDF Viewer */}
      {viewerPdf && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={closePdf}>
          <div className="w-full max-w-5xl h-[88vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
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
