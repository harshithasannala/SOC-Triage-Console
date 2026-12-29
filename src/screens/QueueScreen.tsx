import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ALERT_STATUSES, SEVERITIES, SORT_KEYS, SOURCES, type AlertSummary } from '../../shared/types';
import { useAlerts, useAnalysts, useChangeAlerts } from '../api/queries';
import { useCurrentAnalystId } from '../app/currentAnalyst';
import { useShortcuts } from '../app/shortcuts';
import { Button } from '../components/Button';
import { FilterGroup } from '../components/FilterGroup';
import { Select, TextField } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { Pagination } from '../components/Pagination';
import { Skeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StateMessage';
import { useToast } from '../components/Toast';
import { plural, severityLabels, sortLabels, sourceLabels, statusLabels } from '../labels';
import { AddToCaseDialog } from './AddToCaseDialog';
import { AlertTable } from './AlertTable';
import { CloseAlertsDialog } from './CloseAlertsDialog';
import { useQueueFilters } from './useQueueFilters';
import { useScreenTitle } from './useScreenTitle';
import styles from './QueueScreen.module.css';

const SEARCH_DELAY_MS = 250;
const NO_ALERTS: AlertSummary[] = [];

/** Remembered while the page is open, so coming back from an alert returns to the same row. */
let lastActiveId: string | null = null;

const alertLink = (id: string) => document.querySelector<HTMLElement>(`[data-alert-link="${CSS.escape(id)}"]`);

export function QueueScreen() {
  useScreenTitle('Alert queue');
  const { filters, query, isFiltered, setFilter, setPage, clear } = useQueueFilters();
  const alerts = useAlerts(query);
  const { data: analysts = [] } = useAnalysts();
  const analystId = useCurrentAnalystId();
  const changeAlerts = useChangeAlerts();
  const showToast = useToast();

  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(new Set());
  const [activeId, setActiveId] = useState(lastActiveId);
  const [dialog, setDialog] = useState<'close' | 'case' | null>(null);
  const [search, setSearch] = useState(filters.q);
  /** Only matters on phones, where the filters start closed. */
  const [showsFilters, setShowsFilters] = useState(false);
  const rows = useRef<HTMLDivElement>(null);
  const searchBox = useRef<HTMLInputElement>(null);
  const searchTimer = useRef<number>(undefined);
  /** The search whose results get the focus as soon as they arrive. */
  const waitingFor = useRef<string | null>(null);
  const activeIndex = useRef(0);
  const shouldRestoreFocus = useRef(lastActiveId !== null);

  const items = alerts.data?.items ?? NO_ALERTS;
  const active = items.find((alert) => alert.id === activeId) ?? items[0];
  // Actions only ever apply to rows the analyst can see.
  const selected = items.filter((alert) => selectedIds.has(alert.id));
  const targets = selected.length > 0 ? selected : active ? [active] : [];
  const targetIds = targets.map((alert) => alert.id);
  /** Several alerts from one rule share its name. A title of one alert would name only one person or host. */
  const hasOneRule = targets.length > 1 && targets.every((alert) => alert.rule === targets[0].rule);

  const activate = (id: string) => {
    lastActiveId = id;
    activeIndex.current = items.findIndex((alert) => alert.id === id);
    setActiveId(id);
  };

  // Rows leave the queue when they are closed. Move to the row that took their place.
  useEffect(() => {
    if (items.length === 0 || document.querySelector('dialog[open]')) return;
    const isSameRowPresent = items.some((alert) => alert.id === lastActiveId);
    const wasRowRemoved = lastActiveId !== null && !isSameRowPresent && document.activeElement === document.body;
    if (!shouldRestoreFocus.current && !wasRowRemoved) return;
    const next = isSameRowPresent ? lastActiveId! : items[Math.min(activeIndex.current, items.length - 1)].id;
    shouldRestoreFocus.current = false;
    alertLink(next)?.focus();
  }, [items, dialog]);

  useEffect(() => {
    if (search === filters.q) return;
    searchTimer.current = window.setTimeout(() => setFilter('q', search.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(searchTimer.current);
    // Only typing starts the timer. Other filter changes must not run the search again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Another page or filter starts at its first row.
  useEffect(() => {
    const list = rows.current;
    if (!list) return;
    list.scrollTo(0, 0);
    // On phones the whole page scrolls, so it has to go back up to the list.
    if (list.getBoundingClientRect().top < 0) list.scrollIntoView();
  }, [query]);

  const move = (step: 1 | -1) => {
    if (!active) return;
    const isOnRow = document.activeElement?.closest('tbody') != null;
    const index = items.indexOf(active) + (isOnRow ? step : 0);
    const next = items[Math.max(0, Math.min(index, items.length - 1))];
    alertLink(next.id)?.focus();
  };

  /** Enter and the down arrow go from the search box to the highlighted result. Enter there opens it. */
  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const { key } = event;
    if ((key !== 'Enter' && key !== 'ArrowDown') || event.nativeEvent.isComposing) return;
    event.preventDefault();
    // A search that still runs later would bring the analyst back from an alert opened in the meantime.
    clearTimeout(searchTimer.current);
    const q = search.trim();
    if (q !== filters.q || alerts.isPlaceholderData) {
      waitingFor.current = q;
      setFilter('q', q);
    } else if (active) {
      alertLink(active.id)?.focus();
    }
  };

  useEffect(() => {
    if (waitingFor.current !== filters.q || alerts.isPending || alerts.isPlaceholderData) return;
    waitingFor.current = null;
    if (active) alertLink(active.id)?.focus();
  }, [alerts.isPending, alerts.isPlaceholderData, filters.q, active]);

  const onListKeyDown = (event: KeyboardEvent) => {
    const isOnAlert = event.target instanceof HTMLElement && event.target.matches('[data-alert-link]');
    if (!isOnAlert || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
    event.preventDefault();
    move(event.key === 'ArrowDown' ? 1 : -1);
  };

  const toggle = (id: string) => {
    const next = new Set(selectedIds);
    if (!next.delete(id)) next.add(id);
    setSelectedIds(next);
  };

  const toggleAll = () =>
    setSelectedIds(selected.length === items.length ? new Set() : new Set(items.map((alert) => alert.id)));

  const finishAction = () => {
    shouldRestoreFocus.current = true;
    setSelectedIds(new Set());
    setDialog(null);
  };

  const assignToMe = () => {
    if (targetIds.length === 0 || changeAlerts.isPending) return;
    const subject = targetIds.length === 1 ? targetIds[0] : plural(targetIds.length, 'alert');
    changeAlerts.mutate(
      { ids: targetIds, change: { assigneeId: analystId } },
      {
        onSuccess: () => {
          showToast(`Assigned ${subject} to you.`);
          finishAction();
        },
        onError: (error) => showToast(`${subject} could not be assigned. ${error.message}`, 'danger'),
      },
    );
  };

  const openDialog = (name: 'close' | 'case') => {
    if (targetIds.length > 0) setDialog(name);
  };

  useShortcuts({
    j: () => move(1),
    k: () => move(-1),
    x: () => active && toggle(active.id),
    a: assignToMe,
    e: () => openDialog('case'),
    c: () => openDialog('close'),
    '/': () => searchBox.current?.focus(),
  });

  const clearFilters = () => {
    waitingFor.current = null;
    setSearch('');
    clear();
  };

  return (
    <>
      <PageHeader title="Alert queue" context={alerts.data && `${plural(alerts.data.total, 'alert')} in this view`} />

      <div className={styles.filters} role="search" aria-label="Filter alerts">
        <TextField
          ref={searchBox}
          type="search"
          label="Search"
          placeholder="Title, host, user, IP or ID"
          aria-keyshortcuts="/"
          value={search}
          onChange={(event) => {
            // Results that arrive late must not take the focus away from someone who is typing again.
            waitingFor.current = null;
            setSearch(event.target.value);
          }}
          onKeyDown={onSearchKeyDown}
        />
        <Button
          className={styles.filterToggle}
          aria-expanded={showsFilters}
          aria-controls="more-filters"
          onClick={() => setShowsFilters(!showsFilters)}
        >
          {isFiltered ? 'Filters (on)' : 'Filters'}
        </Button>
        <div id="more-filters" className={`${styles.moreFilters} ${showsFilters ? styles.isOpen : ''}`}>
          <FilterGroup
            label="Severity"
            options={SEVERITIES.map((value) => ({ value: value as string, label: severityLabels[value] }))}
            selected={filters.severity}
            onChange={(values) => setFilter('severity', values.join(','))}
          />
          <FilterGroup
            label="Status"
            options={ALERT_STATUSES.map((value) => ({ value: value as string, label: statusLabels[value] }))}
            selected={filters.status}
            onChange={(values) => setFilter('status', values.join(','))}
          />
          <Select
            label="Source"
            value={filters.source}
            onChange={(event) => setFilter('source', event.target.value)}
            options={[
              { value: '', label: 'All sources' },
              ...SOURCES.map((value) => ({ value, label: sourceLabels[value] })),
            ]}
          />
          <Select
            label="Assignee"
            value={filters.assignee}
            onChange={(event) => setFilter('assignee', event.target.value)}
            options={[
              { value: '', label: 'Anyone' },
              { value: 'none', label: 'Unassigned' },
              ...analysts.map((analyst) => ({
                value: analyst.id,
                label: analyst.id === analystId ? `${analyst.name} (me)` : analyst.name,
              })),
            ]}
          />
          <Select
            label="Sort by"
            value={filters.sort}
            onChange={(event) => setFilter('sort', event.target.value)}
            options={SORT_KEYS.map((value) => ({ value, label: sortLabels[value] }))}
          />
          {isFiltered && (
            <Button variant="quiet" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {alerts.isPending && <Skeleton label="Loading alerts" lines={12} />}

      {alerts.isError && (
        <ErrorState
          title="The alert queue could not be loaded"
          message={alerts.error.message}
          onRetry={() => alerts.refetch()}
        />
      )}

      {alerts.isSuccess && items.length === 0 && (
        <EmptyState title={isFiltered ? 'No alerts match these filters' : 'The queue is clear'}>
          {!isFiltered && 'There are no open alerts. New ones appear here within 30 seconds of arriving.'}
        </EmptyState>
      )}

      {alerts.isSuccess && items.length > 0 && (
        <div className={`${styles.queue} fills-window`} onKeyDown={onListKeyDown}>
          <div className={`${styles.toolbar} ${selected.length > 0 ? styles.hasSelection : ''}`} role="toolbar" aria-label="Actions for alerts">
            <p className={styles.targets} role="status">
              {selected.length > 0 ? `${selected.length} selected` : `Highlighted: ${active.id}`}
            </p>
            <Button shortcut="a" onClick={assignToMe} disabled={changeAlerts.isPending}>
              Assign to me
            </Button>
            <Button shortcut="e" onClick={() => openDialog('case')}>
              Add to case
            </Button>
            <Button shortcut="c" onClick={() => openDialog('close')}>
              Close
            </Button>
            {selected.length > 0 && (
              <Button variant="quiet" className={styles.clearSelection} onClick={() => setSelectedIds(new Set())}>
                Clear selection
              </Button>
            )}
          </div>
          <div ref={rows} className={styles.rows}>
            <AlertTable
              caption="Alerts"
              alerts={items}
              selection={{
                selectedIds,
                activeId: active.id,
                onToggle: toggle,
                onToggleAll: toggleAll,
                onActivate: activate,
              }}
            />
          </div>
          <Pagination
            page={alerts.data.page}
            pageSize={alerts.data.pageSize}
            total={alerts.data.total}
            noun="alerts"
            onChange={setPage}
          />
        </div>
      )}

      {dialog === 'close' && (
        <CloseAlertsDialog alerts={targets} onClose={() => setDialog(null)} onDone={finishAction} />
      )}
      {dialog === 'case' && (
        <AddToCaseDialog
          alertIds={targetIds}
          suggestedTitle={hasOneRule ? targets[0].rule : targets[0].title}
          onClose={() => setDialog(null)}
          onDone={finishAction}
        />
      )}
    </>
  );
}
