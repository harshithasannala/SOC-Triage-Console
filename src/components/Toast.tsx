import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useShortcuts } from '../app/shortcuts';
import { Button } from './Button';
import styles from './Toast.module.css';

const VISIBLE_MS = 6000;
/** Longer, because the analyst has to read the message, decide and act. */
const VISIBLE_WITH_UNDO_MS = 10_000;

interface Toast {
  id: number;
  text: string;
  tone: 'success' | 'danger';
  undo?: () => void;
}

type ShowToast = (text: string, tone?: Toast['tone'], undo?: () => void) => void;

const ToastContext = createContext<ShowToast | null>(null);

/**
 * Confirms the result of an action without moving focus. Success messages go away on their own.
 * Error messages stay until they are dismissed, so they cannot be missed.
 * With "undo" the message gets a button and the U key, and it waits while the pointer or the focus is on it.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const [heldId, setHeldId] = useState<number | null>(null);

  const showToast = useCallback<ShowToast>((text, tone = 'success', undo) => {
    setToast((previous) => ({ id: (previous?.id ?? 0) + 1, text, tone, undo }));
  }, []);

  useEffect(() => {
    if (toast?.tone !== 'success' || toast.id === heldId) return;
    const timer = setTimeout(() => setToast(null), toast.undo ? VISIBLE_WITH_UNDO_MS : VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, heldId]);

  /** The buttons go away with the message, so the focus needs a new place. */
  const releaseFocus = () => {
    if (!document.activeElement?.closest('[role="status"]')) return;
    document.getElementById('main')?.focus({ preventScroll: true });
  };
  const undo = toast?.undo;
  const runUndo = () => {
    releaseFocus();
    // Stays in place of the button, so a double click does not reach what is behind it.
    showToast('Undoing…');
    undo?.();
  };
  useShortcuts(undo ? { u: runUndo } : {});

  return (
    <ToastContext value={showToast}>
      {children}
      <div className={styles.region} role="status" aria-label="Notifications">
        {toast && (
          <div
            key={toast.id}
            className={`${styles.toast} ${styles[toast.tone]}`}
            onMouseEnter={() => setHeldId(toast.id)}
            onMouseLeave={() => setHeldId(null)}
            onFocus={() => setHeldId(toast.id)}
            onBlur={() => setHeldId(null)}
          >
            <p>{toast.text}</p>
            {undo && (
              <Button shortcut="u" onClick={runUndo}>
                Undo
              </Button>
            )}
            <Button
              variant="quiet"
              onClick={() => {
                releaseFocus();
                setToast(null);
              }}
            >
              Dismiss
            </Button>
          </div>
        )}
      </div>
    </ToastContext>
  );
}

export function useToast(): ShowToast {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error('useToast must be used inside ToastProvider.');
  return showToast;
}
