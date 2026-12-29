import { describe, expect, it } from 'vitest';
import { currentShift, HOUR, MINUTE, responseDueAt } from '../../shared/time';
import { formatDuration } from '../../src/app/time';

describe('formatDuration', () => {
  it.each([
    [0, '0 min'],
    [45 * MINUTE, '45 min'],
    [3 * HOUR + 10 * MINUTE, '3 h 10 min'],
    [2 * HOUR, '2 h'],
    [52 * HOUR, '2 d 4 h'],
    [-5 * MINUTE, '0 min'],
  ])('%i ms is "%s"', (milliseconds, text) => {
    expect(formatDuration(milliseconds)).toBe(text);
  });
});

describe('currentShift', () => {
  it.each([
    [6, 'Morning shift', 6],
    [13, 'Morning shift', 6],
    [14, 'Afternoon shift', 14],
    [23, 'Night shift', 22],
    [2, 'Night shift', 22],
  ])('at %i:00 it is the %s', (hour, name, startHour) => {
    const now = new Date(2026, 11, 23, hour, 30);
    const shift = currentShift(now);
    expect(shift.name).toBe(name);
    expect(shift.startsAt.getHours()).toBe(startHour);
    expect(shift.startsAt <= now && now < shift.endsAt).toBe(true);
  });
});

describe('responseDueAt', () => {
  const alert = { createdAt: '2026-12-23T10:00:00Z', acknowledgedAt: null, severity: 'critical', status: 'new' } as const;

  it('gives critical alerts 15 minutes', () => {
    expect(responseDueAt(alert)).toBe(Date.parse('2026-12-23T10:15:00Z'));
  });
  it('stops counting once the alert is taken', () => {
    expect(responseDueAt({ ...alert, acknowledgedAt: '2026-12-23T10:05:00Z' })).toBeNull();
  });
});
