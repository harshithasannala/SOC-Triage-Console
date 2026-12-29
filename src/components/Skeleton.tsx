import styles from './Skeleton.module.css';

export interface SkeletonProps {
  /** What is loading, for example "Loading alerts". Announced to screen readers. */
  label: string;
  lines?: number;
}

/** Holds the space of content that is still loading. */
export function Skeleton({ label, lines = 3 }: SkeletonProps) {
  return (
    <div role="status" className={styles.skeleton}>
      <span className="visually-hidden">{label}</span>
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className={styles.line} aria-hidden="true" />
      ))}
    </div>
  );
}
