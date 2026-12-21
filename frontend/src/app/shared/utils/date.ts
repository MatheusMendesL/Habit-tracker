/** Local-calendar helpers. Keys are YYYY-MM-DD in the user's timezone. */

export function dayKey(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function startOfDay(date = new Date()): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function todayKey(): string {
  return dayKey(new Date());
}

/** Consecutive days with activity, ending today (or yesterday if today is still open). */
export function currentStreak(keys: Iterable<string>): number {
  const set = new Set(keys);
  let cursor = startOfDay();
  if (!set.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  let streak = 0;
  while (set.has(dayKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function lastNDays(n: number): Date[] {
  const today = startOfDay();
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)));
}

export function greeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 5) return 'Boa noite';
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

const relative = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });
const longDay = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

export function dayLabel(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const diff = Math.round((date.getTime() - startOfDay().getTime()) / 86_400_000);
  if (diff === 0 || diff === -1) return capitalize(relative.format(diff, 'day'));
  return capitalize(longDay.format(date));
}

export function longDate(date = new Date()): string {
  return capitalize(longDay.format(date));
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
