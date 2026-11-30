import { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Home, Trophy, Shuffle, ClipboardList, Settings, Zap } from 'lucide-react';
import { defaultStudents, defaultRules, defaultRoutines } from './data/defaults';
import { loadState, saveState, exportAllData, importData } from './utils/storage';
import Dashboard from './components/Dashboard';
import Leaderboard from './components/Leaderboard';
import RandomPicker from './components/RandomPicker';
import ActivityLog from './components/ActivityLog';
import SettingsPanel from './components/SettingsPanel';
import StudentModal from './components/StudentModal';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'leaderboard', label: 'Podium', icon: Trophy },
  { id: 'picker', label: 'Picker', icon: Shuffle },
  { id: 'log', label: 'Log', icon: ClipboardList },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [students, setStudents] = useState(() => loadState('STUDENTS') || defaultStudents);
  const [rules, setRules] = useState(() => loadState('RULES') || defaultRules);
  const [routines, setRoutines] = useState(() => loadState('ROUTINES') || defaultRoutines);
  const [logs, setLogs] = useState(() => loadState('LOGS') || []);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Persist state
  useEffect(() => saveState('STUDENTS', students), [students]);
  useEffect(() => saveState('RULES', rules), [rules]);
  useEffect(() => saveState('ROUTINES', routines), [routines]);
  useEffect(() => saveState('LOGS', logs), [logs]);

  const addLog = useCallback((studentName, reason, points) => {
    const entry = {
      id: Date.now().toString(),
      studentName,
      reason,
      points,
      timestamp: new Date().toISOString(),
    };
    setLogs(prev => [entry, ...prev].slice(0, 200));
  }, []);

  const updateStudentPoints = useCallback((studentId, points, reason) => {
    setStudents(prev =>
      prev.map(s =>
        s.id === studentId
          ? { ...s, points: Math.max(0, s.points + points), history: [...s.history, { points, reason, time: new Date().toISOString() }] }
          : s
      )
    );
    const student = students.find(s => s.id === studentId);
    if (student) addLog(student.name, reason, points);
  }, [students, addLog]);

  const addStudent = useCallback((name, avatar) => {
    const newStudent = {
      id: Date.now().toString(),
      name,
      avatar,
      points: 0,
      history: [],
    };
    setStudents(prev => [...prev, newStudent]);
  }, []);

  const removeStudent = useCallback((id) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  }, []);

  const addRule = useCallback((text, icon) => {
    const colors = ['bg-primary-100 text-primary-700', 'bg-blue-100 text-blue-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-purple-100 text-purple-700'];
    setRules(prev => [...prev, { id: Date.now().toString(), text, icon, color: colors[prev.length % colors.length] }]);
  }, []);

  const removeRule = useCallback((id) => {
    setRules(prev => prev.filter(r => r.id !== id));
  }, []);

  const toggleRoutine = useCallback((id) => {
    setRoutines(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, done: !r.done } : r);
      // Confetti when all done
      if (updated.every(r => r.done)) {
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      }
      return updated;
    });
  }, []);

  const resetRoutines = useCallback(() => {
    setRoutines(prev => prev.map(r => ({ ...r, done: false })));
  }, []);

  const resetAllPoints = useCallback(() => {
    setStudents(prev => prev.map(s => ({ ...s, points: 0, history: [] })));
    setLogs([]);
  }, []);

  const handleExport = useCallback(() => {
    exportAllData(students, rules, routines, logs);
  }, [students, rules, routines, logs]);

  const handleImport = useCallback(async (file) => {
    try {
      const data = await importData(file);
      setStudents(data.students);
      setRules(data.rules);
      setRoutines(data.routines);
      if (data.logs) setLogs(data.logs);
    } catch (err) {
      alert(err.message);
    }
  }, []);

  const openStudentModal = (student) => {
    setSelectedStudent(student);
    setShowModal(true);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <Dashboard
            students={students}
            rules={rules}
            routines={routines}
            onStudentClick={openStudentModal}
            onAddStudent={addStudent}
            onRemoveStudent={removeStudent}
            onAddRule={addRule}
            onRemoveRule={removeRule}
            onToggleRoutine={toggleRoutine}
            onResetRoutines={resetRoutines}
          />
        );
      case 'leaderboard':
        return <Leaderboard students={students} />;
      case 'picker':
        return <RandomPicker students={students} />;
      case 'log':
        return <ActivityLog logs={logs} onReset={resetAllPoints} />;
      case 'settings':
        return <SettingsPanel onExport={handleExport} onImport={handleImport} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/30 to-slate-100 pb-20 md:pb-4">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-card rounded-none border-x-0 border-t-0 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                ClassPulse
              </h1>
              <p className="text-[10px] text-slate-400 -mt-0.5 hidden sm:block">Classroom Management</p>
            </div>
          </div>
          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  activeTab === id
                    ? 'bg-primary-100 text-primary-700 shadow-sm'
                    : 'text-slate-500 hover:text-primary-600 hover:bg-primary-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-3 py-4 md:px-6 md:py-6">
        {renderContent()}
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-card rounded-none border-x-0 border-b-0 pb-safe">
        <div className="flex items-center justify-around px-2 py-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`nav-item ${activeTab === id ? 'active' : ''}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Student Modal */}
      {showModal && selectedStudent && (
        <StudentModal
          student={selectedStudent}
          onClose={() => setShowModal(false)}
          onUpdatePoints={updateStudentPoints}
        />
      )}
    </div>
  );
}
