import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../config/firebase';
import {
  defaultStudents,
  defaultRules,
  defaultRoutines,
  defaultBoss,
  defaultGradebook,
  defaultLessonPlans,
  defaultAttendance,
  defaultAssignments,
  avatarOptions,
} from '../data/defaults';

export const CLOUD_CONFIG = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  isCloudEnabled: Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ),
};

const KEYS = {
  STUDENTS: 'classpulse_students_v3',
  RULES: 'classpulse_rules_v2',
  ROUTINES: 'classpulse_routines_v2',
  LOGS: 'classpulse_logs_v2',
  BOSS: 'classpulse_boss_v2',
  GRADEBOOK: 'classpulse_gradebook_v2',
  LESSONS: 'classpulse_lessons_v1',
  ATTENDANCE: 'classpulse_attendance_v1',
  ASSIGNMENTS: 'classpulse_assignments_v1',
  ANNOUNCEMENTS: 'classpulse_announcements_v1',
  LESSON_PROGRESS: 'classpulse_lesson_progress_v1',
  SNAPSHOT_PREFIX: 'classpulse_daily_snapshot_',
};

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

let lastSnapshotTime = 0;

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    const now = Date.now();
    if (now - lastSnapshotTime > 30000) {
      lastSnapshotTime = now;
      saveDailySnapshot();
    }
  } catch (err) {
    console.warn('localStorage write failed:', err);
  }
  // Cross-device cloud sync via Firestore
  if (isFirebaseConfigured && db && auth?.currentUser) {
    setDoc(
      doc(db, 'classroomState', key),
      { value, updatedAt: new Date().toISOString() },
      { merge: true }
    ).catch((err) => console.warn('Firestore state sync skipped:', err.message));
  }
}

async function readCloudOrLocal(key, fallback) {
  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      const snap = await getDoc(doc(db, 'classroomState', key));
      if (snap.exists() && snap.data()?.value !== undefined) {
        const val = snap.data().value;
        localStorage.setItem(key, JSON.stringify(val));
        return val;
      }
    } catch {
      // Fallback to localStorage
    }
  }
  return readLocal(key, fallback);
}

function saveDailySnapshot() {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const snapKey = `${KEYS.SNAPSHOT_PREFIX}${today}`;
    const snapshot = {
      date: today,
      updatedAt: new Date().toISOString(),
      students: readLocal(KEYS.STUDENTS, defaultStudents),
      rules: readLocal(KEYS.RULES, defaultRules),
      routines: readLocal(KEYS.ROUTINES, defaultRoutines),
      logs: readLocal(KEYS.LOGS, []),
      boss: readLocal(KEYS.BOSS, defaultBoss),
      gradebook: readLocal(KEYS.GRADEBOOK, defaultGradebook),
      lessons: readLocal(KEYS.LESSONS, defaultLessonPlans),
      attendance: readLocal(KEYS.ATTENDANCE, defaultAttendance),
      assignments: readLocal(KEYS.ASSIGNMENTS, defaultAssignments),
    };
    localStorage.setItem(snapKey, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors on snapshots
  }
}

export function computeStudentAttendancePct(attendance, studentId) {
  const dates = Object.keys(attendance || {});
  if (dates.length === 0) return 100;
  let total = 0;
  let earned = 0;
  dates.forEach(date => {
    const rec = attendance[date]?.[studentId];
    if (!rec) return;
    total += 1;
    if (rec.status === 'P' || rec.status === 'E') earned += 1;
    else if (rec.status === 'L') earned += 0.75;
  });
  return total > 0 ? Math.round((earned / total) * 100) : 100;
}

export const classroomApi = {
  // ─── Real-Time Cross-Device Sync ───────────────────────────
  subscribeClassroomState(onSync) {
    if (!isFirebaseConfigured || !db || !auth?.currentUser) return () => {};
    try {
      return onSnapshot(
        collection(db, 'classroomState'),
        (snap) => {
          const patch = {};
          snap.docs.forEach((d) => {
            const val = d.data()?.value;
            if (val === undefined) return;
            try {
              localStorage.setItem(d.id, JSON.stringify(val));
            } catch {
              // ignore
            }
            if (d.id === KEYS.STUDENTS) patch.students = val;
            else if (d.id === KEYS.RULES) patch.rules = val;
            else if (d.id === KEYS.ROUTINES) patch.routines = val;
            else if (d.id === KEYS.LOGS) patch.logs = val;
            else if (d.id === KEYS.GRADEBOOK) patch.gradebook = val;
            else if (d.id === KEYS.ATTENDANCE) patch.attendance = val;
            else if (d.id === KEYS.ASSIGNMENTS) patch.assignments = val;
            else if (d.id === KEYS.ANNOUNCEMENTS) patch.announcements = val;
          });
          if (Object.keys(patch).length > 0) onSync(patch);
        },
        () => {}
      );
    } catch {
      return () => {};
    }
  },

  async fetchAllFromCloud() {
    if (!isFirebaseConfigured || !db || !auth?.currentUser) return null;
    try {
      const snap = await getDocs(collection(db, 'classroomState'));
      const result = {};
      snap.docs.forEach((d) => {
        const val = d.data()?.value;
        if (val === undefined) return;
        try {
          localStorage.setItem(d.id, JSON.stringify(val));
        } catch {
          // ignore
        }
        if (d.id === KEYS.STUDENTS) result.students = val;
        else if (d.id === KEYS.RULES) result.rules = val;
        else if (d.id === KEYS.ROUTINES) result.routines = val;
        else if (d.id === KEYS.LOGS) result.logs = val;
        else if (d.id === KEYS.GRADEBOOK) result.gradebook = val;
        else if (d.id === KEYS.ATTENDANCE) result.attendance = val;
        else if (d.id === KEYS.ASSIGNMENTS) result.assignments = val;
        else if (d.id === KEYS.ANNOUNCEMENTS) result.announcements = val;
      });
      return result;
    } catch {
      return null;
    }
  },

  // ─── Students ──────────────────────────────────────────────
  async getStudents() {
    return readCloudOrLocal(KEYS.STUDENTS, defaultStudents);
  },

  async addStudent(name, avatar) {
    const students = readLocal(KEYS.STUDENTS, defaultStudents);
    const newStudent = {
      id: `student-${Date.now()}`,
      name: name.trim(),
      avatar: avatar || avatarOptions[students.length % avatarOptions.length],
      points: 0,
      streak: 0,
      bestStreak: 0,
      history: [],
    };
    const updated = [...students, newStudent];
    writeLocal(KEYS.STUDENTS, updated);
    return updated;
  },

  async removeStudent(studentId) {
    const students = readLocal(KEYS.STUDENTS, defaultStudents);
    const updated = students.filter(s => s.id !== studentId);
    writeLocal(KEYS.STUDENTS, updated);
    return updated;
  },

  async updateStudentAvatar(studentId, avatar) {
    const students = readLocal(KEYS.STUDENTS, defaultStudents);
    const updated = students.map(s => (s.id === studentId ? { ...s, avatar } : s));
    writeLocal(KEYS.STUDENTS, updated);
    return updated;
  },

  async linkOrCreateStudentAccount({ email, name, rosterStudentId }) {
    const students = await readCloudOrLocal(KEYS.STUDENTS, defaultStudents);
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanName = (name || '').trim();

    // 1. Match by explicit rosterStudentId or existing linkedEmail or exact name
    let matched = students.find(
      s =>
        (rosterStudentId && s.id === rosterStudentId) ||
        (cleanEmail && s.linkedEmail?.toLowerCase() === cleanEmail) ||
        (cleanName && s.name.toLowerCase() === cleanName.toLowerCase())
    );

    if (matched) {
      const updated = students.map(s =>
        s.id === matched.id
          ? { ...s, linkedEmail: cleanEmail || s.linkedEmail }
          : s
      );
      writeLocal(KEYS.STUDENTS, updated);
      return {
        student: { ...matched, linkedEmail: cleanEmail || matched.linkedEmail },
        students: updated,
      };
    }

    // 2. Otherwise create a new student profile
    const newStudent = {
      id: `student-${Date.now()}`,
      name: cleanName || cleanEmail.split('@')[0] || 'Student',
      linkedEmail: cleanEmail,
      avatar: avatarOptions[students.length % avatarOptions.length],
      points: 0,
      streak: 0,
      bestStreak: 0,
      history: [],
    };
    const updated = [...students, newStudent];
    writeLocal(KEYS.STUDENTS, updated);
    return { student: newStudent, students: updated };
  },

  // ─── Announcements ─────────────────────────────────────────
  async getAnnouncements() {
    return readCloudOrLocal(KEYS.ANNOUNCEMENTS, [
      {
        id: 'ann-1',
        text: 'Welcome to ClassPulse! Check the Assignments tab for this week’s tasks.',
        author: 'Mahammad Mammadov',
        createdAt: new Date().toISOString(),
      },
    ]);
  },

  async addAnnouncement(text, author = 'Mahammad Mammadov') {
    const list = await this.getAnnouncements();
    const updated = [
      {
        id: `ann-${Date.now()}`,
        text: text.trim(),
        author,
        createdAt: new Date().toISOString(),
      },
      ...list,
    ].slice(0, 20);
    writeLocal(KEYS.ANNOUNCEMENTS, updated);
    return updated;
  },

  async deleteAnnouncement(id) {
    const list = await this.getAnnouncements();
    const updated = list.filter(a => a.id !== id);
    writeLocal(KEYS.ANNOUNCEMENTS, updated);
    return updated;
  },

  async bulkImportStudents(namesList) {
    const cleaned = namesList.map(n => n.trim()).filter(Boolean).slice(0, 60);
    const updated = cleaned.map((name, idx) => ({
      id: `student-${Date.now()}-${idx}`,
      name,
      avatar: avatarOptions[idx % avatarOptions.length],
      points: 0,
      streak: 0,
      bestStreak: 0,
      history: [],
    }));
    writeLocal(KEYS.STUDENTS, updated);
    return updated;
  },

  async updateStudentPoints(studentId, points, reason, note = '') {
    return this.batchUpdateStudentPoints([studentId], points, reason, note);
  },

  async batchUpdateStudentPoints(studentIds, points, reason, note = '') {
    const students = readLocal(KEYS.STUDENTS, defaultStudents);
    const logs = readLocal(KEYS.LOGS, []);
    const boss = readLocal(KEYS.BOSS, defaultBoss);

    const prevSnapshot = { students, logs, boss };
    const idSet = new Set(studentIds);
    const fullReason = note.trim() ? `${reason} — "${note.trim()}"` : reason;
    const now = new Date().toISOString();

    const updatedStudents = students.map(s => {
      if (!idSet.has(s.id)) return s;
      const nextStreak = points > 0 ? (s.streak || 0) + 1 : 0;
      const nextBest = Math.max(s.bestStreak || 0, nextStreak);
      return {
        ...s,
        points: Math.max(0, s.points + points),
        streak: nextStreak,
        bestStreak: nextBest,
        history: [...(s.history || []), { points, reason: fullReason, time: now }],
      };
    });
    writeLocal(KEYS.STUDENTS, updatedStudents);

    const newLogs = students
      .filter(s => idSet.has(s.id))
      .map((s, idx) => ({
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        studentId: s.id,
        studentName: s.name,
        reason: fullReason,
        points,
        timestamp: now,
      }));
    const updatedLogs = [...newLogs, ...logs].slice(0, 400);
    writeLocal(KEYS.LOGS, updatedLogs);

    const totalDelta = points * newLogs.length;
    let updatedBoss = boss;
    let justDefeated = false;
    if (boss.hp > 0 && newLogs.length > 0) {
      const nextHp = Math.max(0, Math.min(boss.maxHp, boss.hp - totalDelta));
      justDefeated = boss.hp > 0 && nextHp === 0;
      updatedBoss = {
        ...boss,
        hp: nextHp,
        defeatedCount: justDefeated ? (boss.defeatedCount || 0) + 1 : boss.defeatedCount || 0,
      };
      writeLocal(KEYS.BOSS, updatedBoss);
    }

    return { students: updatedStudents, logs: updatedLogs, boss: updatedBoss, justDefeated, prevSnapshot };
  },

  async restoreUndoSnapshot(prevSnapshot) {
    if (!prevSnapshot) return null;
    writeLocal(KEYS.STUDENTS, prevSnapshot.students);
    writeLocal(KEYS.LOGS, prevSnapshot.logs);
    writeLocal(KEYS.BOSS, prevSnapshot.boss);
    return prevSnapshot;
  },

  // ─── Rules ─────────────────────────────────────────────────
  async getRules() {
    return readCloudOrLocal(KEYS.RULES, defaultRules);
  },

  async addRule(text, icon) {
    const rules = readLocal(KEYS.RULES, defaultRules);
    const colors = [
      'bg-primary-100 text-primary-700',
      'bg-blue-100 text-blue-700',
      'bg-emerald-100 text-emerald-700',
      'bg-amber-100 text-amber-700',
      'bg-purple-100 text-purple-700',
    ];
    const updated = [
      ...rules,
      { id: `rule-${Date.now()}`, text: text.trim(), icon, color: colors[rules.length % colors.length] },
    ];
    writeLocal(KEYS.RULES, updated);
    return updated;
  },

  async updateRule(id, text, icon) {
    const rules = readLocal(KEYS.RULES, defaultRules);
    const updated = rules.map(r => (r.id === id ? { ...r, text: text.trim(), icon } : r));
    writeLocal(KEYS.RULES, updated);
    return updated;
  },

  async removeRule(id) {
    const rules = readLocal(KEYS.RULES, defaultRules);
    const updated = rules.filter(r => r.id !== id);
    writeLocal(KEYS.RULES, updated);
    return updated;
  },

  // ─── Routines ──────────────────────────────────────────────
  async getRoutines() {
    return readCloudOrLocal(KEYS.ROUTINES, defaultRoutines);
  },

  async toggleRoutine(id) {
    const routines = readLocal(KEYS.ROUTINES, defaultRoutines);
    const updated = routines.map(r => (r.id === id ? { ...r, done: !r.done } : r));
    writeLocal(KEYS.ROUTINES, updated);
    return updated;
  },

  async resetRoutines() {
    const routines = readLocal(KEYS.ROUTINES, defaultRoutines);
    const updated = routines.map(r => ({ ...r, done: false }));
    writeLocal(KEYS.ROUTINES, updated);
    return updated;
  },

  // ─── Boss ──────────────────────────────────────────────────
  async getBoss() {
    return readLocal(KEYS.BOSS, defaultBoss);
  },

  async saveBoss(boss) {
    writeLocal(KEYS.BOSS, boss);
    return boss;
  },

  // ─── Attendance ────────────────────────────────────────────
  async getAttendance() {
    return readCloudOrLocal(KEYS.ATTENDANCE, defaultAttendance);
  },

  async saveAttendanceDay(date, dayRecords) {
    const all = readLocal(KEYS.ATTENDANCE, defaultAttendance);
    const updated = { ...all, [date]: dayRecords };
    writeLocal(KEYS.ATTENDANCE, updated);
    return updated;
  },

  // ─── Assignments & Gradebook Sync ──────────────────────────
  async getAssignments() {
    return readCloudOrLocal(KEYS.ASSIGNMENTS, defaultAssignments);
  },

  async saveAssignment(assignment) {
    const all = readLocal(KEYS.ASSIGNMENTS, defaultAssignments);
    const exists = all.some(a => a.id === assignment.id);
    const updated = exists
      ? all.map(a => (a.id === assignment.id ? assignment : a))
      : [assignment, ...all];
    writeLocal(KEYS.ASSIGNMENTS, updated);

    // Ensure matching Gradebook column exists
    const gb = readLocal(KEYS.GRADEBOOK, defaultGradebook);
    const colExists = gb.columns.some(c => c.assignmentId === assignment.id || c.id === assignment.id);
    let updatedGb = gb;
    if (!colExists) {
      updatedGb = {
        ...gb,
        columns: [
          ...gb.columns,
          {
            id: `col-${assignment.id}`,
            assignmentId: assignment.id,
            title: assignment.title,
            maxScore: Number(assignment.maxPoints) || 100,
            weight: Number(assignment.weight) || 15,
          },
        ],
      };
      writeLocal(KEYS.GRADEBOOK, updatedGb);
    }

    return { assignments: updated, gradebook: updatedGb };
  },

  async deleteAssignment(assignmentId) {
    const all = readLocal(KEYS.ASSIGNMENTS, defaultAssignments);
    const updated = all.filter(a => a.id !== assignmentId);
    writeLocal(KEYS.ASSIGNMENTS, updated);
    return updated;
  },

  async submitStudentAssignment(assignmentId, studentId, payload) {
    const all = readLocal(KEYS.ASSIGNMENTS, defaultAssignments);
    const today = new Date().toISOString().slice(0, 10);
    const updated = all.map(a => {
      if (a.id !== assignmentId) return a;
      const isLate = a.dueDate && today > a.dueDate;
      const existing = a.submissions?.[studentId] || {};
      return {
        ...a,
        submissions: {
          ...(a.submissions || {}),
          [studentId]: {
            ...existing,
            text: payload.text || '',
            link: payload.link || '',
            fileName: payload.fileName || '',
            submittedAt: new Date().toISOString(),
            status: isLate ? 'Late' : 'Submitted',
          },
        },
      };
    });
    writeLocal(KEYS.ASSIGNMENTS, updated);
    return updated;
  },

  async gradeAndSyncSubmission(assignmentId, studentId, score, feedback) {
    const all = readLocal(KEYS.ASSIGNMENTS, defaultAssignments);
    const targetAssign = all.find(a => a.id === assignmentId);
    const updatedAssignments = all.map(a => {
      if (a.id !== assignmentId) return a;
      const existing = a.submissions?.[studentId] || {};
      return {
        ...a,
        submissions: {
          ...(a.submissions || {}),
          [studentId]: {
            ...existing,
            status: existing.status || 'Submitted',
            score: Number(score),
            feedback: feedback || '',
            gradedAt: new Date().toISOString(),
          },
        },
      };
    });
    writeLocal(KEYS.ASSIGNMENTS, updatedAssignments);

    // Sync score & feedback to Gradebook
    const gb = readLocal(KEYS.GRADEBOOK, defaultGradebook);
    let col = gb.columns.find(c => c.assignmentId === assignmentId || c.id === assignmentId);
    let columns = gb.columns;
    if (!col && targetAssign) {
      col = {
        id: `col-${assignmentId}`,
        assignmentId,
        title: targetAssign.title,
        maxScore: Number(targetAssign.maxPoints) || 100,
        weight: Number(targetAssign.weight) || 15,
      };
      columns = [...columns, col];
    }

    const colId = col ? col.id : `col-${assignmentId}`;
    const updatedGb = {
      ...gb,
      columns,
      scores: {
        ...(gb.scores || {}),
        [studentId]: {
          ...((gb.scores || {})[studentId] || {}),
          [colId]: Number(score),
        },
      },
      feedback: {
        ...(gb.feedback || {}),
        [studentId]: {
          ...((gb.feedback || {})[studentId] || {}),
          [colId]: feedback || '',
        },
      },
    };
    writeLocal(KEYS.GRADEBOOK, updatedGb);

    return { assignments: updatedAssignments, gradebook: updatedGb };
  },

  // ─── Gradebook ─────────────────────────────────────────────
  async getGradebook() {
    return readCloudOrLocal(KEYS.GRADEBOOK, defaultGradebook);
  },

  async saveGradebook(gradebook) {
    writeLocal(KEYS.GRADEBOOK, gradebook);
    return gradebook;
  },

  // ─── Lesson Plans (with Real-Time Firestore Sync) ───────────
  async getLessonPlans() {
    const list = await readCloudOrLocal(KEYS.LESSONS, defaultLessonPlans);
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  subscribeLessons(onUpdate) {
    if (!isFirebaseConfigured || !db) return () => {};
    try {
      const q = query(collection(db, 'lessons'), orderBy('order', 'asc'));
      return onSnapshot(
        q,
        (snap) => {
          if (snap.empty) return;
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          writeLocal(KEYS.LESSONS, list);
          onUpdate(list);
        },
        () => {
          // Ignore permission errors before auth completes
        }
      );
    } catch {
      return () => {};
    }
  },

  async saveLessonPlan(plan) {
    const lessons = readLocal(KEYS.LESSONS, defaultLessonPlans);
    const exists = lessons.some(l => l.id === plan.id);
    const normalized = {
      published: true,
      order: exists ? (plan.order ?? 0) : lessons.length,
      ...plan,
      id: plan.id || `lp-${Date.now()}`,
    };
    const updated = exists
      ? lessons.map(l => (l.id === normalized.id ? normalized : l))
      : [...lessons, normalized];
    const sorted = [...updated].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    writeLocal(KEYS.LESSONS, sorted);

    if (isFirebaseConfigured && db) {
      try {
        await setDoc(doc(db, 'lessons', normalized.id), normalized, { merge: true });
      } catch (err) {
        console.warn('Firestore saveLessonPlan skipped:', err.message);
      }
    }
    return sorted;
  },

  async reorderLessonPlans(orderedList) {
    const updated = orderedList.map((item, idx) => ({ ...item, order: idx }));
    writeLocal(KEYS.LESSONS, updated);
    if (isFirebaseConfigured && db) {
      try {
        await Promise.all(
          updated.map(l => setDoc(doc(db, 'lessons', l.id), { order: l.order }, { merge: true }))
        );
      } catch (err) {
        console.warn('Firestore reorder skipped:', err.message);
      }
    }
    return updated;
  },

  async deleteLessonPlan(id) {
    const lessons = readLocal(KEYS.LESSONS, defaultLessonPlans);
    const updated = lessons.filter(l => l.id !== id);
    writeLocal(KEYS.LESSONS, updated);
    if (isFirebaseConfigured && db) {
      try {
        await deleteDoc(doc(db, 'lessons', id));
      } catch (err) {
        console.warn('Firestore deleteLessonPlan skipped:', err.message);
      }
    }
    return updated;
  },

  async getLessonProgress(studentId) {
    const all = readLocal(KEYS.LESSON_PROGRESS, {});
    return all[studentId] || [];
  },

  async toggleLessonCompleted(studentId, lessonId, authUid = null) {
    const all = readLocal(KEYS.LESSON_PROGRESS, {});
    const current = all[studentId] || [];
    const next = current.includes(lessonId)
      ? current.filter(id => id !== lessonId)
      : [...current, lessonId];
    const updated = { ...all, [studentId]: next };
    writeLocal(KEYS.LESSON_PROGRESS, updated);

    if (isFirebaseConfigured && db && authUid) {
      try {
        await setDoc(doc(db, 'lessonProgress', authUid), {
          studentId,
          completedIds: next,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      } catch (err) {
        console.warn('Firestore progress sync skipped:', err.message);
      }
    }
    return next;
  },

  // ─── Logs & Reset ──────────────────────────────────────────
  async getActivityLogs() {
    return readCloudOrLocal(KEYS.LOGS, []);
  },

  async resetSemesterPoints() {
    const students = readLocal(KEYS.STUDENTS, defaultStudents);
    const updatedStudents = students.map(s => ({
      ...s,
      points: 0,
      streak: 0,
      bestStreak: 0,
      history: [],
    }));
    writeLocal(KEYS.STUDENTS, updatedStudents);
    writeLocal(KEYS.LOGS, []);
    return { students: updatedStudents, logs: [] };
  },

  // ─── Backup & CSV ──────────────────────────────────────────
  getDailySnapshots() {
    const snapshots = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(KEYS.SNAPSHOT_PREFIX)) {
        try {
          snapshots.push(JSON.parse(localStorage.getItem(k)));
        } catch {
          // ignore
        }
      }
    }
    return snapshots.sort((a, b) => b.date.localeCompare(a.date));
  },

  exportBackupJSON() {
    const payload = {
      version: 5,
      exportedAt: new Date().toISOString(),
      teacher: 'Mahammad Mammadov',
      students: readLocal(KEYS.STUDENTS, defaultStudents),
      rules: readLocal(KEYS.RULES, defaultRules),
      routines: readLocal(KEYS.ROUTINES, defaultRoutines),
      logs: readLocal(KEYS.LOGS, []),
      boss: readLocal(KEYS.BOSS, defaultBoss),
      gradebook: readLocal(KEYS.GRADEBOOK, defaultGradebook),
      lessons: readLocal(KEYS.LESSONS, defaultLessonPlans),
      attendance: readLocal(KEYS.ATTENDANCE, defaultAttendance),
      assignments: readLocal(KEYS.ASSIGNMENTS, defaultAssignments),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `classpulse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  importBackupJSON(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          if (!data.students || !data.rules || !data.routines) {
            reject(new Error('Invalid ClassPulse backup file format.'));
            return;
          }
          writeLocal(KEYS.STUDENTS, data.students);
          writeLocal(KEYS.RULES, data.rules);
          writeLocal(KEYS.ROUTINES, data.routines);
          writeLocal(KEYS.LOGS, data.logs || []);
          if (data.boss) writeLocal(KEYS.BOSS, data.boss);
          if (data.gradebook) writeLocal(KEYS.GRADEBOOK, data.gradebook);
          if (data.lessons) writeLocal(KEYS.LESSONS, data.lessons);
          if (data.attendance) writeLocal(KEYS.ATTENDANCE, data.attendance);
          if (data.assignments) writeLocal(KEYS.ASSIGNMENTS, data.assignments);
          resolve(data);
        } catch {
          reject(new Error('Could not parse JSON backup file.'));
        }
      };
      reader.onerror = () => reject(new Error('Could not read file.'));
      reader.readAsText(file);
    });
  },

  exportReportCSV(students, logs) {
    const headers = ['Student Name', 'Points', 'Current Streak', 'Level'];
    const rows = students.map(s => {
      const lv =
        s.points >= 350 ? 'Level 5 Legend' :
        s.points >= 220 ? 'Level 4 Master' :
        s.points >= 120 ? 'Level 3 Achiever' :
        s.points >= 50 ? 'Level 2 Explorer' : 'Level 1 Rookie';
      return [
        `"${s.name.replace(/"/g, '""')}"`,
        s.points,
        s.streak || 0,
        `"${lv}"`,
      ].join(',');
    });

    const logSection = [
      '',
      'Activity Log',
      'Timestamp,Student,Reason,Points',
      ...logs.map(l =>
        [
          `"${new Date(l.timestamp).toLocaleString('en-US')}"`,
          `"${l.studentName.replace(/"/g, '""')}"`,
          `"${l.reason.replace(/"/g, '""')}"`,
          l.points,
        ].join(',')
      ),
    ];

    const csv = [headers.join(','), ...rows, ...logSection].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `classpulse-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
