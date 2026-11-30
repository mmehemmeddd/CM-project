import { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  Home,
  Trophy,
  Shuffle,
  ClipboardList,
  Settings,
  Zap,
  Swords,
  ShoppingBag,
  LogOut,
} from 'lucide-react';
import {
  defaultStudents,
  defaultRules,
  defaultRoutines,
  defaultBoss,
  defaultStoreItems,
} from './data/defaults';
import { loadState, saveState, exportAllData, importData } from './utils/storage';
import { playRewardSound } from './utils/sounds';
import { useAuth } from './context/AuthContext';
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';
import BossBattle from './components/BossBattle';
import RewardStore from './components/RewardStore';
import Leaderboard from './components/Leaderboard';
import RandomPicker from './components/RandomPicker';
import ActivityLog from './components/ActivityLog';
import SettingsPanel from './components/SettingsPanel';
import StudentModal from './components/StudentModal';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'boss', label: 'Boss', icon: Swords },
  { id: 'store', label: 'Store', icon: ShoppingBag },
  { id: 'picker', label: 'Tools', icon: Shuffle },
  { id: 'leaderboard', label: 'Podium', icon: Trophy },
  { id: 'log', label: 'Log', icon: ClipboardList },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const { user, isAuthenticated, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('home');
  const [students, setStudents] = useState(() => loadState('STUDENTS') || defaultStudents);
  const [rules, setRules] = useState(() => loadState('RULES') || defaultRules);
  const [routines, setRoutines] = useState(() => loadState('ROUTINES') || defaultRoutines);
  const [logs, setLogs] = useState(() => loadState('LOGS') || []);
  const [boss, setBoss] = useState(() => loadState('BOSS') || defaultBoss);
  const [storeItems, setStoreItems] = useState(() => loadState('STORE') || defaultStoreItems);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [lastNegativeId, setLastNegativeId] = useState(null);

  // Persist state in localStorage
  useEffect(() => saveState('STUDENTS', students), [students]);
  useEffect(() => saveState('RULES', rules), [rules]);
  useEffect(() => saveState('ROUTINES', routines), [routines]);
  useEffect(() => saveState('LOGS', logs), [logs]);
  useEffect(() => saveState('BOSS', boss), [boss]);
  useEffect(() => saveState('STORE', storeItems), [storeItems]);

  const addLog = useCallback((studentName, reason, points) => {
    const entry = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      studentName,
      reason,
      points,
      timestamp: new Date().toISOString(),
    };
    setLogs(prev => [entry, ...prev].slice(0, 200));
  }, []);

  const updateStudentPoints = useCallback((studentId, points, reason) => {
    const targetStudent = students.find(s => s.id === studentId);
    if (!targetStudent) return;

    setStudents(prev =>
      prev.map(s =>
        s.id === studentId
          ? {
              ...s,
              points: Math.max(0, s.points + points),
              streak: points > 0 ? (s.streak || 0) + 1 : 0,
              history: [...(s.history || []), { points, reason, time: new Date().toISOString() }],
            }
          : s
      )
    );

    addLog(targetStudent.name, reason, points);

    if (points < 0) {
      setLastNegativeId(studentId);
      setTimeout(() => setLastNegativeId(null), 600);
    }

    // Update Class Boss HP (positive points deal damage; negative points heal the Boss)
    setBoss(prev => {
      if (prev.hp <= 0) return prev;
      const nextHp = Math.max(0, Math.min(prev.maxHp, prev.hp - points));
      const justDefeated = prev.hp > 0 && nextHp === 0;
      if (justDefeated) {
        setTimeout(() => {
          playRewardSound();
          confetti({
            particleCount: 200,
            spread: 120,
            origin: { y: 0.5 },
            colors: ['#6366f1', '#10b981', '#fbbf24', '#f43f5e'],
          });
        }, 250);
      }
      return {
        ...prev,
        hp: nextHp,
        defeatedCount: justDefeated ? (prev.defeatedCount || 0) + 1 : prev.defeatedCount || 0,
      };
    });
  }, [students, addLog]);

  const spendStudentPoints = useCallback((studentId, cost, reason) => {
    const targetStudent = students.find(s => s.id === studentId);
    if (!targetStudent) return;

    setStudents(prev =>
      prev.map(s =>
        s.id === studentId
          ? {
              ...s,
              points: Math.max(0, s.points - cost),
              history: [...(s.history || []), { points: -cost, reason, time: new Date().toISOString() }],
            }
          : s
      )
    );
    addLog(targetStudent.name, reason, -cost);
  }, [students, addLog]);

  const addStudent = useCallback((name, avatar) => {
    const newStudent = {
      id: Date.now().toString(),
      name,
      avatar,
      points: 0,
      streak: 0,
      history: [],
    };
    setStudents(prev => [...prev, newStudent]);
  }, []);

  const removeStudent = useCallback((id) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  }, []);

  const addRule = useCallback((text, icon) => {
    const colors = [
      'bg-primary-100 text-primary-700',
      'bg-blue-100 text-blue-700',
      'bg-emerald-100 text-emerald-700',
      'bg-amber-100 text-amber-700',
      'bg-purple-100 text-purple-700',
    ];
    setRules(prev => [
      ...prev,
      { id: Date.now().toString(), text, icon, color: colors[prev.length % colors.length] },
    ]);
  }, []);

  const removeRule = useCallback((id) => {
    setRules(prev => prev.filter(r => r.id !== id));
  }, []);

  const toggleRoutine = useCallback((id) => {
    setRoutines(prev => {
      const updated = prev.map(r => (r.id === id ? { ...r, done: !r.done } : r));
      if (updated.length > 0 && updated.every(r => r.done)) {
        confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
      }
      return updated;
    });
  }, []);

  const resetRoutines = useCallback(() => {
    setRoutines(prev => prev.map(r => ({ ...r, done: false })));
  }, []);

  const resetAllPoints = useCallback(() => {
    setStudents(prev => prev.map(s => ({ ...s, points: 0, streak: 0, history: [] })));
    setLogs([]);
  }, []);

  const handleResetBoss = useCallback(() => {
    setBoss(prev => ({ ...prev, hp: prev.maxHp }));
  }, []);

  const handleNextBoss = useCallback(() => {
    const bossRoster = [
      { name: 'The Noise Dragon', emoji: '🐉', reward: '5-Minute Dance Party & Free Time!' },
      { name: 'Captain Distraction', emoji: '👾', reward: 'Extra Recess / Brain Break!' },
      { name: 'The Homework Goblin', emoji: '👹', reward: 'No-Homework Weekend Pass!' },
      { name: 'Sir Chatterbox', emoji: '🤖', reward: 'Class Movie / Popcorn Afternoon!' },
    ];
    setBoss(prev => {
      const nextLevel = prev.level + 1;
      const nextTemplate = bossRoster[(nextLevel - 1) % bossRoster.length];
      const nextMaxHp = 200 + (nextLevel - 1) * 50;
      return {
        ...prev,
        ...nextTemplate,
        level: nextLevel,
        maxHp: nextMaxHp,
        hp: nextMaxHp,
      };
    });
  }, []);

  const addStoreItem = useCallback((item) => {
    setStoreItems(prev => [...prev, { id: `store-${Date.now()}`, ...item }]);
  }, []);

  const editStoreItem = useCallback((id, updated) => {
    setStoreItems(prev => prev.map(item => (item.id === id ? { ...item, ...updated } : item)));
  }, []);

  const removeStoreItem = useCallback((id) => {
    setStoreItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const handleExport = useCallback(() => {
    exportAllData(students, rules, routines, logs, boss, storeItems);
  }, [students, rules, routines, logs, boss, storeItems]);

  const handleImport = useCallback(async (file) => {
    try {
      const data = await importData(file);
      setStudents(data.students);
      setRules(data.rules);
      setRoutines(data.routines);
      if (data.logs) setLogs(data.logs);
      if (data.boss) setBoss(data.boss);
      if (data.storeItems) setStoreItems(data.storeItems);
    } catch (err) {
      alert(err.message);
    }
  }, []);

  const openStudentModal = (student) => {
    setSelectedStudentId(student.id);
    setShowModal(true);
  };

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <Dashboard
            students={students}
            rules={rules}
            routines={routines}
            lastNegativeId={lastNegativeId}
            onStudentClick={openStudentModal}
            onAddStudent={addStudent}
            onRemoveStudent={removeStudent}
            onAddRule={addRule}
            onRemoveRule={removeRule}
            onToggleRoutine={toggleRoutine}
            onResetRoutines={resetRoutines}
          />
        );
      case 'boss':
        return (
          <BossBattle
            boss={boss}
            onResetBoss={handleResetBoss}
            onNextBoss={handleNextBoss}
          />
        );
      case 'store':
        return (
          <RewardStore
            students={students}
            storeItems={storeItems}
            onSpendPoints={spendStudentPoints}
            onAddStoreItem={addStoreItem}
            onEditStoreItem={editStoreItem}
            onRemoveStoreItem={removeStoreItem}
          />
        );
      case 'picker':
        return <RandomPicker students={students} />;
      case 'leaderboard':
        return <Leaderboard students={students} />;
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
      <header className="sticky top-0 z-40 glass-card rounded-none border-x-0 border-t-0 px-3 sm:px-4 py-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent leading-tight">
                ClassPulse
              </h1>
              <p className="text-[10px] text-slate-400 hidden sm:block">{user?.className || 'Classroom Management'}</p>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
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

          {/* Teacher Profile Badge & Logout */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-primary-50/80 border border-primary-100">
              <span className="text-lg leading-none">{user?.avatar || '👩‍🏫'}</span>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-700 leading-none">{user?.name}</p>
                <p className="text-[10px] text-primary-500 font-medium mt-0.5">Teacher Mode</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Log out"
              className="p-2 rounded-xl text-slate-400 hover:text-coral-600 hover:bg-coral-50 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-6xl mx-auto px-3 py-4 md:px-6 md:py-6">
        {renderContent()}
      </main>

      {/* Mobile & Tablet bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass-card rounded-none border-x-0 border-b-0 pb-safe">
        <div className="flex items-center justify-around px-1 py-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`nav-item px-1.5 py-1.5 ${activeTab === id ? 'active' : ''}`}
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-[9px] sm:text-[10px] font-medium">{label}</span>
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
