import type { ReactNode } from 'react';
import styles from './Banner.module.css';

export interface BannerProps {
  tone: 'warning' | 'success' | 'danger';
  children: ReactNode;
  action?: ReactNode;
}

/** A message about the state of the whole console or a finished task that stays on the page. */
export function Banner({ tone, children, action }: BannerProps) {
  return (
    <div className={`${styles.banner} ${styles[tone]}`} role={tone === 'danger' ? 'alert' : 'status'}>
      <div>{children}</div>
      {action}
    </div>
  );
}
