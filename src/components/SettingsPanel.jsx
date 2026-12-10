import { useRef, useState } from 'react';
import { Settings, Download, Upload, Info, Users, X, Check, Cloud, HardDrive, ShieldCheck } from 'lucide-react';
import { CLOUD_CONFIG } from '../services/classroomApi';
import {
  isFirebaseConfigured,
  getAuthorizedTeacherEmail,
  setAuthorizedTeacherEmail,
} from '../config/firebase';

export default function SettingsPanel({
  students,
  snapshots,
  onExport,
  onImport,
  onBulkImportStudents,
}) {
  const fileRef = useRef(null);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [teacherEmailInput, setTeacherEmailInput] = useState(() => getAuthorizedTeacherEmail());
  const [emailSaved, setEmailSaved] = useState(false);

  const handleSaveTeacherEmail = (e) => {
    e.preventDefault();
    if (!teacherEmailInput.trim()) return;
    setAuthorizedTeacherEmail(teacherEmailInput);
    setEmailSaved(true);
    setTimeout(() => setEmailSaved(false), 2500);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onImport(file);
      e.target.value = '';
    }
  };

  const openBulkModal = () => {
    setBulkText(students.map(s => s.name).join('\n'));
    setShowBulkModal(true);
  };

  const handleBulkSave = () => {
    const names = bulkText.split('\n').map(n => n.trim()).filter(Boolean);
    if (names.length === 0) return;
    onBulkImportStudents(names);
    setShowBulkModal(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center gap-2">
          <Settings className="w-6 h-6 text-primary-500" />
          Classroom Settings
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage your 30-student roster, backups, and storage
        </p>
      </div>

      {/* Authorized Teacher & Auth Status */}
      <div className="glass-card p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary-500" />
            Teacher Role &amp; Authentication
          </h3>
          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
            isFirebaseConfigured ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}>
            {isFirebaseConfigured ? 'Firebase Live Auth' : 'Local Auth Fallback'}
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Only this email is granted full Teacher Portal access (Mahammad&apos;s Class). All other Google/Email accounts are routed strictly to the Student Portal.
        </p>
        <form onSubmit={handleSaveTeacherEmail} className="flex gap-2">
          <input
            type="email"
            required
            value={teacherEmailInput}
            onChange={(e) => setTeacherEmailInput(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
          />
          <button type="submit" className="btn-primary text-xs px-4">
            {emailSaved ? 'Saved!' : 'Update Email'}
          </button>
        </form>
      </div>

      {/* Bulk Edit / Import 30 Students */}
      <div className="glass-card p-6 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-500" />
              Bulk Edit / Import Students ({students.length})
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              Paste up to 30+ student names line-by-line to update your entire class roster in 1 click.
            </p>
          </div>
        </div>
        <button
          onClick={openBulkModal}
          className="btn-success text-sm flex items-center gap-2"
        >
          <Users className="w-4 h-4" />
          Bulk Edit / Import 30 Students
        </button>
      </div>

      {/* Backup & Restore */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-bold text-slate-700 flex items-center gap-2">
          <Info className="w-4 h-4 text-primary-400" />
          Backup &amp; Restore
        </h3>
        <p className="text-sm text-slate-500">
          Export your full classroom state as a JSON file, or import a saved backup. Automatic daily snapshots are also saved locally ({snapshots.length} day{snapshots.length === 1 ? '' : 's'} cached).
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={onExport}
            className="flex items-center justify-center gap-2 p-4 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-700 font-semibold transition-all hover:scale-[1.02] active:scale-95 border border-primary-200"
          >
            <Download className="w-5 h-5" />
            Export JSON Backup
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center justify-center gap-2 p-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold transition-all hover:scale-[1.02] active:scale-95 border border-emerald-200"
          >
            <Upload className="w-5 h-5" />
            Import JSON Backup
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>

      {/* Storage / Cloud Status */}
      <div className="glass-card p-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {CLOUD_CONFIG.isCloudEnabled ? (
            <Cloud className="w-6 h-6 text-emerald-500" />
          ) : (
            <HardDrive className="w-6 h-6 text-primary-500" />
          )}
          <div>
            <p className="text-sm font-bold text-slate-800">
              {CLOUD_CONFIG.isCloudEnabled ? 'Cloud Sync Active' : 'Local Storage Mode (Offline Ready)'}
            </p>
            <p className="text-xs text-slate-500">
              {CLOUD_CONFIG.isCloudEnabled
                ? 'Connected via environment variables'
                : 'Ready for Supabase/Firebase via VITE_SUPABASE_URL'}
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">
          Active
        </span>
      </div>

      {/* Bulk Import Modal */}
      {showBulkModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setShowBulkModal(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 space-y-4 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-800">
                Bulk Edit / Import Students
              </h3>
              <button
                onClick={() => setShowBulkModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Enter one student name per line. Saving replaces the current roster with these students (starting at 0 pts, Level 1 Rookie).
            </p>
            <textarea
              rows={12}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="Aiden Carter&#10;Bella Martinez&#10;..."
              className="w-full p-3.5 rounded-2xl border border-slate-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">
                {bulkText.split('\n').filter(n => n.trim()).length} students detected
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowBulkModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkSave}
                  className="btn-primary text-sm flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Save Roster
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
