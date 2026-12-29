import type { ReactNode } from 'react';
import styles from './DetailList.module.css';

export interface DetailListProps {
  items: { label: string; value: ReactNode }[];
  /** Use for values an analyst compares character by character, such as hashes and addresses. */
  monospace?: boolean;
}

/** Label and value pairs. */
export function DetailList({ items, monospace = false }: DetailListProps) {
  return (
    <dl className={`${styles.list} ${monospace ? styles.mono : ''}`}>
      {items.map((item) => (
        <div key={item.label} className={styles.row}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
