import { addDays, currentStreak, dayKey, greeting, lastNDays, startOfDay } from './date';

const key = (offset: number) => dayKey(addDays(startOfDay(), offset));

describe('date utils', () => {
  it('builds local YYYY-MM-DD keys', () => {
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('returns the last N days ending today, oldest first', () => {
    const days = lastNDays(7);
    expect(days).toHaveLength(7);
    expect(dayKey(days[6])).toBe(key(0));
    expect(dayKey(days[0])).toBe(key(-6));
  });

  describe('currentStreak', () => {
    it('is zero without activity', () => {
      expect(currentStreak([])).toBe(0);
    });

    it('counts consecutive days ending today', () => {
      expect(currentStreak([key(0), key(-1), key(-2), key(-4)])).toBe(3);
    });

    it('keeps the streak alive when today is not done yet', () => {
      expect(currentStreak([key(-1), key(-2)])).toBe(2);
    });

    it('breaks after a missed day', () => {
      expect(currentStreak([key(-2), key(-3)])).toBe(0);
    });
  });

  it('greets by time of day', () => {
    expect(greeting(new Date(2026, 0, 1, 8))).toBe('Bom dia');
    expect(greeting(new Date(2026, 0, 1, 14))).toBe('Boa tarde');
    expect(greeting(new Date(2026, 0, 1, 21))).toBe('Boa noite');
  });
});
