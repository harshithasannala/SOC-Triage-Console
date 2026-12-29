import type { ComponentProps } from 'react';
import { Kbd } from './Kbd';
import styles from './Button.module.css';

export interface ButtonProps extends ComponentProps<'button'> {
  /** Use one primary button for the main action of a screen or dialog. */
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger';
  /** The key that does the same thing. Shown on the button and announced to screen readers. */
  shortcut?: string;
}

export function Button({ variant = 'secondary', shortcut, children, className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
      aria-keyshortcuts={shortcut}
      {...props}
    >
      {children}
      {shortcut && (
        <span aria-hidden="true" className={styles.shortcut}>
          <Kbd>{shortcut.toUpperCase()}</Kbd>
        </span>
      )}
    </button>
  );
}
