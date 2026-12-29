import { RESPONSE_TARGET_MINUTES, type AlertSummary } from './types';

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

/** When an alert must be taken by. Null once someone has taken it or it is closed. */
export function responseDueAt(
  alert: Pick<AlertSummary, 'createdAt' | 'acknowledgedAt' | 'severity' | 'status'>,
): number | null {
  if (alert.acknowledgedAt || alert.status === 'closed') return null;
  return Date.parse(alert.createdAt) + RESPONSE_TARGET_MINUTES[alert.severity] * MINUTE;
}

const SHIFTS = [
  { name: 'Morning shift', startHour: 6 },
  { name: 'Afternoon shift', startHour: 14 },
  { name: 'Night shift', startHour: 22 },
];

/** Eight-hour shifts starting at 06:00, 14:00 and 22:00 in the local time zone. */
export function currentShift(now: Date): { name: string; startsAt: Date; endsAt: Date } {
  const startsAt = new Date(now);
  startsAt.setMinutes(0, 0, 0);
  const hour = now.getHours();
  const shift = hour >= 22 || hour < 6 ? SHIFTS[2] : hour >= 14 ? SHIFTS[1] : SHIFTS[0];
  startsAt.setHours(shift.startHour);
  if (hour < 6) startsAt.setDate(startsAt.getDate() - 1);
  return { name: shift.name, startsAt, endsAt: new Date(startsAt.getTime() + 8 * HOUR) };
}
