// Default sample data for ClassPulse

export const defaultStudents = [
  { id: '1', name: 'Emma Johnson', avatar: '🧑‍🎓', points: 45, history: [] },
  { id: '2', name: 'Liam Smith', avatar: '👦', points: 30, history: [] },
  { id: '3', name: 'Sophia Williams', avatar: '👧', points: 60, history: [] },
  { id: '4', name: 'Noah Brown', avatar: '🧒', points: 25, history: [] },
  { id: '5', name: 'Olivia Davis', avatar: '👩‍🎓', points: 50, history: [] },
  { id: '6', name: 'James Wilson', avatar: '👨‍🎓', points: 35, history: [] },
];

export const defaultRules = [
  { id: '1', text: 'Raise your hand to speak', icon: '✋', color: 'bg-primary-100 text-primary-700' },
  { id: '2', text: 'Respect everyone', icon: '💙', color: 'bg-blue-100 text-blue-700' },
  { id: '3', text: 'Keep the classroom tidy', icon: '🧹', color: 'bg-emerald-100 text-emerald-700' },
  { id: '4', text: 'Stay focused', icon: '🎯', color: 'bg-amber-100 text-amber-700' },
];

export const defaultRoutines = [
  { id: '1', text: 'Morning Check-in', done: false, icon: '☀️' },
  { id: '2', text: 'Group Work Transition', done: false, icon: '👥' },
  { id: '3', text: 'End-of-Day Wrap-up', done: false, icon: '🌙' },
];

export const rewardReasons = [
  { label: 'Active Participation', points: 10, icon: '🙋' },
  { label: 'Homework Complete', points: 15, icon: '📝' },
  { label: 'Helping a Peer', points: 10, icon: '🤝' },
  { label: 'Great Focus', points: 5, icon: '🧠' },
];

export const penaltyReasons = [
  { label: 'Talking Out of Turn', points: -5, icon: '🗣️' },
  { label: 'Late to Class', points: -10, icon: '⏰' },
  { label: 'Phone Distraction', points: -15, icon: '📱' },
  { label: 'Missing Homework', points: -10, icon: '📋' },
];

export const avatarOptions = ['🧑‍🎓', '👦', '👧', '🧒', '👩‍🎓', '👨‍🎓', '👶', '🧑', '👩', '👨', '🦸', '🦹', '🧙', '🧝', '🧚'];

export const levelBadges = [
  { min: 0, max: 29, level: 1, name: 'Rookie', color: 'bg-slate-200 text-slate-700', emoji: '🌱' },
  { min: 30, max: 59, level: 2, name: 'Explorer', color: 'bg-blue-200 text-blue-700', emoji: '🔍' },
  { min: 60, max: 99, level: 3, name: 'Champion', color: 'bg-emerald-200 text-emerald-700', emoji: '🏆' },
  { min: 100, max: 149, level: 4, name: 'Superstar', color: 'bg-amber-200 text-amber-700', emoji: '⭐' },
  { min: 150, max: Infinity, level: 5, name: 'Legend', color: 'bg-purple-200 text-purple-700', emoji: '👑' },
];
