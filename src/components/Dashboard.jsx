import { useState } from 'react';
import { Megaphone, Plus, Trash2, Send } from 'lucide-react';
import RulesRoutines from './RulesRoutines';

/**
 * Clean, smartboard-ready Home Screen displaying Class Announcements,
 * Class Rules, and Daily Routines.
 */
export default function Dashboard({
  rules,
  routines,
  announcements = [],
  onAddAnnouncement,
  onDeleteAnnouncement,
  onAddRule,
  onEditRule,
  onRemoveRule,
  onToggleRoutine,
  onResetRoutines,
}) {
  const [showPost, setShowPost] = useState(false);
  const [annText, setAnnText] = useState('');

  const handlePost = (e) => {
    e.preventDefault();
    if (!annText.trim()) return;
    onAddAnnouncement(annText.trim());
    setAnnText('');
    setShowPost(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800">
            Classroom Board
          </h2>
          <p className="text-sm text-slate-500">
            Class Announcements, Rules &amp; Daily Routines
          </p>
        </div>
        <button
          onClick={() => setShowPost(!showPost)}
          className="btn-primary text-xs sm:text-sm flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Post Announcement
        </button>
      </div>

      {/* Class Announcements Banner */}
      {(showPost || announcements.length > 0) && (
        <div className="glass-card p-4 bg-gradient-to-r from-primary-50/80 via-white to-amber-50/60 border-primary-100 space-y-3">
          <div className="flex items-center gap-2 text-primary-700 font-extrabold text-sm">
            <Megaphone className="w-4 h-4 text-primary-600" />
            <span>Class Announcements</span>
          </div>

          {showPost && (
            <form onSubmit={handlePost} className="flex gap-2 animate-slide-up">
              <input
                type="text"
                required
                value={annText}
                onChange={(e) => setAnnText(e.target.value)}
                placeholder="Write a quick reminder or homework alert for students..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
              />
              <button type="submit" className="btn-primary text-xs flex items-center gap-1">
                <Send className="w-3.5 h-3.5" /> Post
              </button>
            </form>
          )}

          {announcements.length > 0 && (
            <div className="space-y-2">
              {announcements.slice(0, 3).map(a => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white/90 border border-slate-100 shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{a.text}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {a.author} • {new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteAnnouncement(a.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-coral-600 hover:bg-coral-50 flex-shrink-0"
                    title="Delete announcement"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <RulesRoutines
        rules={rules}
        routines={routines}
        onAddRule={onAddRule}
        onEditRule={onEditRule}
        onRemoveRule={onRemoveRule}
        onToggleRoutine={onToggleRoutine}
        onResetRoutines={onResetRoutines}
      />
    </div>
  );
}
