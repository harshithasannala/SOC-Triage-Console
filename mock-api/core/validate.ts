import {
  ALERT_STATUSES,
  CASE_STATUSES,
  DISPOSITIONS,
  EVIDENCE_TYPES,
  SEVERITIES,
  SOURCES,
  type Alert,
  type AlertChange,
  type CaseStatus,
  type Evidence,
} from '../../shared/types';
import { ApiError } from './errors';

export const MAX_NOTE_LENGTH = 2000;
const MAX_IMPORT_ALERTS = 1000;
const MAX_ERRORS_SHOWN = 20;
const ID_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;

type Fields = Record<string, unknown>;

function isObject(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(options: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (options as readonly string[]).includes(value);
}

/** Accepts ISO 8601 with a time zone, so a timestamp never depends on the server's own zone. */
function isTimestamp(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(value) &&
    !Number.isNaN(Date.parse(value))
  );
}

export function requireObject(body: unknown): Fields {
  if (!isObject(body)) throw new ApiError(400, 'invalid_body', 'Send a JSON object in the request body.');
  return body;
}

export function requireText(value: unknown, field: string, maxLength: number): string {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) throw new ApiError(400, 'invalid_field', `Enter a value for "${field}".`);
  if (text.length > maxLength) {
    throw new ApiError(400, 'invalid_field', `"${field}" must be ${maxLength} characters or fewer.`);
  }
  return text;
}

export function requireIds(value: unknown, field: string): string[] {
  if (!Array.isArray(value) || value.length === 0 || !value.every((id) => typeof id === 'string')) {
    throw new ApiError(400, 'invalid_field', `"${field}" must be a list with at least one ID.`);
  }
  return [...new Set(value as string[])];
}

export function parseAlertChange(body: unknown): AlertChange {
  const input = requireObject(body);
  const change: AlertChange = {};

  if (input.status !== undefined) {
    if (!isOneOf(ALERT_STATUSES, input.status)) {
      throw new ApiError(400, 'invalid_field', `"status" must be one of: ${ALERT_STATUSES.join(', ')}.`);
    }
    change.status = input.status;
  }
  if (input.disposition !== undefined) {
    if (!isOneOf(DISPOSITIONS, input.disposition)) {
      throw new ApiError(400, 'invalid_field', `"disposition" must be one of: ${DISPOSITIONS.join(', ')}.`);
    }
    change.disposition = input.disposition;
  }
  for (const key of ['assigneeId', 'caseId'] as const) {
    const value = input[key];
    if (value === undefined) continue;
    if (value !== null && typeof value !== 'string') {
      throw new ApiError(400, 'invalid_field', `"${key}" must be an ID or null.`);
    }
    change[key] = value;
  }
  if (input.note !== undefined) change.note = requireText(input.note, 'note', MAX_NOTE_LENGTH);

  if (Object.keys(change).length === 0) {
    throw new ApiError(400, 'no_change', 'The request does not change anything.');
  }
  if (change.status === 'closed' && !change.disposition) {
    throw new ApiError(400, 'disposition_required', 'Choose an outcome before closing an alert.');
  }
  if (change.disposition && change.status !== 'closed') {
    throw new ApiError(400, 'invalid_field', '"disposition" can only be set when closing an alert.');
  }
  return change;
}

export function requireCaseStatus(value: unknown): CaseStatus {
  if (!isOneOf(CASE_STATUSES, value)) {
    throw new ApiError(400, 'invalid_field', `"status" must be one of: ${CASE_STATUSES.join(', ')}.`);
  }
  return value;
}

function readEvidence(value: unknown, where: string, errors: string[]): Evidence[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    errors.push(`${where}: "evidence" must be a list.`);
    return [];
  }
  const evidence: Evidence[] = [];
  value.forEach((entry: unknown, index) => {
    const at = `${where}, evidence ${index + 1}`;
    if (!isObject(entry)) {
      errors.push(`${at}: must be an object.`);
      return;
    }
    const { type, summary, fields = {} } = entry;
    const before = errors.length;
    if (!isTimestamp(entry.at)) errors.push(`${at}: "at" must be an ISO 8601 time with a time zone.`);
    if (!isOneOf(EVIDENCE_TYPES, type)) errors.push(`${at}: "type" must be one of: ${EVIDENCE_TYPES.join(', ')}.`);
    if (typeof summary !== 'string' || !summary.trim()) errors.push(`${at}: "summary" is required.`);
    if (!isObject(fields) || !Object.values(fields).every((field) => typeof field === 'string')) {
      errors.push(`${at}: "fields" must be an object with text values.`);
    }
    if (errors.length > before) return;
    evidence.push({
      id: `EV-${index + 1}`,
      at: new Date(entry.at as string).toISOString(),
      type: type as Evidence['type'],
      summary: (summary as string).trim(),
      fields: fields as Record<string, string>,
    });
  });
  return evidence.sort((a, b) => a.at.localeCompare(b.at));
}

/**
 * Checks a whole import before any of it is saved, so a file is either fully imported or not at all.
 * Every problem is reported with its position so the file can be fixed in one pass.
 */
export function parseImport(body: unknown, existingIds: Set<string>, nextId: () => string): Alert[] {
  const list = Array.isArray(body) ? body : isObject(body) ? body.alerts : undefined;
  if (!Array.isArray(list) || list.length === 0) {
    throw new ApiError(400, 'invalid_import', 'The file must contain a list with at least one alert.');
  }
  if (list.length > MAX_IMPORT_ALERTS) {
    throw new ApiError(400, 'invalid_import', `Import up to ${MAX_IMPORT_ALERTS} alerts at a time.`);
  }

  const errors: string[] = [];
  const usedIds = new Set(existingIds);
  const alerts: Alert[] = [];

  list.forEach((entry: unknown, index) => {
    const where = `Alert ${index + 1}`;
    if (!isObject(entry)) {
      errors.push(`${where}: must be an object.`);
      return;
    }
    const before = errors.length;
    const text = (key: string, fallback?: string): string => {
      const value = entry[key];
      if (value === undefined && fallback !== undefined) return fallback;
      if (typeof value === 'string' && value.trim()) return value.trim();
      errors.push(`${where}: "${key}" is required and must be text.`);
      return '';
    };

    const title = text('title');
    const host = text('host');
    if (!isOneOf(SEVERITIES, entry.severity)) {
      errors.push(`${where}: "severity" must be one of: ${SEVERITIES.join(', ')}.`);
    }
    if (!isOneOf(SOURCES, entry.source)) {
      errors.push(`${where}: "source" must be one of: ${SOURCES.join(', ')}.`);
    }
    if (!isTimestamp(entry.createdAt)) {
      errors.push(`${where}: "createdAt" must be an ISO 8601 time with a time zone, such as 2026-12-23T09:30:00Z.`);
    }
    const nextSteps = entry.nextSteps ?? [];
    if (!Array.isArray(nextSteps) || !nextSteps.every((step) => typeof step === 'string')) {
      errors.push(`${where}: "nextSteps" must be a list of text.`);
    }
    const description = text('description', 'No description was supplied with this alert.');
    const rule = text('rule', 'Imported alert');
    const ip = text('ip', 'Unknown');
    const user = text('user', 'Unknown');
    const evidence = readEvidence(entry.evidence, where, errors);

    let id = '';
    if (entry.id !== undefined) {
      if (typeof entry.id !== 'string' || !ID_PATTERN.test(entry.id)) {
        errors.push(`${where}: "id" may use up to 64 letters, numbers, dots, dashes and underscores.`);
      } else if (usedIds.has(entry.id)) {
        errors.push(`${where}: an alert with the ID "${entry.id}" already exists.`);
      } else {
        id = entry.id;
      }
    }
    if (errors.length > before) return;

    if (!id) {
      do id = nextId();
      while (usedIds.has(id));
    }
    usedIds.add(id);
    alerts.push({
      id,
      title,
      description,
      severity: entry.severity as Alert['severity'],
      status: 'new',
      source: entry.source as Alert['source'],
      rule,
      technique: null,
      asset: { host, ip, user, criticality: 'normal' },
      createdAt: new Date(entry.createdAt as string).toISOString(),
      acknowledgedAt: null,
      closedAt: null,
      assigneeId: null,
      caseId: null,
      disposition: null,
      nextSteps: nextSteps as string[],
      evidence,
      notes: [],
      activity: [],
    });
  });

  if (errors.length > 0) {
    const shown = errors.slice(0, MAX_ERRORS_SHOWN);
    if (errors.length > shown.length) shown.push(`And ${errors.length - shown.length} more problems.`);
    throw new ApiError(400, 'invalid_import', 'Nothing was imported. Fix these problems and try again.', shown);
  }
  return alerts;
}
