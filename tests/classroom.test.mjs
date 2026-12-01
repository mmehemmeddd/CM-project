import test from 'node:test';
import assert from 'node:assert/strict';
import { getLevelInfo, getStudentBadges } from '../src/utils/badges.js';
import { initialStudents } from '../src/data/initialStudents.js';
import { sanitizeExternalUrl, isValidEmail, clampNumber } from '../src/utils/validation.js';

test('initialStudents contains the 5 configured students with 0 starting points', () => {
  assert.equal(initialStudents.length, 5);
  assert.deepEqual(
    initialStudents.map(s => s.name),
    [
      'Sona Hüseynova',
      'Gültən Rəhimova',
      'Fərid Şahaliyev',
      'Qalib Kərimov',
      'Solmaz Hacızadə',
    ]
  );
  initialStudents.forEach(s => {
    assert.equal(s.points, 0);
    assert.equal(s.streak, 0);
  });
});

test('getLevelInfo computes level thresholds and XP progress accurately', () => {
  const lv1 = getLevelInfo(25);
  assert.equal(lv1.current.level, 1);
  assert.equal(lv1.current.name, 'Rookie');
  assert.equal(lv1.ptsToNext, 25);

  const lv2 = getLevelInfo(50);
  assert.equal(lv2.current.level, 2);
  assert.equal(lv2.current.name, 'Explorer');

  const lv5 = getLevelInfo(400);
  assert.equal(lv5.current.level, 5);
  assert.equal(lv5.current.name, 'Legend');
  assert.equal(lv5.next, null);
  assert.equal(lv5.progressPct, 100);
});

test('getStudentBadges unlocks Sharpshooter, Team Hero, Unstoppable, and Zen Master', () => {
  const student = {
    id: 's1',
    points: 150,
    streak: 5,
    bestStreak: 5,
    history: [
      { points: 15, reason: 'Homework Complete' },
      { points: 15, reason: 'Homework Complete' },
      { points: 15, reason: 'Homework Complete' },
      { points: 15, reason: 'Homework Complete' },
      { points: 15, reason: 'Homework Complete' },
      { points: 10, reason: 'Helping a Peer' },
      { points: 10, reason: 'Helping a Peer' },
      { points: 10, reason: 'Helping a Peer' },
    ],
  };

  const badgeIds = getStudentBadges(student).map(b => b.id);
  assert.ok(badgeIds.includes('sharpshooter'));
  assert.ok(badgeIds.includes('team_hero'));
  assert.ok(badgeIds.includes('unstoppable'));
  assert.ok(badgeIds.includes('zen_master'));
});

test('sanitizeExternalUrl allows http/https and blocks javascript/data XSS payloads', () => {
  assert.equal(sanitizeExternalUrl('https://youtube.com/watch?v=123'), 'https://youtube.com/watch?v=123');
  assert.equal(sanitizeExternalUrl('http://example.com/resource'), 'http://example.com/resource');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeExternalUrl('not-a-url'), '');
  assert.equal(sanitizeExternalUrl(''), '');
});

test('isValidEmail and clampNumber validate inputs cleanly', () => {
  assert.equal(isValidEmail('muhammad.mammdv@gmail.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(clampNumber(120, 0, 100), 100);
  assert.equal(clampNumber(-5, 0, 100), 0);
  assert.equal(clampNumber('abc', 0, 100, 10), 10);
});
