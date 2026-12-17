const minuteMs = 60 * 1000;

const startOfDay = (time: number): number => {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

const twoDigits = (value: number): string => String(value).padStart(2, '0');

/** "Good morning" before 12:00, "Good afternoon" before 17:00, otherwise "Good evening" (local time). */
export const greetingFor = (now: number): string => {
  const hour = new Date(now).getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

/** 24-hour local clock time: "10:42". */
export const formatClockTime = (time: number): string => {
  const date = new Date(time);
  return `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;
};

/**
 * Short relative day for activity rows: "10:42" today, "Yesterday", then "2 Dec" (adds the year when it differs).
 * Built by hand rather than with Intl so it is identical on every JS engine.
 */
export const formatActivityTime = (time: number, now: number): string => {
  const today = startOfDay(now);
  const day = startOfDay(time);
  if (day === today) return formatClockTime(time);
  const yesterday = startOfDay(today - 1);
  if (day === yesterday) return 'Yesterday';
  const date = new Date(time);
  const label = `${date.getDate()} ${monthNames[date.getMonth()]}`;
  return date.getFullYear() === new Date(now).getFullYear() ? label : `${label} ${date.getFullYear()}`;
};

/** "updated just now", "updated 1 min ago", "updated 3 hr ago". */
export const formatUpdatedAgo = (updatedAt: number, now: number): string => {
  const minutes = Math.floor(Math.max(0, now - updatedAt) / minuteMs);
  if (minutes < 1) return 'updated just now';
  if (minutes < 60) return `updated ${minutes} min ago`;
  return `updated ${Math.floor(minutes / 60)} hr ago`;
};

/** "10:42" today, or "2 Dec, 16:10" on an earlier day. */
export const formatTimelineTimestamp = (time: number, now: number): string => {
  if (startOfDay(time) === startOfDay(now)) return formatClockTime(time);
  const date = new Date(time);
  return `${date.getDate()} ${monthNames[date.getMonth()]}, ${formatClockTime(time)}`;
};

/** "10 Dec 2026 · 10:49" for receipts. */
export const formatReceiptDateTime = (time: number): string => {
  const date = new Date(time);
  return `${date.getDate()} ${monthNames[date.getMonth()]} ${date.getFullYear()} · ${formatClockTime(time)}`;
};
