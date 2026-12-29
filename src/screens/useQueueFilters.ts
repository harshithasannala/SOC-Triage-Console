import { useSearchParams } from 'react-router-dom';
import { ALERT_STATUSES } from '../../shared/types';

/** Keeps the queue filters in the address, so a filtered queue can be bookmarked, shared and returned to. */
export function useQueueFilters() {
  const [params, setParams] = useSearchParams();

  const filters = {
    q: params.get('q') ?? '',
    severity: (params.get('severity') ?? '').split(',').filter(Boolean),
    status: ALERT_STATUSES.filter((status) => params.get('status')?.split(',').includes(status)) as string[],
    source: params.get('source') ?? '',
    assignee: params.get('assignee') ?? '',
    sort: params.get('sort') ?? 'priority',
    page: Math.max(1, Math.floor(Number(params.get('page'))) || 1),
  };

  const isFiltered = Boolean(
    filters.q || filters.severity.length || filters.status.length || filters.source || filters.assignee,
  );

  const query = new URLSearchParams({ sort: filters.sort, page: String(filters.page) });
  for (const key of ['q', 'source', 'assignee'] as const) if (filters[key]) query.set(key, filters[key]);
  for (const key of ['severity', 'status'] as const) if (filters[key].length) query.set(key, filters[key].join(','));

  /** Changing a filter goes back to the first page. */
  const setFilter = (key: Exclude<keyof typeof filters, 'page'>, value: string) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete('page');
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );
  };

  const setPage = (page: number) =>
    setParams((current) => {
      const next = new URLSearchParams(current);
      next.set('page', String(page));
      return next;
    });

  return {
    filters,
    query: query.toString(),
    isFiltered,
    setFilter,
    setPage,
    clear: () => setParams({}),
  };
}
