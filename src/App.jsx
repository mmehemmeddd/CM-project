import { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Home,
  Users,
  CalendarCheck,
  ClipboardCheck,
  BookCheck,
  BookOpen,
  Wrench,
  BarChart3,
  Settings,
  Zap,
  LogOut,
  Undo2,
  ArrowLeftRight,
} from 'lucide-react';
import { classroomApi } from './services/classroomApi';
import { playRewardSound } from './utils/sounds';
import { useAuth } from './context/AuthContext';
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';
import StudentGrid from './components/StudentGrid';
import AttendanceTracker from './components/AttendanceTracker';
import AssignmentsHub from './components/AssignmentsHub';
import Gradebook from './components/Gradebook';
import LessonPlans from './components/LessonPlans';
import QuickBar from './components/QuickBar';
import RandomPicker from './components/RandomPicker';
import AnalyticsReports from './components/AnalyticsReports';
import SettingsPanel from './components/SettingsPanel';
import StudentModal from './components/StudentModal';
import StudentPortal from './components/StudentPortal';

const TEACHER_NAV = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'students', label: 'Points', icon: Users },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'assignments', label: 'Assignments', icon: ClipboardCheck },
  { id: 'gradebook', label: 'Gradebook', icon: BookCheck },
  { id: 'lessons', label: 'Lessons', icon: BookOpen },
  { id: 'tools', label: 'Tools', icon: Wrench },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const {
    user,
    role,
    isTeacherAccount,
    previewStudentMode,
    isAuthenticated,
    authLoading,
    togglePreviewStudentMode,
    logout,
  } = useAuth();

  const [activeTab, setActiveTab] = useState('home');
  const [students, setStudents] = useState([]);
  const [rules, setRules] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [logs, setLogs] = useState([]);
  const [boss, setBoss] = useState(null);
  const [gradebook, setGradebook] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [assignments, setAssignments] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [completedLessonIds, setCompletedLessonIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [lastNegativeId, setLastNegativeId] = useState(null);

  const [undoToast, setUndoToast] = useState(null);
  const undoTimerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    async function loadAll() {
      const [st, ru, ro, lo, bo, gb, lp, att, ass, ann] = await Promise.all([
        classroomApi.getStudents(),
        classroomApi.getRules(),
        classroomApi.getRoutines(),
        classroomApi.getActivityLogs(),
        classroomApi.getBoss(),
        classroomApi.getGradebook(),
        classroomApi.getLessonPlans(),
        classroomApi.getAttendance(),
        classroomApi.getAssignments(),
        classroomApi.getAnnouncements(),
      ]);
      if (!mounted) return;
      setStudents(st);
      setRules(ru);
      setRoutines(ro);
      setLogs(lo);
      setBoss(bo);
      setGradebook(gb);
      setLessons(lp);
      setAttendance(att);
      setAssignments(ass);
      setAnnouncements(ann);
      setLoading(false);
    }
    loadAll();
    const unsubLessons = classroomApi.subscribeLessons((liveLessons) => {
      if (mounted) setLessons(liveLessons);
    });
    return () => {
      mounted = false;
      unsubLessons();
      clearInterval(undoTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    classroomApi.fetchAllFromCloud().then((cloud) => {
      if (!active || !cloud) return;
      if (cloud.students) setStudents(cloud.students);
      if (cloud.rules) setRules(cloud.rules);
      if (cloud.routines) setRoutines(cloud.routines);
      if (cloud.logs) setLogs(cloud.logs);
      if (cloud.gradebook) setGradebook(cloud.gradebook);
      if (cloud.attendance) setAttendance(cloud.attendance);
      if (cloud.assignments) setAssignments(cloud.assignments);
      if (cloud.announcements) setAnnouncements(cloud.announcements);
    });
    const unsubCloud = classroomApi.subscribeClassroomState((patch) => {
      if (!active) return;
      if (patch.students) setStudents(patch.students);
      if (patch.rules) setRules(patch.rules);
      if (patch.routines) setRoutines(patch.routines);
      if (patch.logs) setLogs(patch.logs);
      if (patch.gradebook) setGradebook(patch.gradebook);
      if (patch.attendance) setAttendance(patch.attendance);
      if (patch.assignments) setAssignments(patch.assignments);
      if (patch.announcements) setAnnouncements(patch.announcements);
    });
    return () => {
      active = false;
      unsubCloud();
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const sid = user?.studentId || students[0]?.id;
    if (!sid) return;
    classroomApi.getLessonProgress(sid).then(setCompletedLessonIds);
  }, [user?.studentId, students]);

  const triggerUndoToast = useCallback((message, prevSnapshot) => {
    clearInterval(undoTimerRef.current);
    setUndoToast({ message, prevSnapshot, secondsLeft: 10 });
    undoTimerRef.current = setInterval(() => {
      setUndoToast(prev => {
        if (!prev || prev.secondsLeft <= 1) {
          clearInterval(undoTimerRef.current);
          return null;
        }
        return { ...prev, secondsLeft: prev.secondsLeft - 1 };
      });
    }, 1000);
  }, []);

  const handleUndo = async () => {
    if (!undoToast?.prevSnapshot) return;
    const restored = await classroomApi.restoreUndoSnapshot(undoToast.prevSnapshot);
    if (restored) {
      setStudents(restored.students);
      setLogs(restored.logs);
      setBoss(restored.boss);
    }
    clearInterval(undoTimerRef.current);
    setUndoToast(null);
  };

  const applyPointResult = useCallback((res, label, points) => {
    setStudents(res.students);
    setLogs(res.logs);
    setBoss(res.boss);
    triggerUndoToast(`${label} (${points > 0 ? '+' : ''}${points} pts)`, res.prevSnapshot);

    if (res.justDefeated) {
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
  }, [triggerUndoToast]);

  const updateStudentPoints = useCallback(async (studentId, points, reason, note = '') => {
    const target = students.find(s => s.id === studentId);
    const res = await classroomApi.updateStudentPoints(studentId, points, reason, note);
    applyPointResult(res, target?.name || 'Student', points);

    if (points < 0) {
      setLastNegativeId(studentId);
      setTimeout(() => setLastNegativeId(null), 600);
    }
  }, [students, applyPointResult]);

  const batchAwardPoints = useCallback(async (studentIds, points, reason) => {
    const res = await classroomApi.batchUpdateStudentPoints(studentIds, points, reason);
    applyPointResult(res, `${studentIds.length} students`, points);
  }, [applyPointResult]);

  const addStudent = useCallback(async (name, avatar) => {
    const updated = await classroomApi.addStudent(name, avatar);
    setStudents(updated);
  }, []);

  const removeStudent = useCallback(async (id) => {
    const updated = await classroomApi.removeStudent(id);
    setStudents(updated);
  }, []);

  const bulkImportStudents = useCallback(async (names) => {
    const updated = await classroomApi.bulkImportStudents(names);
    setStudents(updated);
  }, []);

  const addRule = useCallback(async (text, icon) => {
    const updated = await classroomApi.addRule(text, icon);
    setRules(updated);
  }, []);

  const editRule = useCallback(async (id, text, icon) => {
    const updated = await classroomApi.updateRule(id, text, icon);
    setRules(updated);
  }, []);

  const removeRule = useCallback(async (id) => {
    const updated = await classroomApi.removeRule(id);
    setRules(updated);
  }, []);

  const toggleRoutine = useCallback(async (id) => {
    const updated = await classroomApi.toggleRoutine(id);
    setRoutines(updated);
    if (updated.length > 0 && updated.every(r => r.done)) {
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
    }
  }, []);

  const resetRoutines = useCallback(async () => {
    const updated = await classroomApi.resetRoutines();
    setRoutines(updated);
  }, []);

  const resetSemesterPoints = useCallback(async () => {
    const res = await classroomApi.resetSemesterPoints();
    setStudents(res.students);
    setLogs(res.logs);
  }, []);

  const handleResetBoss = useCallback(async () => {
    if (!boss) return;
    const updated = await classroomApi.saveBoss({ ...boss, hp: boss.maxHp });
    setBoss(updated);
  }, [boss]);

  const handleNextBoss = useCallback(async () => {
    if (!boss) return;
    const bossRoster = [
      { name: 'The Noise Dragon', emoji: '🐉', reward: '5-Minute Dance Party & Free Time!' },
      { name: 'Captain Distraction', emoji: '👾', reward: 'Extra Recess / Brain Break!' },
      { name: 'The Homework Goblin', emoji: '👹', reward: 'No-Homework Weekend Pass!' },
      { name: 'Sir Chatterbox', emoji: '🤖', reward: 'Class Movie / Popcorn Afternoon!' },
    ];
    const nextLevel = boss.level + 1;
    const nextTemplate = bossRoster[(nextLevel - 1) % bossRoster.length];
    const nextMaxHp = 200 + (nextLevel - 1) * 50;
    const updated = await classroomApi.saveBoss({
      ...boss,
      ...nextTemplate,
      level: nextLevel,
      maxHp: nextMaxHp,
      hp: nextMaxHp,
    });
    setBoss(updated);
  }, [boss]);

  const handleSaveAttendanceDay = useCallback(async (date, dayRecords) => {
    const updated = await classroomApi.saveAttendanceDay(date, dayRecords);
    setAttendance(updated);
  }, []);

  const handleSaveAssignment = useCallback(async (assignment) => {
    const res = await classroomApi.saveAssignment(assignment);
    setAssignments(res.assignments);
    setGradebook(res.gradebook);
  }, []);

  const handleDeleteAssignment = useCallback(async (assignmentId) => {
    const updated = await classroomApi.deleteAssignment(assignmentId);
    setAssignments(updated);
  }, []);

  const handleSubmitAssignment = useCallback(async (assignmentId, studentId, payload) => {
    const updated = await classroomApi.submitStudentAssignment(assignmentId, studentId, payload);
    setAssignments(updated);
  }, []);

  const handleGradeAndSync = useCallback(async (assignmentId, studentId, score, feedback) => {
    const res = await classroomApi.gradeAndSyncSubmission(assignmentId, studentId, score, feedback);
    setAssignments(res.assignments);
    setGradebook(res.gradebook);
  }, []);

  const handleSaveGradebook = useCallback(async (nextGb) => {
    const saved = await classroomApi.saveGradebook(nextGb);
    setGradebook(saved);
  }, []);

  const handleSaveLesson = useCallback(async (plan) => {
    const updated = await classroomApi.saveLessonPlan(plan);
    setLessons(updated);
  }, []);

  const handleReorderLessons = useCallback(async (orderedList) => {
    const updated = await classroomApi.reorderLessonPlans(orderedList);
    setLessons(updated);
  }, []);

  const handleDeleteLesson = useCallback(async (id) => {
    const updated = await classroomApi.deleteLessonPlan(id);
    setLessons(updated);
  }, []);

  const handleToggleLessonComplete = useCallback(async (lessonId) => {
    const sid = user?.studentId || students[0]?.id;
    if (!sid) return;
    const next = await classroomApi.toggleLessonCompleted(sid, lessonId, user?.id);
    setCompletedLessonIds(next);
  }, [user?.studentId, user?.id, students]);

  const handleAddAnnouncement = useCallback(async (text) => {
    const updated = await classroomApi.addAnnouncement(text, 'Ms. Sahila Mammadli');
    setAnnouncements(updated);
  }, []);

  const handleDeleteAnnouncement = useCallback(async (id) => {
    const updated = await classroomApi.deleteAnnouncement(id);
    setAnnouncements(updated);
  }, []);

  const handleUpdateStudentAvatar = useCallback(async (studentId, avatar) => {
    const updated = await classroomApi.updateStudentAvatar(studentId, avatar);
    setStudents(updated);
  }, []);

  const handleExport = useCallback(() => {
    classroomApi.exportBackupJSON();
  }, []);

  const handleImport = useCallback(async (file) => {
    try {
      const data = await classroomApi.importBackupJSON(file);
      setStudents(data.students);
      setRules(data.rules);
      setRoutines(data.routines);
      setLogs(data.logs || []);
      if (data.boss) setBoss(data.boss);
      if (data.gradebook) setGradebook(data.gradebook);
      if (data.lessons) setLessons(data.lessons);
      if (data.attendance) setAttendance(data.attendance);
      if (data.assignments) setAssignments(data.assignments);
    } catch (err) {
      alert(err.message);
    }
  }, []);

  const openStudentModal = (student) => {
    setSelectedStudentId(student.id);
    setShowModal(true);
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center mx-auto animate-bounce">
            <Zap className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Loading ClassPulse...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen students={students} />;
  }

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const teacherName = isTeacherAccount ? (user?.displayName || 'Ms. Sahila Mammadli') : 'Ms. Sahila Mammadli';
  const activeStudentProfile = role === 'student'
    ? (students.find(s => s.id === user?.studentId) || students[0])
    : null;

  const renderTeacherContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <Dashboard
            rules={rules}
            routines={routines}
            announcements={announcements}
            onAddAnnouncement={handleAddAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            onAddRule={addRule}
            onEditRule={editRule}
            onRemoveRule={removeRule}
            onToggleRoutine={toggleRoutine}
            onResetRoutines={resetRoutines}
          />
        );
      case 'students':
        return (
          <StudentGrid
            students={students}
            lastNegativeId={lastNegativeId}
            onStudentClick={openStudentModal}
            onAddStudent={addStudent}
            onRemoveStudent={removeStudent}
            onBatchAward={batchAwardPoints}
          />
        );
      case 'attendance':
        return (
          <AttendanceTracker
            students={students}
            attendance={attendance}
            onSaveDay={handleSaveAttendanceDay}
            teacherName={teacherName}
          />
        );
      case 'assignments':
        return (
          <AssignmentsHub
            students={students}
            assignments={assignments}
            onSaveAssignment={handleSaveAssignment}
            onDeleteAssignment={handleDeleteAssignment}
            onGradeAndSync={handleGradeAndSync}
          />
        );
      case 'gradebook':
        return (
          <Gradebook
            students={students}
            gradebook={gradebook}
            attendance={attendance}
            onSaveGradebook={handleSaveGradebook}
            teacherName={teacherName}
          />
        );
      case 'lessons':
        return (
          <LessonPlans
            lessons={lessons}
            rules={rules}
            onSaveLesson={handleSaveLesson}
            onReorderLessons={handleReorderLessons}
            onDeleteLesson={handleDeleteLesson}
            teacherName={teacherName}
          />
        );
      case 'tools':
        return (
          <div className="space-y-6">
            <QuickBar />
            <RandomPicker students={students} />
          </div>
        );
      case 'reports':
        return (
          <AnalyticsReports
            students={students}
            logs={logs}
            onExportCSV={() => classroomApi.exportReportCSV(students, logs)}
            onResetSemester={resetSemesterPoints}
          />
        );
      case 'settings':
        return (
          <SettingsPanel
            students={students}
            snapshots={classroomApi.getDailySnapshots()}
            onExport={handleExport}
            onImport={handleImport}
            onBulkImportStudents={bulkImportStudents}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-primary-50/30 to-slate-100 pb-20 xl:pb-6">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-card rounded-none border-x-0 border-t-0 px-3 sm:px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent leading-tight">
                ClassPulse
              </h1>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                {role === 'teacher' ? 'Teacher Portal' : 'Student Portal'}
              </p>
            </div>
          </div>

          {/* Desktop Teacher Nav */}
          {role === 'teacher' && (
            <nav className="hidden xl:flex items-center gap-0.5">
              {TEACHER_NAV.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-semibold transition-all duration-200 ${
                    activeTab === id
                      ? 'bg-primary-100 text-primary-700 shadow-sm'
                      : 'text-slate-500 hover:text-primary-600 hover:bg-primary-50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </nav>
          )}

          {/* View Switcher (Teacher Only) + Profile Badge + Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {isTeacherAccount && (
              <button
                onClick={togglePreviewStudentMode}
                title={previewStudentMode ? 'Back to Teacher Portal' : 'Preview Student View'}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                  previewStudentMode
                    ? 'bg-primary-50 hover:bg-primary-100 text-primary-700 border border-primary-200'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span className="hidden md:inline">
                  {previewStudentMode ? 'Teacher View' : 'Preview Student View'}
                </span>
              </button>
            )}

            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-primary-50/80 border border-primary-100">
              <span className="text-lg leading-none">{user?.avatar || '👩‍🏫'}</span>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-800 leading-none">
                  {user?.displayName || user?.name}
                </p>
                <p className="text-[10px] text-primary-500 font-medium mt-0.5 hidden sm:block">
                  {role === 'teacher' ? 'Teacher Mode' : 'Student Mode'}
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              title="Logout / Switch Profile"
              className="p-2 rounded-xl text-slate-400 hover:text-coral-600 hover:bg-coral-50 transition-all"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 py-4 md:px-6 md:py-6">
        {role === 'teacher' ? (
          renderTeacherContent()
        ) : (
          <StudentPortal
            student={activeStudentProfile}
            userEmail={user?.email}
            rules={rules}
            routines={routines}
            announcements={announcements}
            lessons={lessons}
            completedLessonIds={completedLessonIds}
            assignments={assignments}
            gradebook={gradebook}
            attendance={attendance}
            onToggleLessonComplete={handleToggleLessonComplete}
            onSubmitAssignment={handleSubmitAssignment}
            onUpdateAvatar={handleUpdateStudentAvatar}
          />
        )}
      </main>

      {/* 10-Second Floating Undo Toast */}
      {role === 'teacher' && undoToast && (
        <div className="fixed bottom-20 xl:bottom-6 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900 text-white shadow-2xl border border-slate-700 animate-slide-up">
          <span className="text-xs sm:text-sm font-semibold">{undoToast.message}</span>
          <button
            onClick={handleUndo}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-extrabold transition-all active:scale-95"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo ({undoToast.secondsLeft}s)
          </button>
        </div>
      )}

      {/* Mobile & Tablet Teacher Bottom Nav */}
      {role === 'teacher' && (
        <nav className="xl:hidden fixed bottom-0 left-0 right-0 z-50 glass-card rounded-none border-x-0 border-b-0 pb-safe">
          <div className="flex items-center justify-start sm:justify-around px-1 py-1 overflow-x-auto gap-1">
            {TEACHER_NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`nav-item px-2 py-1.5 min-w-[54px] flex-shrink-0 ${activeTab === id ? 'active' : ''}`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-[9px] sm:text-[10px] font-medium">{label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Student Points Modal */}
      {role === 'teacher' && showModal && selectedStudent && (
        <StudentModal
          student={selectedStudent}
          onClose={() => setShowModal(false)}
          onUpdatePoints={updateStudentPoints}
        />
      )}
    </div>
  );
}
