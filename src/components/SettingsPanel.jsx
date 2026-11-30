import { useRef } from 'react';
import { Settings, Download, Upload, Info } from 'lucide-react';

export default function SettingsPanel({ onExport, onImport }) {
  const fileRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onImport(file);
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center justify-center gap-2">
          <Settings className="w-6 h-6 text-primary-500" />
          Settings
        </h2>
        <p className="text-sm text-slate-500 mt-1">Manage your ClassPulse data</p>
      </div>

      {/* Backup & Restore */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-bold text-slate-700 flex items-center gap-2">
          <Info className="w-4 h-4 text-primary-400" />
          Backup & Restore
        </h3>
        <p className="text-sm text-slate-500">
          Export your data as a JSON file for backup, or import a previously saved backup to restore your students, rules, routines, and activity log.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={onExport}
            className="flex items-center justify-center gap-2 p-4 rounded-xl bg-primary-50 hover:bg-primary-100 text-primary-700 font-semibold transition-all hover:scale-[1.02] active:scale-95 border border-primary-200"
          >
            <Download className="w-5 h-5" />
            Export Backup
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center justify-center gap-2 p-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold transition-all hover:scale-[1.02] active:scale-95 border border-emerald-200"
          >
            <Upload className="w-5 h-5" />
            Import Backup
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

      {/* About */}
      <div className="glass-card p-6 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
          <span className="text-2xl text-white font-bold">CP</span>
        </div>
        <h3 className="text-lg font-bold text-slate-800">ClassPulse</h3>
        <p className="text-sm text-slate-500 mt-1">Version 1.0.0</p>
        <p className="text-xs text-slate-400 mt-2">
          A gamified classroom management app built with React, Tailwind CSS, and love. ❤️
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
          <span className="px-2 py-1 rounded-full bg-primary-100 text-primary-700 font-medium">React</span>
          <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">Vite</span>
          <span className="px-2 py-1 rounded-full bg-cyan-100 text-cyan-700 font-medium">Tailwind CSS</span>
          <span className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium">PWA</span>
        </div>
      </div>
    </div>
  );
}
