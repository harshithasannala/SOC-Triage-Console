import styles from './BarChart.module.css';

export interface BarChartProps {
  /** Names the chart and its table for screen readers. */
  caption: string;
  /** Column headings of the table version. */
  headings: [category: string, value: string];
  bars: { label: string; value: number }[];
}

/**
 * Vertical bars for one series over time. Each bar carries its value, and screen readers get
 * the same numbers as a table.
 */
export function BarChart({ caption, headings, bars }: BarChartProps) {
  const highest = Math.max(1, ...bars.map((bar) => bar.value));
  return (
    <figure className={styles.figure}>
      <div className={styles.plot} aria-hidden="true">
        {bars.map((bar) => (
          <div key={bar.label} className={styles.column} title={`${bar.label}: ${bar.value}`}>
            <span className={styles.value}>{bar.value}</span>
            <div className={styles.bar} style={{ height: `${(bar.value / highest) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className={styles.axis} aria-hidden="true">
        {bars.map((bar) => (
          <span key={bar.label}>{bar.label}</span>
        ))}
      </div>
      <table className="visually-hidden">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{headings[0]}</th>
            <th scope="col">{headings[1]}</th>
          </tr>
        </thead>
        <tbody>
          {bars.map((bar) => (
            <tr key={bar.label}>
              <th scope="row">{bar.label}</th>
              <td>{bar.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
