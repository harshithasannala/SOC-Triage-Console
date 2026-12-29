import type { ReactNode } from 'react';
import styles from './StatTile.module.css';

export interface StatTileProps {
  label: string;
  value: string | number;
  /** One short line that explains the number or links to the alerts behind it. */
  detail?: ReactNode;
  /** Marks a number that needs action. The detail line must say why. */
  needsAction?: boolean;
}

export function StatTile({ label, value, detail, needsAction = false }: StatTileProps) {
  return (
    <div className={`${styles.tile} ${needsAction ? styles.action : ''}`}>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>{value}</p>
      {detail && <p className={styles.detail}>{detail}</p>}
    </div>
  );
}
