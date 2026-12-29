/**
 * The data contract between the console and its API.
 * The real backend must return these shapes; see docs/API.md for the endpoints.
 * All timestamps are ISO 8601 strings in UTC.
 */

export const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info'] as const;
export type Severity = (typeof SEVERITIES)[number];

export const ALERT_STATUSES = ['new', 'in_progress', 'closed'] as const;
export type AlertStatus = (typeof ALERT_STATUSES)[number];

export const SOURCES = ['endpoint', 'identity', 'email', 'network', 'cloud', 'dns'] as const;
export type Source = (typeof SOURCES)[number];

export const DISPOSITIONS = ['true_positive', 'false_positive', 'benign'] as const;
export type Disposition = (typeof DISPOSITIONS)[number];

export const CASE_STATUSES = ['open', 'contained', 'closed'] as const;
export type CaseStatus = (typeof CASE_STATUSES)[number];

export const EVIDENCE_TYPES = ['process', 'file', 'network', 'auth', 'email', 'cloud', 'dns'] as const;
export type EvidenceType = (typeof EVIDENCE_TYPES)[number];

export const SCENARIOS = ['normal', 'slow', 'empty', 'error'] as const;
export type Scenario = (typeof SCENARIOS)[number];

/** Minutes allowed between an alert arriving and an analyst taking it. */
export const RESPONSE_TARGET_MINUTES: Record<Severity, number> = {
  critical: 15,
  high: 60,
  medium: 240,
  low: 1440,
  info: 4320,
};

export interface Analyst {
  id: string;
  name: string;
  role: string;
}

export interface Evidence {
  id: string;
  at: string;
  type: EvidenceType;
  summary: string;
  /** Raw observables, shown as label and value pairs. */
  fields: Record<string, string>;
}

export interface Note {
  id: string;
  at: string;
  authorId: string;
  text: string;
}

export interface Activity {
  id: string;
  at: string;
  actorId: string;
  action: string;
}

export interface Asset {
  host: string;
  ip: string;
  user: string;
  criticality: 'high' | 'normal';
}

export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: Severity;
  status: AlertStatus;
  source: Source;
  rule: string;
  technique: { id: string; name: string } | null;
  asset: Asset;
  createdAt: string;
  acknowledgedAt: string | null;
  closedAt: string | null;
  assigneeId: string | null;
  caseId: string | null;
  disposition: Disposition | null;
  nextSteps: string[];
  evidence: Evidence[];
  notes: Note[];
  activity: Activity[];
}

/** The queue does not need evidence, notes or history, so the list endpoint leaves them out. */
export type AlertSummary = Omit<Alert, 'evidence' | 'notes' | 'activity' | 'nextSteps' | 'description'>;

export interface CaseTask {
  id: string;
  text: string;
  done: boolean;
}

export interface Case {
  id: string;
  title: string;
  summary: string;
  severity: Severity;
  status: CaseStatus;
  ownerId: string;
  createdAt: string;
  closedAt: string | null;
  tasks: CaseTask[];
  notes: Note[];
  activity: Activity[];
}

export interface CaseListItem extends Case {
  alertCount: number;
}

export interface CaseDetail extends Case {
  alerts: AlertSummary[];
}

export const SORT_KEYS = ['priority', 'newest', 'oldest'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export interface AlertPage {
  items: AlertSummary[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AlertChange {
  status?: AlertStatus;
  assigneeId?: string | null;
  disposition?: Disposition;
  caseId?: string | null;
  /** Saved as a note alongside the change, for example the reason for closing. */
  note?: string;
}

export interface Dashboard {
  generatedAt: string;
  shift: { name: string; startsAt: string; endsAt: string };
  receivedThisShift: number;
  closedThisShift: number;
  openTotal: number;
  overdue: number;
  medianMinutesToAcknowledge: number | null;
  openBySeverity: Record<Severity, number>;
  receivedByHour: { hour: string; count: number }[];
  workload: { analystId: string; open: number; closedThisShift: number }[];
  noisyRules: { rule: string; closed: number; falsePositives: number }[];
  needsAttention: AlertSummary[];
}

export interface Health {
  status: 'ok';
  version: string;
  mode: 'server' | 'browser';
  startedAt: string;
  alerts: number;
  cases: number;
  scenario: Scenario;
}

export interface ImportResult {
  imported: number;
  ids: string[];
}

export interface ApiErrorBody {
  error: { code: string; message: string; details?: string[] };
}

export interface Database {
  /** The time the timestamps were written against. Used to move seed data up to the present. */
  anchor: string;
  analysts: Analyst[];
  alerts: Alert[];
  cases: Case[];
}
