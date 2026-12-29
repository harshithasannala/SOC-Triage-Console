import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';

export interface PageHeaderProps {
  title: string;
  /** A BackButton. It stands beside the title, and above it on phones. */
  back?: ReactNode;
  /** Badges or a short line of context below the title. */
  context?: ReactNode;
  actions?: ReactNode;
}

/** The top of every screen. It holds the only level 1 heading. */
export function PageHeader({ title, back, context, actions }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.start}>
        {back && <div className={styles.back}>{back}</div>}
        <div className={styles.text}>
          <h1 className={styles.title}>{title}</h1>
          {context && <div className={styles.context}>{context}</div>}
        </div>
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
