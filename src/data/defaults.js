import { initialStudents } from './initialStudents';

export const defaultStudents = initialStudents;

export const defaultRules = [
  { id: '1', text: 'Raise your hand to speak', icon: '✋', color: 'bg-primary-100 text-primary-700' },
  { id: '2', text: 'Respect everyone', icon: '💙', color: 'bg-blue-100 text-blue-700' },
  { id: '3', text: 'Keep the classroom tidy', icon: '🧹', color: 'bg-emerald-100 text-emerald-700' },
  { id: '4', text: 'Stay focused', icon: '🎯', color: 'bg-amber-100 text-amber-700' },
];

export const defaultRoutines = [
  { id: '1', text: 'Morning Check-in', done: false, icon: '☀️' },
  { id: '2', text: 'Group Work Transition', done: false, icon: '👥' },
  { id: '3', text: 'Independent Study', done: false, icon: '📖' },
  { id: '4', text: 'End-of-Day Wrap-up', done: false, icon: '🌙' },
];

// Weighted Point Categories
export const academicRewards = [
  { label: 'Homework Complete', points: 15, icon: '📝', category: 'Academic' },
  { label: 'Quiz / Project Excellence', points: 20, icon: '🎓', category: 'Academic' },
  { label: 'Extra Credit Mastery', points: 15, icon: '💡', category: 'Academic' },
];

export const behaviorRewards = [
  { label: 'Active Participation', points: 10, icon: '🙋', category: 'Behavior & Kindness' },
  { label: 'Helping a Peer', points: 10, icon: '🤝', category: 'Behavior & Kindness' },
  { label: 'Great Focus', points: 5, icon: '🧠', category: 'Behavior & Kindness' },
  { label: 'Kindness & Leadership', points: 10, icon: '💖', category: 'Behavior & Kindness' },
];

export const rewardReasons = [...academicRewards, ...behaviorRewards];

export const penaltyReasons = [
  { label: 'Talking Out of Turn', points: -5, icon: '🗣️', category: 'Rule Violations' },
  { label: 'Late to Class', points: -10, icon: '⏰', category: 'Rule Violations' },
  { label: 'Phone Distraction', points: -15, icon: '📱', category: 'Rule Violations' },
  { label: 'Missing Homework', points: -10, icon: '📋', category: 'Rule Violations' },
];

export const avatarOptions = [
  '🧑‍🎓', '👦', '👧', '🧒', '👩‍🎓', '👨‍🎓', '🦊', '🐼',
  '🦁', '🐸', '🦉', '🦄', '🚀', '🌟', '🎨', '📚',
];

export const levelBadges = [
  { min: 0, max: 49, level: 1, name: 'Rookie', color: 'bg-slate-200 text-slate-700', emoji: '🌱' },
  { min: 50, max: 119, level: 2, name: 'Explorer', color: 'bg-blue-200 text-blue-700', emoji: '🔍' },
  { min: 120, max: 219, level: 3, name: 'Achiever', color: 'bg-emerald-200 text-emerald-700', emoji: '🏆' },
  { min: 220, max: 349, level: 4, name: 'Master', color: 'bg-amber-200 text-amber-700', emoji: '⭐' },
  { min: 350, max: Infinity, level: 5, name: 'Legend', color: 'bg-purple-200 text-purple-700', emoji: '👑' },
];

export const defaultBoss = {
  name: 'The Noise Dragon',
  emoji: '🐉',
  maxHp: 200,
  hp: 200,
  level: 1,
  reward: '5-Minute Dance Party & Free Time!',
  defeatedCount: 0,
};

export const defaultStoreItems = [
  { id: 'store-1', name: 'Choose Seat for a Day', cost: 50, icon: '💺', description: 'Pick any seat in the classroom for the whole day!' },
  { id: 'store-2', name: 'Homework Pass', cost: 100, icon: '🎟️', description: 'Skip one regular homework assignment!' },
  { id: 'store-3', name: 'DJ for 5 Mins', cost: 75, icon: '🎧', description: 'Pick the classroom playlist for 5 minutes!' },
  { id: 'store-4', name: 'Teacher Helper Badge', cost: 30, icon: '🏅', description: 'Be the official classroom helper today!' },
];

export const mysteryBoxRewards = [
  { name: 'Bonus +25 Points!', icon: '💎', bonusPoints: 25, description: 'Jackpot! You won 25 extra points!' },
  { name: 'Pencil & Sticker Pack', icon: '🎨', bonusPoints: 0, description: 'Claim a cool sticker or pencil from the teacher!' },
  { name: 'Line Leader Today', icon: '🚩', bonusPoints: 0, description: 'You lead the class line for the rest of the day!' },
  { name: 'Mini Homework Pass', icon: '📜', bonusPoints: 0, description: 'Skip 2 questions on your next worksheet!' },
  { name: 'High-Five + 15 Pts', icon: '🙌', bonusPoints: 15, description: 'Awesome luck! +15 bonus points!' },
  { name: 'Pick Class Brain Break', icon: '🕺', bonusPoints: 0, description: 'Choose the next 2-minute brain break video!' },
];

export const defaultGradebook = {
  columns: [
    { id: 'col-1', title: 'Unit 1 Quiz', maxScore: 100, weight: 20 },
    { id: 'col-2', title: 'Midterm Exam', maxScore: 100, weight: 40 },
    { id: 'col-3', title: 'Class Project', maxScore: 100, weight: 25 },
  ],
  participationWeight: 15,
  syncParticipation: true,
  scores: {}, // { [studentId]: { [colId]: number } }
};

export const defaultLessonPlans = [
  {
    id: 'lp-1',
    topic: 'Fractions & Real-World Ratios',
    grade: 'Grade 5 • Mathematics',
    date: new Date().toISOString().slice(0, 10),
    objectives: 'Students will compare, simplify, and apply fractions in everyday word problems.',
    warmUp: '5-minute mental math fraction flashcard challenge (+5 pts for quick answers).',
    mainActivity: 'Group station rotation using visual fraction bars and peer problem-solving.',
    homework: 'Complete Worksheet B (Problems 1–10) in notebook.',
    linkedRules: ['Raise your hand to speak', 'Stay focused'],
    attachments: [],
  },
  {
    id: 'lp-2',
    topic: 'Creative Storytelling & Paragraph Structure',
    grade: 'Grade 5 • English Language Arts',
    date: new Date().toISOString().slice(0, 10),
    objectives: 'Identify topic sentences, supporting details, and write a vivid 3-paragraph story.',
    warmUp: 'Random Picker storytelling prompt: 2-sentence opening hook.',
    mainActivity: 'Paired peer review workshop with constructive feedback rubric.',
    homework: 'Polish final draft and bring for tomorrow’s gallery walk.',
    linkedRules: ['Respect everyone', 'Keep the classroom tidy'],
    attachments: [],
  },
];
