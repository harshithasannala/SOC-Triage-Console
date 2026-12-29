import { Button } from './Button';
import styles from './Pagination.module.css';

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  /** What is being counted, in the plural, for example "alerts". */
  noun: string;
  onChange: (page: number) => void;
}

/**
 * The page numbers to show, and null for a gap. Long lists always give seven items,
 * so the numbers do not move while someone clicks through the pages.
 */
export function visiblePages(page: number, lastPage: number): (number | null)[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
  if (lastPage <= 7) return range(1, lastPage);
  if (page <= 4) return [...range(1, 5), null, lastPage];
  if (page >= lastPage - 3) return [1, null, ...range(lastPage - 4, lastPage)];
  return [1, null, ...range(page - 1, page + 1), null, lastPage];
}

export function Pagination({ page, pageSize, total, noun, onChange }: PaginationProps) {
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  return (
    <nav className={styles.pagination} aria-label="Pages">
      <p>
        {first} to {Math.min(page * pageSize, total)} of {total} {noun}
      </p>
      {lastPage > 1 && (
        <ul className={styles.pages}>
          {visiblePages(page, lastPage).map((number, index) =>
            number === null ? (
              <li key={`gap-${index}`} className={styles.gap} aria-hidden="true">
                …
              </li>
            ) : (
              <li key={number}>
                <Button
                  className={`${styles.page} ${number === page ? styles.current : ''}`}
                  aria-label={`Page ${number}`}
                  aria-current={number === page ? 'page' : undefined}
                  onClick={() => number !== page && onChange(number)}
                >
                  {number}
                </Button>
              </li>
            ),
          )}
        </ul>
      )}
    </nav>
  );
}
