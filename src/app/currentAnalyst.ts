import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'soc-console.analyst';
const DEFAULT_ANALYST_ID = 'asha';
const listeners = new Set<() => void>();

/** Stands in for sign-in. A real deployment replaces this file with the session's user. */
export function getCurrentAnalystId(): string {
  return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_ANALYST_ID;
}

export function setCurrentAnalystId(id: string) {
  localStorage.setItem(STORAGE_KEY, id);
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useCurrentAnalystId(): string {
  return useSyncExternalStore(subscribe, getCurrentAnalystId);
}
