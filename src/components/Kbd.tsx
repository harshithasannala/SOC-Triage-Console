import styles from './Kbd.module.css';

/** Shows a keyboard key. */
export function Kbd({ children }: { children: string }) {
  return <kbd className={styles.key}>{children}</kbd>;
}
