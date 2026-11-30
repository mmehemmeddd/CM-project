import {
  defaultStudents,
  defaultRules,
  defaultRoutines,
  defaultBoss,
  defaultStoreItems,
  avatarOptions,
} from '../data/defaults';

/**
 * Cloud-ready environment hooks.
 * When VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY (or Firebase config) are set,
 * these hooks allow seamless migration from localStorage to a live cloud DB
 * without changing any UI components.
 */
export const CLOUD_CONFIG = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  isCloudEnabled: Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ),
};

const KEYS = {
  STUDENTS: 'classpulse_students_v2',
  RULES: 'classpulse_rules_v2',
  ROUTINES: 'classpulse_routines_v2',
  LOGS: 'classpulse_logs_v2',
  BOSS: 'classpulse_boss_v2',
  STORE: 'classpulse_store_v2',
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

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    saveDailySnapshot();
  } catch (err) {
    console.warn('localStorage write failed:', err);
  }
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
      storeItems: readLocal(KEYS.STORE, defaultStoreItems),
    };
    localStorage.setItem(snapKey, JSON.stringify(snapshot));
  } catch {
    // Ignore quota errors on snapshots
  }
}

export const classroomApi = {
  // ─── Students ──────────────────────────────────────────────
  async getStudents() {
    return readLocal(KEYS.STUDENTS, defaultStudents);
  },

  async addStudent(name, avatar) {
    const students = readLocal(KEYS.STUDENTS, defaultStudents);
    const newStudent = {
      id: `student-${Date.now()}`,
      name: name.trim(),
      avatar: avatar || avatarOptions[students.length % avatarOptions.length],
      points: 0,
      streak: 0,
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

  async bulkImportStudents(namesList) {
    const cleaned = namesList
      .map(n => n.trim())
      .filter(Boolean)
      .slice(0, 50);

    const updated = cleaned.map((name, idx) => ({
      id: `student-${Date.now()}-${idx}`,
      name,
      avatar: avatarOptions[idx % avatarOptions.length],
      points: 0,
      streak: 0,
      history: [],
    }));
    writeLocal(KEYS.STUDENTS, updated);
    return updated;
  },

  async updateStudentPoints(studentId, points, reason) {
    const students = readLocal(KEYS.STUDENTS, defaultStudents);
    const target = students.find(s => s.id === studentId);
    if (!target) return { students, logs: readLocal(KEYS.LOGS, []), boss: readLocal(KEYS.BOSS, defaultBoss), justDefeated: false };

    const updatedStudents = students.map(s =>
      s.id === studentId
        ? {
            ...s,
            points: Math.max(0, s.points + points),
            streak: points > 0 ? (s.streak || 0) + 1 : 0,
            history: [...(s.history || []), { points, reason, time: new Date().toISOString() }],
          }
        : s
    );
    writeLocal(KEYS.STUDENTS, updatedStudents);

    const logs = readLocal(KEYS.LOGS, []);
    const newLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId,
      studentName: target.name,
      reason,
      points,
      timestamp: new Date().toISOString(),
    };
    const updatedLogs = [newLog, ...logs].slice(0, 300);
    writeLocal(KEYS.LOGS, updatedLogs);

    // Boss HP reaction
    const boss = readLocal(KEYS.BOSS, defaultBoss);
    let updatedBoss = boss;
    let justDefeated = false;
    if (boss.hp > 0) {
      const nextHp = Math.max(0, Math.min(boss.maxHp, boss.hp - points));
      justDefeated = boss.hp > 0 && nextHp === 0;
      updatedBoss = {
        ...boss,
        hp: nextHp,
        defeatedCount: justDefeated ? (boss.defeatedCount || 0) + 1 : boss.defeatedCount || 0,
      };
      writeLocal(KEYS.BOSS, updatedBoss);
    }

    return { students: updatedStudents, logs: updatedLogs, boss: updatedBoss, justDefeated };
  },

  // ─── Rules ─────────────────────────────────────────────────
  async getRules() {
    return readLocal(KEYS.RULES, defaultRules);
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
    return readLocal(KEYS.ROUTINES, defaultRoutines);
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

  // ─── Boss & Store ──────────────────────────────────────────
  async getBoss() {
    return readLocal(KEYS.BOSS, defaultBoss);
  },

  async saveBoss(boss) {
    writeLocal(KEYS.BOSS, boss);
    return boss;
  },

  async getStoreItems() {
    return readLocal(KEYS.STORE, defaultStoreItems);
  },

  async saveStoreItems(items) {
    writeLocal(KEYS.STORE, items);
    return items;
  },

  async redeemReward(studentId, cost, reason) {
    const students = readLocal(KEYS.STUDENTS, defaultStudents);
    const target = students.find(s => s.id === studentId);
    if (!target) return { students, logs: readLocal(KEYS.LOGS, []) };

    const updatedStudents = students.map(s =>
      s.id === studentId
        ? {
            ...s,
            points: Math.max(0, s.points - cost),
            history: [...(s.history || []), { points: -cost, reason, time: new Date().toISOString() }],
          }
        : s
    );
    writeLocal(KEYS.STUDENTS, updatedStudents);

    const logs = readLocal(KEYS.LOGS, []);
    const newLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId,
      studentName: target.name,
      reason,
      points: -cost,
      timestamp: new Date().toISOString(),
    };
    const updatedLogs = [newLog, ...logs].slice(0, 300);
    writeLocal(KEYS.LOGS, updatedLogs);

    return { students: updatedStudents, logs: updatedLogs };
  },

  // ─── Logs & Reset ──────────────────────────────────────────
  async getActivityLogs() {
    return readLocal(KEYS.LOGS, []);
  },

  async resetSemesterPoints() {
    const students = readLocal(KEYS.STUDENTS, defaultStudents);
    const updatedStudents = students.map(s => ({ ...s, points: 0, streak: 0, history: [] }));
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
      version: 3,
      exportedAt: new Date().toISOString(),
      teacher: 'Sahila Mammadli',
      students: readLocal(KEYS.STUDENTS, defaultStudents),
      rules: readLocal(KEYS.RULES, defaultRules),
      routines: readLocal(KEYS.ROUTINES, defaultRoutines),
      logs: readLocal(KEYS.LOGS, []),
      boss: readLocal(KEYS.BOSS, defaultBoss),
      storeItems: readLocal(KEYS.STORE, defaultStoreItems),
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
          if (data.storeItems) writeLocal(KEYS.STORE, data.storeItems);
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
        s.points >= 150 ? 'Level 5 Legend' :
        s.points >= 100 ? 'Level 4 Superstar' :
        s.points >= 60 ? 'Level 3 Champion' :
        s.points >= 30 ? 'Level 2 Explorer' : 'Level 1 Rookie';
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
