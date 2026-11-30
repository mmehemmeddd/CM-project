import { initialStudents } from './initialStudents.js';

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

export const defaultGradebook = {
  columns: [
    { id: 'col-1', title: 'Unit 1 Quiz', maxScore: 100, weight: 20, assignmentId: 'assign-1' },
    { id: 'col-2', title: 'Midterm Exam', maxScore: 100, weight: 35 },
    { id: 'col-3', title: 'Class Project', maxScore: 100, weight: 20, assignmentId: 'assign-2' },
  ],
  participationWeight: 15,
  attendanceWeight: 10,
  syncParticipation: true,
  syncAttendance: true,
  scores: {}, // { [studentId]: { [colId]: number } }
  feedback: {}, // { [studentId]: { [colId]: string } }
};

export const defaultAttendance = {}; // { [YYYY-MM-DD]: { [studentId]: { status: 'P'|'L'|'A'|'E', note: string } } }

export const defaultAssignments = [
  {
    id: 'assign-1',
    title: 'Unit 1 Quiz: Fractions & Ratios',
    category: 'Quiz',
    instructions: 'Solve all 10 fraction comparison and simplification problems. Show your work clearly.',
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    maxPoints: 100,
    weight: 20,
    attachment: null,
    submissions: {}, // { [studentId]: { text, link, fileName, submittedAt, status: 'Submitted'|'Late', score, feedback, gradedAt } }
    createdAt: new Date().toISOString(),
  },
  {
    id: 'assign-2',
    title: 'Creative Storytelling Project',
    category: 'Project',
    instructions: 'Write a 3-paragraph creative story with a clear topic sentence and vivid supporting details.',
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
    maxPoints: 100,
    weight: 20,
    attachment: null,
    submissions: {},
    createdAt: new Date().toISOString(),
  },
];

export const defaultLessonPlans = [
  {
    id: 'lp-1',
    order: 0,
    published: true,
    topic: 'Fractions & Real-World Ratios',
    grade: 'Grade 5 • Mathematics',
    date: new Date().toISOString().slice(0, 10),
    objectives: 'Students will compare, simplify, and apply fractions in everyday word problems.',
    readingMaterial: 'Review numerator and denominator relationships. Equivalent fractions represent the same part of a whole.',
    videoUrl: '',
    warmUp: '5-minute mental math fraction flashcard challenge (+5 pts for quick answers).',
    mainActivity: 'Group station rotation using visual fraction bars and peer problem-solving.',
    homework: 'Complete Unit 1 Quiz in the Assignments tab.',
    linkedRules: ['Raise your hand to speak', 'Stay focused'],
    attachments: [],
  },
  {
    id: 'lp-2',
    order: 1,
    published: true,
    topic: 'Creative Storytelling & Paragraph Structure',
    grade: 'Grade 5 • English Language Arts',
    date: new Date().toISOString().slice(0, 10),
    objectives: 'Identify topic sentences, supporting details, and write a vivid 3-paragraph story.',
    readingMaterial: 'Every strong paragraph begins with a clear topic sentence, followed by 2–3 supporting details and a concluding thought.',
    videoUrl: '',
    warmUp: 'Random Picker storytelling prompt: 2-sentence opening hook.',
    mainActivity: 'Paired peer review workshop with constructive feedback rubric.',
    homework: 'Submit draft in Creative Storytelling Project.',
    linkedRules: ['Respect everyone', 'Keep the classroom tidy'],
    attachments: [],
  },
];
