/**
 * Writes mock-api/seed/database.json: 500 synthetic alerts, five analysts and four cases.
 * Run with "npm run generate". Pass a different count or seed: "npm run generate -- 800 7".
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { RESPONSE_TARGET_MINUTES, type Alert, type Case, type Database, type Disposition } from '../../shared/types';
import { ANALYSTS } from './people';
import { createRandom } from './random';
import { RULES } from './rules';

const OUTPUT = new URL('../seed/database.json', import.meta.url);
/** A fixed time keeps the file identical between runs. The API moves it up to the present when it loads. */
const ANCHOR = Date.parse('2026-12-22T12:00:00.000Z');
const HISTORY_HOURS = 72;
const MINUTE = 60_000;

const count = Number(process.argv[2] ?? 500);
const seed = Number(process.argv[3] ?? 2026);
if (!Number.isInteger(count) || count < 50 || count > 5000 || !Number.isInteger(seed)) {
  console.error('Usage: npm run generate -- [count from 50 to 5000] [whole number seed]');
  process.exit(1);
}

const random = createRandom(seed);
const iso = (time: number) => new Date(time).toISOString();

const CLOSING_NOTES: Record<Disposition, string[]> = {
  true_positive: ['Confirmed with the user. Password reset and sessions ended.', 'Host isolated and handed to the endpoint team.'],
  false_positive: ['Matches the approved management tool. Rule needs tuning.', 'Known scanner address. No action needed.'],
  benign: ['User confirmed the activity. It was expected.', 'Planned change. The request number matches.'],
};

function createAlert(index: number, createdAt: number): Alert {
  const rule = random.weighted(RULES);
  const asset = rule.asset(random);
  const draft = rule.build(asset, random);
  const ageHours = (ANCHOR - createdAt) / (60 * MINUTE);

  // Older alerts are more likely to be finished, as in a queue that is being worked.
  const isClosed = ageHours > 1 && random.chance(Math.min(0.92, 0.35 + ageHours / 60));
  const target = RESPONSE_TARGET_MINUTES[rule.severity];
  // Urgent alerts are rarely left waiting for long. A few slip past the target, as on a busy shift.
  const isLate = ageHours * 60 > target * 2;
  const isUrgent = rule.severity === 'critical' || rule.severity === 'high';
  const isTaken = isClosed || (isUrgent && ageHours > 8) || random.chance(isLate ? (isUrgent ? 0.8 : 0.7) : 0.25);
  const latest = (ANCHOR - createdAt) / MINUTE;
  const acknowledgedAt = isTaken
    ? createdAt + Math.min(latest * 0.6, target * (random.int(5, 130) / 100)) * MINUTE
    : null;
  const closedAt = isClosed
    ? Math.min(ANCHOR - MINUTE, acknowledgedAt! + random.int(4, 95) * MINUTE)
    : null;
  const assignee = isTaken ? random.pick(ANALYSTS) : null;
  const disposition: Disposition | null = !isClosed
    ? null
    : random.chance(rule.falsePositiveRate)
      ? 'false_positive'
      : random.chance(0.6)
        ? 'true_positive'
        : 'benign';

  const alert: Alert = {
    id: `ALT-${10001 + index}`,
    title: draft.title,
    description: draft.description,
    severity: rule.severity,
    status: isClosed ? 'closed' : isTaken ? 'in_progress' : 'new',
    source: rule.source,
    rule: rule.name,
    technique: rule.technique,
    asset,
    createdAt: iso(createdAt),
    acknowledgedAt: acknowledgedAt === null ? null : iso(acknowledgedAt),
    closedAt: closedAt === null ? null : iso(closedAt),
    assigneeId: assignee?.id ?? null,
    caseId: null,
    disposition,
    nextSteps: rule.nextSteps,
    evidence: draft.evidence.map(({ before, ...item }, position) => ({
      id: `EV-${position + 1}`,
      at: iso(createdAt - before * 1000),
      ...item,
    })),
    notes: [],
    activity: [],
  };

  if (assignee && acknowledgedAt !== null) {
    alert.activity.push({ id: 'AC-1', at: iso(acknowledgedAt), actorId: assignee.id, action: `Assigned to ${assignee.name}` });
  }
  if (assignee && closedAt !== null && disposition) {
    alert.activity.push({
      id: 'AC-2',
      at: iso(closedAt),
      actorId: assignee.id,
      action: `Closed as ${{ true_positive: 'true positive', false_positive: 'false positive', benign: 'benign activity' }[disposition]}`,
    });
    alert.notes.push({ id: 'NT-1', at: iso(closedAt), authorId: assignee.id, text: random.pick(CLOSING_NOTES[disposition]) });
  }
  return alert;
}

/** More alerts arrive in working hours than overnight. */
function createTimes(): number[] {
  const times: number[] = [];
  while (times.length < count) {
    const time = ANCHOR - random.int(2 * 60, HISTORY_HOURS * 3600) * 1000;
    const hour = new Date(time).getUTCHours();
    if (random.chance(hour >= 3 && hour <= 14 ? 1 : 0.45)) times.push(time);
  }
  return times.sort((a, b) => a - b);
}

const CASE_PLANS = [
  { rule: 'Ransomware behaviour: mass file rename', title: 'Suspected ransomware on user workstations', summary: 'Several hosts show mass file renames after a file was opened from Downloads. We are checking whether they share one source.', status: 'open', owner: 'mei', size: 3 },
  { rule: 'Phishing link clicked', title: 'Phishing campaign using new domains', summary: 'Messages about invoices and shared documents point to domains registered this week.', status: 'open', owner: 'rohan', size: 6 },
  { rule: 'Password spray against sign-in portal', title: 'Password spray on the sign-in portal', summary: 'Repeated low-volume attempts from several addresses. The addresses are blocked and we are watching for new ones.', status: 'contained', owner: 'sofia', size: 4 },
  { rule: 'Storage bucket made public', title: 'Public storage bucket review', summary: 'Buckets were opened during a site migration. Access was removed and the logs show no unknown downloads.', status: 'closed', owner: 'mei', size: 3 },
] as const;

function createCases(alerts: Alert[]): Case[] {
  return CASE_PLANS.map((plan, index) => {
    const id = `CASE-${201 + index}`;
    const members = alerts
      .filter((alert) => alert.rule === plan.rule && (plan.status !== 'closed' || alert.status === 'closed'))
      .slice(-plan.size);
    const createdAt = Math.max(...members.map((alert) => Date.parse(alert.acknowledgedAt ?? alert.createdAt))) + 5 * MINUTE;
    const openedAt = iso(Math.min(createdAt, ANCHOR - 10 * MINUTE));
    const closedAt = plan.status === 'closed' ? iso(ANCHOR - 5 * MINUTE) : null;
    for (const alert of members) {
      alert.caseId = id;
      alert.activity.push({ id: `AC-${alert.activity.length + 1}`, at: openedAt, actorId: plan.owner, action: `Added to ${id}` });
      alert.activity.sort((a, b) => a.at.localeCompare(b.at));
    }
    const activity = [{ id: 'AC-1', at: openedAt, actorId: plan.owner, action: 'Opened the case' }];
    if (closedAt) activity.push({ id: 'AC-2', at: closedAt, actorId: plan.owner, action: 'Changed status to closed' });
    return {
      id,
      title: plan.title,
      summary: plan.summary,
      severity: members[0].severity,
      status: plan.status,
      ownerId: plan.owner,
      createdAt: openedAt,
      closedAt,
      tasks: [
        { id: 'TK-1', text: 'Confirm the scope: affected hosts and users', done: true },
        { id: 'TK-2', text: 'Contain the affected accounts and hosts', done: plan.status !== 'open' },
        { id: 'TK-3', text: 'Record the cause and the outcome', done: plan.status === 'closed' },
      ],
      notes: [],
      activity,
    };
  });
}

const alerts = createTimes().map((time, index) => createAlert(index, time));
const database: Database = { anchor: iso(ANCHOR), analysts: ANALYSTS, alerts, cases: createCases(alerts) };

mkdirSync(new URL('./', OUTPUT), { recursive: true });
writeFileSync(OUTPUT, `${JSON.stringify(database, null, 1)}\n`);

const open = alerts.filter((alert) => alert.status !== 'closed').length;
console.log(`Wrote ${alerts.length} alerts (${open} open) and ${database.cases.length} cases to mock-api/seed/database.json`);
