import type {
  Alert,
  AlertChange,
  AlertPage,
  Analyst,
  ApiErrorBody,
  CaseDetail,
  CaseListItem,
  CaseStatus,
  Dashboard,
  Health,
  ImportResult,
  Scenario,
} from '../../shared/types';
import { getCurrentAnalystId } from '../app/currentAnalyst';

const TIMEOUT_MS = 15_000;
/** Engineers: set VITE_API_URL at build time to point the console at the real backend. */
const API_URL: string = import.meta.env.VITE_API_URL ?? '/api';
const RUNS_IN_BROWSER = import.meta.env.VITE_API_MODE === 'browser';

/** A failed request, with a message that can be shown to the analyst as it is. */
export class RequestError extends Error {
  readonly status: number;
  readonly details: string[];

  constructor(status: number, message: string, details: string[] = []) {
    super(message);
    this.name = 'RequestError';
    this.status = status;
    this.details = details;
  }
}

interface RawResponse {
  status: number;
  body: unknown;
}

async function sendToServer(method: string, path: string, body: unknown): Promise<RawResponse> {
  let response: Response;
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-Analyst-Id': getCurrentAnalystId() },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === 'TimeoutError';
    throw new RequestError(
      0,
      timedOut
        ? 'The alert service took too long to answer.'
        : 'The alert service cannot be reached. Check that it is running and that you are connected.',
    );
  }
  try {
    return { status: response.status, body: await response.json() };
  } catch {
    throw new RequestError(response.status, 'The alert service sent an answer that could not be read.');
  }
}

async function sendInBrowser(method: string, path: string, body: unknown): Promise<RawResponse> {
  const { browserApi } = await import('./browserApi');
  const url = new URL(path, 'http://localhost');
  const response = await browserApi.handle({
    method,
    path: url.pathname,
    query: url.searchParams,
    body,
    actorId: getCurrentAnalystId(),
  });
  // Copy the answer, as a network would, so the page cannot change the stored data by accident.
  return { status: response.status, body: structuredClone(response.body) };
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await (RUNS_IN_BROWSER ? sendInBrowser : sendToServer)(method, path, body);
  if (response.status >= 200 && response.status < 300) return response.body as T;
  const error = (response.body as Partial<ApiErrorBody> | null)?.error;
  throw new RequestError(response.status, error?.message ?? 'The alert service could not complete the request.', error?.details);
}

const id = encodeURIComponent;

export const api = {
  health: () => request<Health>('GET', '/health'),
  analysts: () => request<Analyst[]>('GET', '/analysts'),
  dashboard: () => request<Dashboard>('GET', '/dashboard'),

  alerts: (query: string) => request<AlertPage>('GET', `/alerts?${query}`),
  alert: (alertId: string) => request<Alert>('GET', `/alerts/${id(alertId)}`),
  changeAlert: (alertId: string, change: AlertChange) => request<Alert>('PATCH', `/alerts/${id(alertId)}`, change),
  changeAlerts: (ids: string[], change: AlertChange) =>
    request<{ updated: number }>('POST', '/alerts/bulk', { ids, change }),
  addAlertNote: (alertId: string, text: string) => request<Alert>('POST', `/alerts/${id(alertId)}/notes`, { text }),
  importAlerts: (data: unknown) => request<ImportResult>('POST', '/alerts/import', data),

  cases: () => request<CaseListItem[]>('GET', '/cases'),
  case: (caseId: string) => request<CaseDetail>('GET', `/cases/${id(caseId)}`),
  createCase: (title: string, alertIds: string[]) => request<CaseDetail>('POST', '/cases', { title, alertIds }),
  changeCaseStatus: (caseId: string, status: CaseStatus) =>
    request<CaseDetail>('PATCH', `/cases/${id(caseId)}`, { status }),
  addCaseNote: (caseId: string, text: string) => request<CaseDetail>('POST', `/cases/${id(caseId)}/notes`, { text }),
  setCaseTask: (caseId: string, taskId: string, done: boolean) =>
    request<CaseDetail>('PATCH', `/cases/${id(caseId)}/tasks/${id(taskId)}`, { done }),

  setScenario: (scenario: Scenario) => request<{ scenario: Scenario }>('PUT', '/scenario', { scenario }),
  reset: () => request<{ alerts: number }>('POST', '/reset'),
};
