// Student classroom roster

const STUDENT_NAMES = [
  'Sona Hüseynova',
  'Gültən Rəhimova',
  'Fərid Şahaliyev',
  'Qalib Kərimov',
  'Solmaz Hacızadə',
];

const AVATARS = ['👩‍🎓', '👧', '👨‍🎓', '👦', '🌟'];

export const initialStudents = STUDENT_NAMES.map((name, idx) => ({
  id: `student-${idx + 1}`,
  name,
  avatar: AVATARS[idx % AVATARS.length],
  points: 0,
  streak: 0,
  bestStreak: 0,
  history: [],
}));
