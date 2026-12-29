import { SEVERITIES, type Alert, type Dashboard, type Database, type Severity } from '../../shared/types';
import { currentShift, HOUR, MINUTE, responseDueAt } from '../../shared/time';
import { comparePriority, toSummary } from './alerts';

const HOURS_CHARTED = 12;
const NOISY_RULE_MINIMUM = 5;

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function countByHour(alerts: Alert[], now: Date): Dashboard['receivedByHour'] {
  const currentHour = new Date(now);
  currentHour.setMinutes(0, 0, 0);
  return Array.from({ length: HOURS_CHARTED }, (_, index) => {
    const start = currentHour.getTime() - (HOURS_CHARTED - 1 - index) * HOUR;
    const count = alerts.filter((alert) => {
      const at = Date.parse(alert.createdAt);
      return at >= start && at < start + HOUR;
    }).length;
    return { hour: new Date(start).toISOString(), count };
  });
}

function findNoisyRules(alerts: Alert[]): Dashboard['noisyRules'] {
  const rules = new Map<string, { closed: number; falsePositives: number }>();
  for (const alert of alerts) {
    if (alert.status !== 'closed') continue;
    const entry = rules.get(alert.rule) ?? { closed: 0, falsePositives: 0 };
    entry.closed += 1;
    if (alert.disposition === 'false_positive') entry.falsePositives += 1;
    rules.set(alert.rule, entry);
  }
  return [...rules]
    .map(([rule, counts]) => ({ rule, ...counts }))
    .filter((entry) => entry.closed >= NOISY_RULE_MINIMUM && entry.falsePositives > 0)
    .sort((a, b) => b.falsePositives / b.closed - a.falsePositives / a.closed)
    .slice(0, 5);
}

export function buildDashboard(db: Database, now: Date): Dashboard {
  const shift = currentShift(now);
  const shiftStart = shift.startsAt.getTime();
  const isThisShift = (at: string | null) => at !== null && Date.parse(at) >= shiftStart;

  const open = db.alerts.filter((alert) => alert.status !== 'closed');
  const closedThisShift = db.alerts.filter((alert) => isThisShift(alert.closedAt));
  const unassigned = open.filter((alert) => alert.assigneeId === null);
  const acknowledgeTimes = db.alerts
    .filter((alert) => isThisShift(alert.acknowledgedAt))
    .map((alert) => (Date.parse(alert.acknowledgedAt!) - Date.parse(alert.createdAt)) / MINUTE);
  const medianMinutes = median(acknowledgeTimes);

  return {
    generatedAt: now.toISOString(),
    shift: { name: shift.name, startsAt: shift.startsAt.toISOString(), endsAt: shift.endsAt.toISOString() },
    receivedThisShift: db.alerts.filter((alert) => isThisShift(alert.createdAt)).length,
    closedThisShift: closedThisShift.length,
    openTotal: open.length,
    overdue: open.filter((alert) => (responseDueAt(alert) ?? Infinity) < now.getTime()).length,
    medianMinutesToAcknowledge: medianMinutes === null ? null : Math.round(medianMinutes),
    openBySeverity: Object.fromEntries(
      SEVERITIES.map((severity) => [severity, open.filter((alert) => alert.severity === severity).length]),
    ) as Record<Severity, number>,
    receivedByHour: countByHour(db.alerts, now),
    workload: db.analysts.map((analyst) => ({
      analystId: analyst.id,
      open: open.filter((alert) => alert.assigneeId === analyst.id).length,
      closedThisShift: closedThisShift.filter((alert) => alert.assigneeId === analyst.id).length,
    })),
    noisyRules: findNoisyRules(db.alerts),
    needsAttention: unassigned.sort(comparePriority).slice(0, 5).map(toSummary),
  };
}
