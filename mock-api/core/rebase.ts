import type { Database } from '../../shared/types';

/**
 * Moves every timestamp forward by the age of the seed data, so the queue always looks live
 * however long ago the seed file was generated. The gaps between events are unchanged.
 */
export function rebaseDatabase(seed: Database, now: Date): Database {
  const offset = now.getTime() - Date.parse(seed.anchor);
  const move = (at: string) => new Date(Date.parse(at) + offset).toISOString();
  const moveOptional = (at: string | null) => (at === null ? null : move(at));
  const moveAll = <T extends { at: string }>(items: T[]) => items.map((item) => ({ ...item, at: move(item.at) }));

  return {
    anchor: now.toISOString(),
    analysts: seed.analysts,
    alerts: seed.alerts.map((alert) => ({
      ...alert,
      createdAt: move(alert.createdAt),
      acknowledgedAt: moveOptional(alert.acknowledgedAt),
      closedAt: moveOptional(alert.closedAt),
      evidence: moveAll(alert.evidence),
      notes: moveAll(alert.notes),
      activity: moveAll(alert.activity),
    })),
    cases: seed.cases.map((item) => ({
      ...item,
      createdAt: move(item.createdAt),
      closedAt: moveOptional(item.closedAt),
      notes: moveAll(item.notes),
      activity: moveAll(item.activity),
    })),
  };
}
