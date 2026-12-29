import {
  SCENARIOS,
  SEVERITIES,
  type Activity,
  type Alert,
  type AlertChange,
  type ApiErrorBody,
  type Case,
  type CaseDetail,
  type CaseListItem,
  type Database,
  type Disposition,
  type Health,
  type ImportResult,
  type Scenario,
} from '../../shared/types';
import { queryAlerts, toSummary } from './alerts';
import { buildDashboard } from './dashboard';
import { ApiError } from './errors';
import { rebaseDatabase } from './rebase';
import {
  MAX_NOTE_LENGTH,
  parseAlertChange,
  parseImport,
  requireCaseStatus,
  requireIds,
  requireObject,
  requireText,
} from './validate';

const SLOW_DELAY_MS = 4000;
const MAX_TITLE_LENGTH = 120;

const DISPOSITION_LABELS: Record<Disposition, string> = {
  true_positive: 'true positive',
  false_positive: 'false positive',
  benign: 'benign activity',
};

export interface ApiRequest {
  method: string;
  /** Path below /api, for example "/alerts/ALT-10001". */
  path: string;
  query: URLSearchParams;
  body: unknown;
  /** The signed-in analyst. A real backend would take this from the session. */
  actorId: string | null;
}

export interface ApiResponse {
  status: number;
  body: unknown;
}

export interface MockApiOptions {
  seed: Database;
  /** Data saved from an earlier run. Its timestamps are already correct. */
  saved?: Database | null;
  save?: (db: Database) => void;
  mode: Health['mode'];
  version: string;
  now?: () => Date;
  /** Called with errors that are bugs rather than bad requests. */
  onUnexpectedError?: (error: unknown) => void;
}

type Handler = (request: ApiRequest, id: string, childId: string) => unknown;

/**
 * The mock API, written without any Node or browser features so the same code runs
 * behind the Node server and inside the page for static hosting.
 */
export function createMockApi(options: MockApiOptions) {
  const now = options.now ?? (() => new Date());
  const startedAt = now().toISOString();
  let db = options.saved ?? rebaseDatabase(options.seed, now());
  let scenario: Scenario = 'normal';

  const findAlert = (id: string): Alert => {
    const alert = db.alerts.find((item) => item.id === id);
    if (!alert) throw new ApiError(404, 'not_found', `There is no alert with the ID "${id}".`);
    return alert;
  };

  const findCase = (id: string): Case => {
    const item = db.cases.find((entry) => entry.id === id);
    if (!item) throw new ApiError(404, 'not_found', `There is no case with the ID "${id}".`);
    return item;
  };

  const analystName = (id: string) => db.analysts.find((analyst) => analyst.id === id)?.name ?? id;

  const requireActor = (request: ApiRequest): string => {
    if (!db.analysts.some((analyst) => analyst.id === request.actorId)) {
      throw new ApiError(401, 'unknown_analyst', 'Send a valid analyst ID in the X-Analyst-Id header.');
    }
    return request.actorId!;
  };

  const nextNumber = (ids: string[], prefix: string, first: number) =>
    ids.reduce((highest, id) => {
      const match = new RegExp(`^${prefix}-(\\d{1,9})$`).exec(id);
      return match ? Math.max(highest, Number(match[1])) : highest;
    }, first - 1) + 1;

  const record = (target: { activity: Activity[] }, actorId: string, action: string) => {
    target.activity.push({ id: `AC-${target.activity.length + 1}`, at: now().toISOString(), actorId, action });
  };

  const addNote = (target: Alert | Case, actorId: string, text: string) => {
    target.notes.push({ id: `NT-${target.notes.length + 1}`, at: now().toISOString(), authorId: actorId, text });
  };

  /** Checks references before anything is written, so a bulk change never half applies. */
  const checkReferences = (change: AlertChange) => {
    if (change.caseId && findCase(change.caseId).status === 'closed') {
      throw new ApiError(409, 'case_closed', `${change.caseId} is closed. Reopen it before adding alerts.`);
    }
    if (change.assigneeId && !db.analysts.some((analyst) => analyst.id === change.assigneeId)) {
      throw new ApiError(400, 'unknown_analyst', `There is no analyst with the ID "${change.assigneeId}".`);
    }
  };

  const applyChange = (alert: Alert, change: AlertChange, actorId: string) => {
    const at = now().toISOString();

    if (change.assigneeId !== undefined && change.assigneeId !== alert.assigneeId) {
      alert.assigneeId = change.assigneeId;
      record(alert, actorId, change.assigneeId ? `Assigned to ${analystName(change.assigneeId)}` : 'Removed assignee');
      // Taking a new alert starts work on it, which saves the analyst a second step.
      if (change.assigneeId && alert.status === 'new' && change.status === undefined) alert.status = 'in_progress';
    }
    if (change.caseId !== undefined && change.caseId !== alert.caseId) {
      const previous = alert.caseId;
      alert.caseId = change.caseId;
      record(alert, actorId, change.caseId ? `Added to ${change.caseId}` : `Removed from ${previous}`);
      if (change.caseId) record(findCase(change.caseId), actorId, `Added ${alert.id}`);
      else if (previous) record(findCase(previous), actorId, `Removed ${alert.id}`);
    }
    if (change.status !== undefined && change.status !== alert.status) {
      const wasClosed = alert.status === 'closed';
      alert.status = change.status;
      if (change.status === 'closed') {
        alert.closedAt = at;
        alert.assigneeId ??= actorId;
        record(alert, actorId, `Closed as ${DISPOSITION_LABELS[change.disposition!]}`);
      } else {
        alert.closedAt = null;
        alert.disposition = null;
        if (change.status === 'new') alert.acknowledgedAt = null;
        record(alert, actorId, wasClosed ? 'Reopened' : change.status === 'new' ? 'Moved back to new' : 'Started work');
      }
    }
    if (change.disposition) alert.disposition = change.disposition;
    if (alert.status !== 'new') alert.acknowledgedAt ??= at;
    if (change.note) addNote(alert, actorId, change.note);
  };

  const caseDetail = (item: Case): CaseDetail => ({
    ...item,
    alerts: db.alerts.filter((alert) => alert.caseId === item.id).map(toSummary),
  });

  const resetData = () => {
    db = rebaseDatabase(options.seed, now());
  };

  /** ":id" and ":childId" match one path segment each. */
  const routes: [method: string, pattern: string, handler: Handler][] = [
    ['GET', '/analysts', () => db.analysts],
    ['GET', '/dashboard', () => buildDashboard(viewedData(), now())],

    ['GET', '/alerts', (request) => queryAlerts(viewedData().alerts, request.query)],
    [
      'GET',
      '/alerts/:id',
      (_request, id): Alert => {
        const alert = findAlert(id);
        return scenario === 'empty' ? { ...alert, evidence: [], notes: [], activity: [], nextSteps: [] } : alert;
      },
    ],
    [
      'PATCH',
      '/alerts/:id',
      (request, id) => {
        const actorId = requireActor(request);
        const change = parseAlertChange(request.body);
        const alert = findAlert(id);
        checkReferences(change);
        applyChange(alert, change, actorId);
        return alert;
      },
    ],
    [
      'POST',
      '/alerts/bulk',
      (request) => {
        const actorId = requireActor(request);
        const body = requireObject(request.body);
        const change = parseAlertChange(body.change);
        const alerts = requireIds(body.ids, 'ids').map(findAlert);
        checkReferences(change);
        alerts.forEach((alert) => applyChange(alert, change, actorId));
        return { updated: alerts.length };
      },
    ],
    [
      'POST',
      '/alerts/import',
      (request): ImportResult => {
        const actorId = requireActor(request);
        const existing = new Set(db.alerts.map((alert) => alert.id));
        let next = nextNumber([...existing], 'ALT', 10001);
        const alerts = parseImport(request.body, existing, () => `ALT-${next++}`);
        alerts.forEach((alert) => record(alert, actorId, 'Imported from a file'));
        db.alerts.push(...alerts);
        return { imported: alerts.length, ids: alerts.map((alert) => alert.id) };
      },
    ],
    [
      'POST',
      '/alerts/:id/notes',
      (request, id) => {
        const actorId = requireActor(request);
        const alert = findAlert(id);
        addNote(alert, actorId, requireText(requireObject(request.body).text, 'text', MAX_NOTE_LENGTH));
        return alert;
      },
    ],

    [
      'GET',
      '/cases',
      (): CaseListItem[] => {
        const data = viewedData();
        return data.cases
          .map((item) => ({ ...item, alertCount: data.alerts.filter((alert) => alert.caseId === item.id).length }))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      },
    ],
    [
      'POST',
      '/cases',
      (request) => {
        const actorId = requireActor(request);
        const body = requireObject(request.body);
        const title = requireText(body.title, 'title', MAX_TITLE_LENGTH);
        const alerts = requireIds(body.alertIds, 'alertIds').map(findAlert);
        const severity = SEVERITIES.find((level) => alerts.some((alert) => alert.severity === level))!;
        const created: Case = {
          id: `CASE-${nextNumber(db.cases.map((item) => item.id), 'CASE', 201)}`,
          title,
          summary: '',
          severity,
          status: 'open',
          ownerId: actorId,
          createdAt: now().toISOString(),
          closedAt: null,
          tasks: [
            { id: 'TK-1', text: 'Confirm the scope: affected hosts and users', done: false },
            { id: 'TK-2', text: 'Contain the affected accounts and hosts', done: false },
            { id: 'TK-3', text: 'Record the cause and the outcome', done: false },
          ],
          notes: [],
          activity: [],
        };
        record(created, actorId, 'Opened the case');
        db.cases.push(created);
        alerts.forEach((alert) => applyChange(alert, { caseId: created.id }, actorId));
        return caseDetail(created);
      },
    ],
    [
      'GET',
      '/cases/:id',
      (_request, id): CaseDetail => {
        const detail = caseDetail(findCase(id));
        return scenario === 'empty' ? { ...detail, alerts: [], tasks: [], notes: [], activity: [] } : detail;
      },
    ],
    [
      'PATCH',
      '/cases/:id',
      (request, id) => {
        const actorId = requireActor(request);
        const item = findCase(id);
        const status = requireCaseStatus(requireObject(request.body).status);
        if (status !== item.status) {
          item.status = status;
          item.closedAt = status === 'closed' ? now().toISOString() : null;
          record(item, actorId, `Changed status to ${status}`);
        }
        return caseDetail(item);
      },
    ],
    [
      'POST',
      '/cases/:id/notes',
      (request, id) => {
        const actorId = requireActor(request);
        const item = findCase(id);
        addNote(item, actorId, requireText(requireObject(request.body).text, 'text', MAX_NOTE_LENGTH));
        return caseDetail(item);
      },
    ],
    [
      'PATCH',
      '/cases/:id/tasks/:childId',
      (request, id, taskId) => {
        const actorId = requireActor(request);
        const item = findCase(id);
        const task = item.tasks.find((entry) => entry.id === taskId);
        if (!task) throw new ApiError(404, 'not_found', `${id} has no task with the ID "${taskId}".`);
        const { done } = requireObject(request.body);
        if (typeof done !== 'boolean') throw new ApiError(400, 'invalid_field', '"done" must be true or false.');
        if (task.done !== done) {
          task.done = done;
          record(item, actorId, `${done ? 'Completed' : 'Reopened'} the task "${task.text}"`);
        }
        return caseDetail(item);
      },
    ],
  ];

  /** Endpoints that keep working in every scenario, so the analyst can always get back to normal. */
  const controlRoutes: typeof routes = [
    [
      'GET',
      '/health',
      (): Health => ({
        status: 'ok',
        version: options.version,
        mode: options.mode,
        startedAt,
        alerts: db.alerts.length,
        cases: db.cases.length,
        scenario,
      }),
    ],
    [
      'PUT',
      '/scenario',
      (request) => {
        const value = requireObject(request.body).scenario;
        if (!SCENARIOS.includes(value as Scenario)) {
          throw new ApiError(400, 'invalid_field', `"scenario" must be one of: ${SCENARIOS.join(', ')}.`);
        }
        scenario = value as Scenario;
        return { scenario };
      },
    ],
    [
      'POST',
      '/reset',
      (request) => {
        requireActor(request);
        resetData();
        scenario = 'normal';
        return { alerts: db.alerts.length };
      },
    ],
  ];

  /** What the list screens see. The "empty" scenario hides the data without deleting it. */
  function viewedData(): Database {
    return scenario === 'empty' ? { ...db, alerts: [], cases: [] } : db;
  }

  function match(table: typeof routes, request: ApiRequest) {
    const parts = request.path.split('/').filter(Boolean);
    let pathExists = false;
    for (const [method, pattern, handler] of table) {
      const expected = pattern.split('/').filter(Boolean);
      if (expected.length !== parts.length) continue;
      if (!expected.every((segment, index) => segment.startsWith(':') || segment === parts[index])) continue;
      pathExists = true;
      if (method !== request.method) continue;
      const params = parts.filter((_, index) => expected[index].startsWith(':'));
      return { handler, params, pathExists };
    }
    return { handler: null, params: [], pathExists };
  }

  async function handle(request: ApiRequest): Promise<ApiResponse> {
    try {
      let found = match(controlRoutes, request);
      if (!found.pathExists) {
        // Only the data endpoints take part in the test scenarios. The analyst list is needed to draw the frame.
        if (request.path !== '/analysts') {
          if (scenario === 'slow') await new Promise((resolve) => setTimeout(resolve, SLOW_DELAY_MS));
          if (scenario === 'error') {
            throw new ApiError(503, 'test_scenario', 'The alert service is not responding (test scenario).');
          }
        }
        found = match(routes, request);
      }
      if (!found.handler) {
        throw found.pathExists
          ? new ApiError(405, 'method_not_allowed', `${request.method} is not supported here.`)
          : new ApiError(404, 'not_found', 'There is no such endpoint.');
      }
      const body = found.handler(request, found.params[0] ?? '', found.params[1] ?? '');
      if (request.method !== 'GET' && request.path !== '/scenario') options.save?.(db);
      return { status: 200, body };
    } catch (error) {
      if (error instanceof ApiError) {
        const body: ApiErrorBody = { error: { code: error.code, message: error.message, details: error.details } };
        return { status: error.status, body };
      }
      options.onUnexpectedError?.(error);
      const body: ApiErrorBody = {
        error: { code: 'internal_error', message: 'The alert service had an unexpected problem.' },
      };
      return { status: 500, body };
    }
  }

  return { handle };
}

export type MockApi = ReturnType<typeof createMockApi>;
