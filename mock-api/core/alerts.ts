import {
  ALERT_STATUSES,
  SEVERITIES,
  SORT_KEYS,
  SOURCES,
  type Alert,
  type AlertPage,
  type AlertSummary,
  type SortKey,
} from '../../shared/types';
import { responseDueAt } from '../../shared/time';
import { ApiError } from './errors';

const DEFAULT_PAGE_SIZE = 25;
const MAX_PAGE_SIZE = 100;

export function toSummary(alert: Alert): AlertSummary {
  return {
    id: alert.id,
    title: alert.title,
    severity: alert.severity,
    status: alert.status,
    source: alert.source,
    rule: alert.rule,
    technique: alert.technique,
    asset: alert.asset,
    createdAt: alert.createdAt,
    acknowledgedAt: alert.acknowledgedAt,
    closedAt: alert.closedAt,
    assigneeId: alert.assigneeId,
    caseId: alert.caseId,
    disposition: alert.disposition,
  };
}

/** Open alerts first, then most severe first. Within a severity: untaken alerts by due time, then taken ones, oldest first. */
export function comparePriority(a: Alert, b: Alert): number {
  const byOpen = Number(a.status === 'closed') - Number(b.status === 'closed');
  if (byOpen !== 0) return byOpen;
  const bySeverity = SEVERITIES.indexOf(a.severity) - SEVERITIES.indexOf(b.severity);
  if (bySeverity !== 0) return bySeverity;
  const dueA = responseDueAt(a) ?? Number.MAX_SAFE_INTEGER;
  const dueB = responseDueAt(b) ?? Number.MAX_SAFE_INTEGER;
  return dueA - dueB || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
}

const COMPARATORS: Record<SortKey, (a: Alert, b: Alert) => number> = {
  priority: comparePriority,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id),
  oldest: (a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
};

/** Reads a comma-separated filter and rejects values that do not exist. */
function readList<T extends string>(query: URLSearchParams, key: string, options: readonly T[]): T[] {
  const values = (query.get(key) ?? '').split(',').filter(Boolean);
  for (const value of values) {
    if (!(options as readonly string[]).includes(value)) {
      throw new ApiError(400, 'invalid_query', `"${value}" is not a valid ${key}. Use: ${options.join(', ')}.`);
    }
  }
  return values as T[];
}

function readNumber(query: URLSearchParams, key: string, fallback: number, max: number): number {
  const raw = query.get(key);
  if (raw === null) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > max) {
    throw new ApiError(400, 'invalid_query', `"${key}" must be a whole number from 1 to ${max}.`);
  }
  return value;
}

/** The console says "sign-in". People also search for "login", "log on" or "sign in". */
const toConsoleWords = (text: string) => text.replace(/\b(?:log|sign)[ -]?(?:in|on)/g, 'sign-in');

export function queryAlerts(alerts: Alert[], query: URLSearchParams): AlertPage {
  const severities = readList(query, 'severity', SEVERITIES);
  const statuses = readList(query, 'status', ALERT_STATUSES);
  const sources = readList(query, 'source', SOURCES);
  const assignee = query.get('assignee');
  const text = (query.get('q') ?? '').trim().toLowerCase();
  const terms = [text, toConsoleWords(text)];
  const [sort = 'priority'] = readList(query, 'sort', SORT_KEYS);
  const pageSize = readNumber(query, 'pageSize', DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
  const requestedPage = readNumber(query, 'page', 1, 1_000_000);

  const matches = alerts.filter((alert) => {
    if (severities.length > 0 && !severities.includes(alert.severity)) return false;
    if (statuses.length > 0 && !statuses.includes(alert.status)) return false;
    if (sources.length > 0 && !sources.includes(alert.source)) return false;
    if (assignee === 'none' && alert.assigneeId !== null) return false;
    if (assignee && assignee !== 'none' && alert.assigneeId !== assignee) return false;
    if (!text) return true;
    return [alert.id, alert.title, alert.rule, alert.asset.host, alert.asset.user, alert.asset.ip].some((value) =>
      terms.some((term) => value.toLowerCase().includes(term)),
    );
  });
  matches.sort(COMPARATORS[sort]);

  // Closing the last alerts on the final page would otherwise leave the analyst on a page that is gone.
  const page = Math.min(requestedPage, Math.max(1, Math.ceil(matches.length / pageSize)));
  const start = (page - 1) * pageSize;
  return { items: matches.slice(start, start + pageSize).map(toSummary), total: matches.length, page, pageSize };
}
