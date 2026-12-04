// Formatting helpers for the Side B panel. Plain ESM so Node's test runner can import them.

const compactNumber = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'always' });

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function formatSubscribers(count) {
  if (count === null || count === undefined) return null;
  return `${compactNumber.format(count)} ${count === 1 ? 'subscriber' : 'subscribers'}`;
}

export function formatAge(iso, now = new Date()) {
  const elapsed = now.getTime() - new Date(iso).getTime();
  if (!(elapsed >= MINUTE)) return 'just now'; // also catches future dates and invalid input

  if (elapsed < HOUR) return relativeTime.format(-Math.floor(elapsed / MINUTE), 'minute');
  if (elapsed < DAY) return relativeTime.format(-Math.floor(elapsed / HOUR), 'hour');

  const days = Math.floor(elapsed / DAY);
  if (days < 7) return relativeTime.format(-days, 'day');
  if (days < 30) return relativeTime.format(-Math.floor(days / 7), 'week');
  if (days < 365) return relativeTime.format(-Math.floor(days / 30), 'month');
  return relativeTime.format(-Math.floor(days / 365), 'year');
}

export function hasSideBData(data) {
  const title = data?.channel?.title;
  return typeof title === 'string' && title.length > 0 && Array.isArray(data.videos) && data.videos.length > 0;
}
