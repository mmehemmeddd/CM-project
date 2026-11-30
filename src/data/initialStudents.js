// 30-student classroom roster
// Replace these placeholder names anytime, or use "Bulk Edit / Import 30 Students" in Settings.

const STUDENT_NAMES = [
  'Aiden Carter',
  'Bella Martinez',
  'Caleb Thompson',
  'Chloe Anderson',
  'Daniel Brooks',
  'Elena Rivera',
  'Ethan Bennett',
  'Fiona Campbell',
  'Gabriel Foster',
  'Hannah Collins',
  'Isaac Morgan',
  'Jasmine Patel',
  'Kevin Nguyen',
  'Layla Cooper',
  'Lucas Reed',
  'Maya Richardson',
  'Nathaniel Kim',
  'Nora Jenkins',
  'Oliver Hayes',
  'Penelope Price',
  'Quinn Sanders',
  'Riley Wood',
  'Samuel Barnes',
  'Scarlett Ross',
  'Thomas Henderson',
  'Uma Sharma',
  'Victor Coleman',
  'Willow Perry',
  'Xavier Powell',
  'Zoe Butler',
];

const AVATARS = [
  '🧑‍🎓', '👧', '👦', '👩‍🎓', '👨‍🎓', '🧒', '🦊', '🐼', '🦁', '🐯',
  '🐸', '🦉', '🦄', '🐝', '🦋', '🐢', '🐙', '🐬', '🦕', '🚀',
  '🌟', '🎨', '🎵', '⚽', '🏀', '📚', '🔬', '🧩', '🎮', '🌈',
];

export const initialStudents = STUDENT_NAMES.map((name, idx) => ({
  id: `student-${idx + 1}`,
  name,
  avatar: AVATARS[idx % AVATARS.length],
  points: 0,
  streak: 0,
  history: [],
}));
