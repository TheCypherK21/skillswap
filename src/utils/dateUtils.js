export const MINUTE_MS = 60_000;
export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

export function toTimestamp(value) {
  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function addMinutes(isoDate, minutes) {
  const timestamp = toTimestamp(isoDate);
  if (timestamp === null) throw new Error("Invalid date supplied.");
  return new Date(timestamp + minutes * MINUTE_MS).toISOString();
}

export function getEndTime(startTime, durationMinutes) {
  const start = toTimestamp(startTime);
  if (start === null || !Number.isFinite(durationMinutes)) return null;
  return start + durationMinutes * MINUTE_MS;
}

/** Half-open interval comparison: touching endpoints do not overlap. */
export function intervalsOverlap(startA, durationA, startB, durationB) {
  const aStart = toTimestamp(startA);
  const bStart = toTimestamp(startB);
  if (aStart === null || bStart === null) return false;
  const aEnd = aStart + durationA * MINUTE_MS;
  const bEnd = bStart + durationB * MINUTE_MS;
  return aStart < bEnd && aEnd > bStart;
}

export function isFuture(value, now = new Date()) {
  const timestamp = toTimestamp(value);
  return timestamp !== null && timestamp > now.getTime();
}

export function isWithinNextSevenDays(value, now = new Date()) {
  const timestamp = toTimestamp(value);
  const current = now.getTime();
  return timestamp !== null && timestamp > current && timestamp <= current + 7 * DAY_MS;
}

export function formatDateTime(isoDate) {
  const timestamp = toTimestamp(isoDate);
  if (timestamp === null) return "Invalid date";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(timestamp));
}
