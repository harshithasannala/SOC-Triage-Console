import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { Dialog } from '../components/Dialog';
import { Kbd } from '../components/Kbd';
import { setShortcutsEnabled, useShortcutsEnabled } from './shortcuts';
import styles from './ShortcutsDialog.module.css';

const GROUPS: { title: string; keys: [key: string, action: string][] }[] = [
  {
    title: 'Everywhere',
    keys: [
      ['1', 'Go to the dashboard'],
      ['2', 'Go to the alert queue'],
      ['3', 'Go to cases'],
      ['4', 'Go to system'],
      ['?', 'Show this list'],
    ],
  },
  {
    title: 'Alert queue',
    keys: [
      ['J', 'Next alert, also ↓'],
      ['K', 'Previous alert, also ↑'],
      ['Enter', 'Open the highlighted alert'],
      ['X', 'Select or clear the highlighted alert'],
      ['/', 'Search. Enter goes to the results, Enter again opens one'],
    ],
  },
  {
    title: 'Queue and alert',
    keys: [
      ['A', 'Assign to me'],
      ['E', 'Add to a case'],
      ['C', 'Close'],
      ['U', 'Undo closing, while the message shows'],
    ],
  },
  {
    title: 'Alert',
    keys: [
      ['J', 'Next alert from the queue'],
      ['K', 'Previous alert from the queue'],
      ['N', 'Write a note'],
      ['B', 'Go back, also from a case'],
    ],
  },
];

const keyboardIcon = (
  <svg width="1.5rem" height="1rem" viewBox="0 0 24 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="1" y="1" width="22" height="14" rx="2" />
    <path d="M5 5h1M9 5h1M14 5h1M18 5h1M5 8h1M9 8h1M14 8h1M18 8h1M7 11.5h10" />
  </svg>
);

export function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  const enabled = useShortcutsEnabled();
  return (
    <Dialog title="Keyboard shortcuts" icon={keyboardIcon} onClose={onClose}>
      <div className={styles.groups}>
        {GROUPS.map((group) => (
          <section key={group.title} className={styles.group}>
            <h3 className={styles.title}>{group.title}</h3>
            <dl>
              {group.keys.map(([key, action]) => (
                <div key={key} className={styles.row}>
                  <dt>
                    <Kbd>{key}</Kbd>
                  </dt>
                  <dd>{action}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
      <div className={styles.footer}>
        <Checkbox
          label="Use single-key shortcuts"
          checked={enabled}
          onChange={(event) => setShortcutsEnabled(event.target.checked)}
        />
        <Button variant="primary" onClick={onClose}>
          Done
        </Button>
      </div>
    </Dialog>
  );
}
