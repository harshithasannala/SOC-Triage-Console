import type { AlertSummary } from '../../shared/types';
import { HOUR, responseDueAt } from '../../shared/time';
import { formatDuration } from '../app/time';
import styles from './DueTime.module.css';

/** How long is left to take an alert, or how late it is. The last hour counts as soon. */
export function DueTime({ alert, now }: { alert: AlertSummary; now: number }) {
  const dueAt = responseDueAt(alert);
  if (dueAt === null) {
    return alert.status === 'closed' ? (
      <span className={styles.done}>Done</span>
    ) : (
      <span className={styles.taken}>Taken</span>
    );
  }
  const remaining = dueAt - now;
  if (remaining < 0) return <span className={styles.overdue}>{formatDuration(-remaining)} overdue</span>;
  return <span className={remaining <= HOUR ? styles.soon : undefined}>Due in {formatDuration(remaining)}</span>;
}
