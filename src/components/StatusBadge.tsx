import type { AlertStatus, CaseStatus } from '../../shared/types';
import { statusLabels } from '../labels';
import styles from './StatusBadge.module.css';

/** The state of an alert or a case. The dot is empty, half full or full, so it reads without colour. */
export function StatusBadge({ status }: { status: AlertStatus | CaseStatus }) {
  return (
    <span className={`${styles.status} ${styles[status]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {statusLabels[status]}
    </span>
  );
}
