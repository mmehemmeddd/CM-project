// Default sample data for ClassPulse

export const defaultStudents = [
  { id: '1', name: 'Emma Johnson', avatar: '🧑‍🎓', points: 65, streak: 3, history: [] },
  { id: '2', name: 'Liam Smith', avatar: '👦', points: 40, streak: 1, history: [] },
  { id: '3', name: 'Sophia Williams', avatar: '👧', points: 85, streak: 4, history: [] },
  { id: '4', name: 'Noah Brown', avatar: '🧒', points: 25, streak: 0, history: [] },
  { id: '5', name: 'Olivia Davis', avatar: '👩‍🎓', points: 55, streak: 2, history: [] },
  { id: '6', name: 'James Wilson', avatar: '👨‍🎓', points: 35, streak: 0, history: [] },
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
