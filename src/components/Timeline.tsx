import type { ReactNode } from 'react';
import styles from './Timeline.module.css';

export interface TimelineItem {
  id: string;
  /** ISO 8601 time, used by the time element. */
  at: string;
  /** The time as shown to the analyst. */
  time: string;
  /** A short type, for example "Process". */
  tag?: string;
  title: ReactNode;
  children?: ReactNode;
  /** Marks the event the rest of the timeline leads up to. */
  highlight?: boolean;
}

/** Events in time order. */
export function Timeline({ label, items }: { label: string; items: TimelineItem[] }) {
  return (
    <ol aria-label={label}>
      {items.map((item) => (
        <li key={item.id} className={`${styles.item} ${item.highlight ? styles.highlight : ''}`}>
          <time dateTime={item.at} className={styles.time}>
            {item.time}
          </time>
          <div className={styles.content}>
            <p className={styles.title}>
              {item.tag && <span className={styles.tag}>{item.tag}</span>}
              {item.title}
            </p>
            {item.children}
          </div>
        </li>
      ))}
    </ol>
  );
}
