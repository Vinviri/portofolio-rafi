import test from 'node:test';
import assert from 'node:assert/strict';
import { formatSubscribers, formatAge, hasSideBData } from './format.js';

const now = new Date('2026-12-04T12:00:00Z');

test('formatSubscribers', () => {
  assert.equal(formatSubscribers(null), null);
  assert.equal(formatSubscribers(1), '1 subscriber');
  assert.equal(formatSubscribers(0), '0 subscribers');
  assert.equal(formatSubscribers(999), '999 subscribers');
  assert.equal(formatSubscribers(1230), '1.2K subscribers');
  assert.equal(formatSubscribers(15300), '15.3K subscribers');
  assert.equal(formatSubscribers(1250000), '1.3M subscribers');
});

test('formatAge', () => {
  assert.equal(formatAge('2026-12-04T11:59:30Z', now), 'just now');
  assert.equal(formatAge('2026-12-04T12:02:00Z', now), 'just now'); // future: clock skew
  assert.equal(formatAge('2026-12-04T11:15:00Z', now), '45 minutes ago');
  assert.equal(formatAge('2026-12-04T07:00:00Z', now), '5 hours ago');
  assert.equal(formatAge('2026-12-03T12:00:00Z', now), '1 day ago');
  assert.equal(formatAge('2026-12-01T12:00:00Z', now), '3 days ago');
  assert.equal(formatAge('2026-11-20T12:00:00Z', now), '2 weeks ago');
  assert.equal(formatAge('2026-09-01T12:00:00Z', now), '3 months ago');
  assert.equal(formatAge('2024-11-01T12:00:00Z', now), '2 years ago');
});

test('hasSideBData', () => {
  const ok = { updatedAt: 'x', channel: { title: 'Rafi Satria' }, videos: [{ id: 'a' }] };
  assert.equal(hasSideBData(ok), true);
  assert.equal(hasSideBData(null), false);
  assert.equal(hasSideBData({}), false);
  assert.equal(hasSideBData({ ...ok, videos: [] }), false);
  assert.equal(hasSideBData({ ...ok, channel: {} }), false);
});
