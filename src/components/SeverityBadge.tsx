import { SEVERITIES, type Severity } from '../../shared/types';
import { severityLabels } from '../labels';
import styles from './SeverityBadge.module.css';

const BARS = [0, 1, 2, 3];

/** Severity is shown three ways: a word, a number of filled bars and a colour. Colour is never the only sign. */
export function SeverityBadge({ severity }: { severity: Severity }) {
  const filled = SEVERITIES.length - 1 - SEVERITIES.indexOf(severity);
  return (
    <span className={`${styles.badge} ${styles[severity]}`}>
      <svg width="0.9375rem" height="0.75rem" viewBox="0 0 15 12" aria-hidden="true">
        {BARS.map((bar) => (
          <rect
            key={bar}
            x={bar * 4 + 0.5}
            y={8.5 - bar * 2.5}
            width="2"
            height={3 + bar * 2.5}
            fill={bar < filled ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1"
          />
        ))}
      </svg>
      {severityLabels[severity]}
    </span>
  );
}
