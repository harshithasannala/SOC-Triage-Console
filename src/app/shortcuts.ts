import { useEffect, useRef, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'soc-console.shortcuts';
const listeners = new Set<() => void>();

const areEnabled = () => localStorage.getItem(STORAGE_KEY) !== 'off';

/** WCAG 2.1.4: people who use speech input must be able to turn single-key shortcuts off. */
export function setShortcutsEnabled(enabled: boolean) {
  localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useShortcutsEnabled(): boolean {
  return useSyncExternalStore(subscribe, areEnabled);
}

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('textarea, select, input:not([type="checkbox"]):not([type="radio"])'))
  );
}

/**
 * Runs a handler when its key is pressed anywhere on the screen. Keys are ignored while the
 * analyst is typing, while a dialog is open, and with Ctrl, Alt or the Windows or Command key.
 */
export function useShortcuts(handlers: Record<string, () => void>) {
  const enabled = useShortcutsEnabled();
  const latest = useRef(handlers);
  useEffect(() => {
    latest.current = handlers;
  });

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
      if (isTyping(event.target) || document.querySelector('dialog[open]')) return;
      const handler = latest.current[event.key.toLowerCase()];
      if (!handler) return;
      event.preventDefault();
      handler();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
