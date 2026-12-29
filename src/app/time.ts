import { useEffect, useState } from 'react';
import { HOUR, MINUTE } from '../../shared/time';

const DAY = 24 * HOUR;

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const clockWithSeconds = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const dateAndTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatClock = (at: string) => clock.format(new Date(at));
export const formatClockWithSeconds = (at: string) => clockWithSeconds.format(new Date(at));
export const formatDateTime = (at: string) => dateAndTime.format(new Date(at));

/** "45 min", "3 h 10 min", "2 d 4 h" */
export function formatDuration(milliseconds: number): string {
  const total = Math.max(0, milliseconds);
  if (total >= DAY) {
    const hours = Math.floor((total % DAY) / HOUR);
    return `${Math.floor(total / DAY)} d${hours ? ` ${hours} h` : ''}`;
  }
  const minutes = Math.floor((total % HOUR) / MINUTE);
  if (total >= HOUR) return `${Math.floor(total / HOUR)} h${minutes ? ` ${minutes} min` : ''}`;
  return `${minutes} min`;
}

/** The time now, updated every 30 seconds so ages and due times stay correct. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
