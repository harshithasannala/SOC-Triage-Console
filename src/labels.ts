import type {
  AlertStatus,
  CaseStatus,
  Disposition,
  EvidenceType,
  Scenario,
  Severity,
  SortKey,
  Source,
} from '../shared/types';

/** Every name shown for a data value lives here, so the wording is the same on every screen. */
export const severityLabels: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  info: 'Info',
};

export const statusLabels: Record<AlertStatus | CaseStatus, string> = {
  new: 'New',
  in_progress: 'In progress',
  open: 'Open',
  contained: 'Contained',
  closed: 'Closed',
};

export const sourceLabels: Record<Source, string> = {
  endpoint: 'Endpoint',
  identity: 'Identity',
  email: 'Email',
  network: 'Network',
  cloud: 'Cloud',
  dns: 'DNS',
};

export const dispositionLabels: Record<Disposition, string> = {
  true_positive: 'True positive',
  false_positive: 'False positive',
  benign: 'Benign activity',
};

export const evidenceLabels: Record<EvidenceType, string> = {
  process: 'Process',
  file: 'File',
  network: 'Network',
  auth: 'Sign-in',
  email: 'Email',
  cloud: 'Cloud',
  dns: 'DNS',
};

export const sortLabels: Record<SortKey, string> = {
  priority: 'Priority',
  newest: 'Newest first',
  oldest: 'Oldest first',
};

export const scenarioLabels: Record<Scenario, string> = {
  normal: 'Normal',
  slow: 'Slow (loading states)',
  empty: 'No data (empty states)',
  error: 'Failing (error states)',
};

/** "1 alert", "2 alerts" */
export function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
}
