import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMockApi, type MockApi } from '../../mock-api/core/api';
import type { Alert, AlertPage, CaseDetail, Dashboard, Database } from '../../shared/types';

const seed = JSON.parse(readFileSync('mock-api/seed/database.json', 'utf8')) as Database;
const NOW = new Date('2027-03-01T10:00:00Z');

let api: MockApi;
let save: ReturnType<typeof vi.fn<(db: Database) => void>>;

beforeEach(() => {
  save = vi.fn<(db: Database) => void>();
  api = createMockApi({ seed: structuredClone(seed), save, mode: 'server', version: 'test', now: () => NOW });
});

async function call<T>(method: string, path: string, body?: unknown, actorId: string | null = 'asha') {
  const url = new URL(path, 'http://localhost');
  const response = await api.handle({ method, path: url.pathname, query: url.searchParams, body, actorId });
  return { status: response.status, body: response.body as T, error: (response.body as { error?: { code: string; details?: string[] } }).error };
}

const openAlerts = async () => (await call<AlertPage>('GET', '/alerts?status=new')).body.items;

describe('sample data', () => {
  it('has 500 alerts with unique IDs and evidence', () => {
    expect(seed.alerts).toHaveLength(500);
    expect(new Set(seed.alerts.map((alert) => alert.id)).size).toBe(500);
    expect(seed.alerts.every((alert) => alert.evidence.length > 0 && alert.description)).toBe(true);
  });

  it('keeps each alert in a possible order of events', () => {
    for (const alert of seed.alerts) {
      if (alert.acknowledgedAt) expect(alert.acknowledgedAt >= alert.createdAt).toBe(true);
      if (alert.closedAt) expect(alert.closedAt >= alert.acknowledgedAt!).toBe(true);
      expect(alert.status === 'closed').toBe(alert.disposition !== null);
    }
  });

  it('moves the timestamps up to the present', async () => {
    const { body } = await call<AlertPage>('GET', '/alerts?sort=newest&pageSize=1');
    const ageMinutes = (NOW.getTime() - Date.parse(body.items[0].createdAt)) / 60_000;
    expect(ageMinutes).toBeGreaterThanOrEqual(0);
    expect(ageMinutes).toBeLessThan(30);
  });
});

describe('alert list', () => {
  it('filters, sorts by priority and counts', async () => {
    const { body } = await call<AlertPage>('GET', '/alerts?severity=critical,high&status=new,in_progress&pageSize=100');
    expect(body.total).toBeGreaterThan(0);
    const severities = body.items.map((alert) => alert.severity);
    expect(new Set(severities)).toEqual(new Set(['critical', 'high']));
    expect(severities.lastIndexOf('critical')).toBeLessThan(severities.indexOf('high'));
  });

  it('searches hosts without regard to case', async () => {
    const { body } = await call<AlertPage>('GET', '/alerts?q=srv-dc01&pageSize=100');
    expect(body.total).toBeGreaterThan(0);
    expect(body.items.every((alert) => JSON.stringify(alert).includes('SRV-DC01'))).toBe(true);
  });

  it('finds sign-in alerts under the other names people use', async () => {
    const expected = (await call<AlertPage>('GET', '/alerts?q=failed%20sign-in')).body.total;
    expect(expected).toBeGreaterThan(0);
    for (const words of ['failed login', 'Failed logins', 'failed log in', 'failed logon', 'failed sign in']) {
      const { body } = await call<AlertPage>('GET', `/alerts?q=${encodeURIComponent(words)}`);
      expect(body.total, words).toBe(expected);
    }
    // Names that really contain "login" are still found.
    expect((await call<AlertPage>('GET', '/alerts?q=secure-login')).body.total).toBeGreaterThan(0);
  });

  it('returns the last page when the requested page no longer exists', async () => {
    const { body } = await call<AlertPage>('GET', '/alerts?page=999');
    expect(body.page).toBe(20);
    expect(body.items).toHaveLength(25);
  });

  it.each(['severity=urgent', 'page=0', 'pageSize=5000', 'sort=random'])('rejects %s', async (query) => {
    expect((await call('GET', `/alerts?${query}`)).status).toBe(400);
  });
});

describe('changing alerts', () => {
  it('starts work when a new alert is assigned', async () => {
    const [alert] = await openAlerts();
    const { body } = await call<Alert>('PATCH', `/alerts/${alert.id}`, { assigneeId: 'mei' });
    expect(body).toMatchObject({ status: 'in_progress', assigneeId: 'mei', acknowledgedAt: NOW.toISOString() });
    expect(body.activity.at(-1)?.action).toBe('Assigned to Mei Tanaka');
    expect(save).toHaveBeenCalledOnce();
  });

  it('needs an outcome to close, and clears it on reopening', async () => {
    const [alert] = await openAlerts();
    const refused = await call('PATCH', `/alerts/${alert.id}`, { status: 'closed' });
    expect(refused.error?.code).toBe('disposition_required');

    const change = { status: 'closed', disposition: 'false_positive', note: 'Approved scanner.' };
    const closed = await call<Alert>('PATCH', `/alerts/${alert.id}`, change);
    expect(closed.body).toMatchObject({ status: 'closed', disposition: 'false_positive', assigneeId: 'asha' });
    expect(closed.body.notes.at(-1)?.text).toBe('Approved scanner.');

    const reopened = await call<Alert>('PATCH', `/alerts/${alert.id}`, { status: 'in_progress' });
    expect(reopened.body).toMatchObject({ status: 'in_progress', disposition: null, closedAt: null });
  });

  it('changes nothing when one ID in a bulk change is wrong', async () => {
    const [alert] = await openAlerts();
    const ids = [alert.id, 'ALT-missing'];
    expect((await call('POST', '/alerts/bulk', { ids, change: { assigneeId: 'mei' } })).status).toBe(404);
    expect((await call<Alert>('GET', `/alerts/${alert.id}`)).body.assigneeId).toBeNull();
    expect(save).not.toHaveBeenCalled();
  });

  it('refuses an unknown analyst', async () => {
    const [alert] = await openAlerts();
    expect((await call('PATCH', `/alerts/${alert.id}`, { status: 'in_progress' }, 'nobody')).status).toBe(401);
    expect((await call('PATCH', `/alerts/${alert.id}`, { assigneeId: 'nobody' })).status).toBe(400);
  });
});

describe('cases', () => {
  it('opens a case from alerts with the highest severity among them', async () => {
    const alerts = await openAlerts();
    const { body } = await call<CaseDetail>('POST', '/cases', {
      title: 'Stolen password',
      alertIds: alerts.slice(0, 2).map((alert) => alert.id),
    });
    expect(body).toMatchObject({ id: 'CASE-205', status: 'open', ownerId: 'asha', severity: alerts[0].severity });
    expect(body.alerts).toHaveLength(2);
  });

  it('does not add alerts to a closed case', async () => {
    const [alert] = await openAlerts();
    expect((await call('PATCH', `/alerts/${alert.id}`, { caseId: 'CASE-204' })).error?.code).toBe('case_closed');
  });

  it('saves tasks and status', async () => {
    await call('PATCH', '/cases/CASE-201/tasks/TK-2', { done: true });
    const { body } = await call<CaseDetail>('PATCH', '/cases/CASE-201', { status: 'closed' });
    expect(body.tasks[1].done).toBe(true);
    expect(body.closedAt).toBe(NOW.toISOString());
  });
});

describe('import', () => {
  const valid = { title: 'Test alert', severity: 'high', source: 'dns', host: 'WS-1', createdAt: '2027-03-01T09:00:00Z' };

  it('accepts the example file', async () => {
    const example: unknown = JSON.parse(readFileSync('examples/new-alerts.json', 'utf8'));
    const { status, body } = await call<{ imported: number; ids: string[] }>('POST', '/alerts/import', example);
    expect(status).toBe(200);
    expect(body).toEqual({ imported: 2, ids: ['ALT-10501', 'ALT-10502'] });
  });

  it('reports every problem and imports nothing', async () => {
    const bad = { ...valid, severity: 'urgent', createdAt: 'yesterday' };
    const { status, error } = await call('POST', '/alerts/import', [valid, bad, { ...valid, id: 'ALT-10001' }]);
    expect(status).toBe(400);
    expect(error?.details).toHaveLength(3);
    expect(error?.details?.[0]).toContain('Alert 2: "severity"');
    expect((await call<AlertPage>('GET', '/alerts')).body.total).toBe(500);
  });

  it.each([null, {}, [], 'text', { alerts: 'no' }])('rejects %j', async (body) => {
    expect((await call('POST', '/alerts/import', body)).status).toBe(400);
  });
});

describe('test scenarios', () => {
  it('fails or empties the data endpoints but not health', async () => {
    await call('PUT', '/scenario', { scenario: 'error' });
    expect((await call('GET', '/alerts')).status).toBe(503);
    expect((await call('GET', '/health')).status).toBe(200);

    await call('PUT', '/scenario', { scenario: 'empty' });
    expect((await call<AlertPage>('GET', '/alerts')).body.total).toBe(0);
    expect((await call<Dashboard>('GET', '/dashboard')).body.openTotal).toBe(0);

    await call('PUT', '/scenario', { scenario: 'normal' });
    expect((await call<AlertPage>('GET', '/alerts')).body.total).toBe(500);
  });
});

describe('unknown requests', () => {
  it('tells a wrong address from a wrong method', async () => {
    expect((await call('GET', '/nothing')).status).toBe(404);
    expect((await call('DELETE', '/alerts')).status).toBe(405);
  });
});
