import { levelBadges } from '../data/defaults.js';

export function getLevelInfo(points) {
  const current = levelBadges.find(l => points >= l.min && points <= l.max) || levelBadges[0];
  const nextIndex = levelBadges.findIndex(l => l.level === current.level) + 1;
  const next = nextIndex < levelBadges.length ? levelBadges[nextIndex] : null;

  let progressPct = 100;
  let ptsToNext = 0;
  if (next) {
    const span = next.min - current.min;
    const earnedInLevel = Math.max(0, points - current.min);
    progressPct = Math.min(100, Math.round((earnedInLevel / span) * 100));
    ptsToNext = Math.max(0, next.min - points);
  }

  return { current, next, progressPct, ptsToNext };
}

export const ACHIEVEMENT_DEFINITIONS = [
  {
    id: 'sharpshooter',
    emoji: '🎯',
    name: 'Sharpshooter',
    description: '5+ homework completions',
    check: (s) =>
      (s.history || []).filter(h => h.points > 0 && /homework/i.test(h.reason)).length >= 5,
  },
  {
    id: 'team_hero',
    emoji: '🤝',
    name: 'Team Hero',
    description: 'Helped peers 3+ times',
    check: (s) =>
      (s.history || []).filter(h => h.points > 0 && /help|peer/i.test(h.reason)).length >= 3,
  },
  {
    id: 'unstoppable',
    emoji: '🔥',
    name: 'Unstoppable',
    description: '5x+ positive streak',
    check: (s) => (s.bestStreak || s.streak || 0) >= 5,
  },
  {
    id: 'zen_master',
    emoji: '🤫',
    name: 'Zen Master',
    description: 'Zero rule warnings (3+ rewards)',
    check: (s) => {
      const hist = s.history || [];
      const positives = hist.filter(h => h.points > 0).length;
      const warnings = hist.filter(h => h.points < 0 && !/redeemed|mystery box/i.test(h.reason)).length;
      return positives >= 3 && warnings === 0;
    },
  },
];

export function getStudentBadges(student) {
  return ACHIEVEMENT_DEFINITIONS.filter(b => b.check(student));
}
