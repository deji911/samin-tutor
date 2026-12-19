/**
 * Parse a YYYY-MM-DD (or ISO) string into local midnight without UTC day-shift.
 */
function parseLocalMidnight(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const isoDateMatch = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDateMatch) {
    const [, y, m, d] = isoDateMatch;
    const local = new Date(Number(y), Number(m) - 1, Number(d));
    return Number.isNaN(local.getTime()) ? null : local;
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

/**
 * Check whether a session date falls within the current calendar week (Monday-Sunday)
 * using local calendar dates so UTC timezone offsets never shift the day boundary.
 */
export function isDateInCurrentWeek(dateStr?: string | null): boolean {
  const target = parseLocalMidnight(dateStr);
  if (!target) return false;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const currentDay = today.getDay(); // 0 = Sun, 1 = Mon, ...
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + diffToMonday);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

  return target >= monday && target <= sunday;
}
