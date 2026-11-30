// LocalStorage persistence utilities

const STORAGE_KEYS = {
  STUDENTS: 'classpulse_students',
  RULES: 'classpulse_rules',
  ROUTINES: 'classpulse_routines',
  LOGS: 'classpulse_logs',
  BOSS: 'classpulse_boss',
  STORE: 'classpulse_store',
};

export function loadState(key) {
  try {
    const data = localStorage.getItem(STORAGE_KEYS[key]);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function saveState(key, value) {
  try {
    localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(value));
  } catch (e) {
    console.warn('Failed to save to localStorage:', e);
  }
}

export function exportAllData(students, rules, routines, logs, boss, storeItems) {
  const data = {
    version: 2,
    exportedAt: new Date().toISOString(),
    students,
    rules,
    routines,
    logs,
    boss,
    storeItems,
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `classpulse-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.students && data.rules && data.routines) {
          resolve(data);
        } else {
          reject(new Error('Invalid backup file format'));
        }
      } catch {
        reject(new Error('Could not parse backup file'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsText(file);
  });
}

export { STORAGE_KEYS };
