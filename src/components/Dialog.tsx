import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import styles from './Dialog.module.css';

export interface DialogProps {
  title: string;
  /** Adds a title bar with this icon and a close button. For windows that show information and ask for nothing. */
  icon?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Render it to open it and remove it to close it. The browser's dialog element keeps focus inside,
 * closes on Escape and returns focus to where it was.
 */
export function Dialog({ title, icon, onClose, children }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect closes it while it is still on the page. Later the browser could not return the focus.
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={`${styles.dialog} ${icon ? styles.wide : ''}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={icon ? styles.bar : undefined}>
        {icon && <span className={styles.icon}>{icon}</span>}
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {icon && (
          <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
            <svg width="1rem" height="1rem" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 2l12 12M14 2L2 14" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        )}
      </div>
      {children}
    </dialog>
  );
}

/** The row of buttons at the bottom of a dialog. Put the main action last. */
export function DialogActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}
