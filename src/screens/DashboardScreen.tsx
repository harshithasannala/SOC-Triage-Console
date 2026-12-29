import { Link } from 'react-router-dom';
import { SEVERITIES, type Analyst, type Dashboard } from '../../shared/types';
import { useAnalysts, useDashboard } from '../api/queries';
import { MINUTE } from '../../shared/time';
import { formatClock, formatDuration } from '../app/time';
import { BarChart } from '../components/BarChart';
import { Button } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { SeverityBadge } from '../components/SeverityBadge';
import { Skeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StateMessage';
import { StatTile } from '../components/StatTile';
import { useToast } from '../components/Toast';
import { plural, severityLabels } from '../labels';
import { AlertTable } from './AlertTable';
import { useScreenTitle } from './useScreenTitle';
import tableStyles from './AlertTable.module.css';
import styles from './DashboardScreen.module.css';

const formatMedian = (minutes: number | null) => (minutes === null ? 'None yet' : formatDuration(minutes * MINUTE));

/** Plain text for the handover message at the end of a shift. */
function handoverText(data: Dashboard): string {
  return [
    `${data.shift.name} handover, ${formatClock(data.shift.startsAt)} to ${formatClock(data.shift.endsAt)}`,
    `Received: ${data.receivedThisShift}. Closed: ${data.closedThisShift}. Still open: ${data.openTotal}. Overdue: ${data.overdue}.`,
    `Open by severity: ${SEVERITIES.map((level) => `${severityLabels[level]} ${data.openBySeverity[level]}`).join(', ')}.`,
    ...(data.needsAttention.length > 0
      ? ['Take first:', ...data.needsAttention.map((alert) => `- ${alert.id} (${severityLabels[alert.severity]}) ${alert.title}`)]
      : ['No alerts are waiting for an analyst.']),
  ].join('\n');
}

/** The dashboard counts open alerts, so its links show only those. */
const OPEN_ALERTS = '/alerts?status=new,in_progress';

export function DashboardScreen() {
  useScreenTitle('Shift dashboard');
  const dashboard = useDashboard();
  const { data: analysts = [] } = useAnalysts();
  const showToast = useToast();

  const copyHandover = async (data: Dashboard) => {
    try {
      await navigator.clipboard.writeText(handoverText(data));
      showToast('Handover copied.');
    } catch {
      showToast('The browser did not allow copying the handover.', 'danger');
    }
  };

  const data = dashboard.data;
  const isEmpty = data && data.openTotal === 0 && data.receivedThisShift === 0 && data.closedThisShift === 0;

  return (
    <>
      <PageHeader
        title="Shift dashboard"
        context={data && `${data.shift.name}, ${formatClock(data.shift.startsAt)} to ${formatClock(data.shift.endsAt)}`}
        actions={data && !isEmpty && <Button onClick={() => copyHandover(data)}>Copy handover</Button>}
      />
      {dashboard.isPending && <Skeleton label="Loading the dashboard" lines={10} />}
      {dashboard.isError && (
        <ErrorState
          title="The dashboard could not be loaded"
          message={dashboard.error.message}
          onRetry={() => dashboard.refetch()}
        />
      )}
      {isEmpty && (
        <EmptyState title="Nothing to report yet" action={<Link to="/system">Import alerts</Link>}>
          No alerts have arrived this shift and none are open.
        </EmptyState>
      )}
      {data && !isEmpty && <DashboardContent data={data} analysts={analysts} />}
    </>
  );
}

function DashboardContent({ data, analysts }: { data: Dashboard; analysts: Analyst[] }) {
  return (
    <>
      <div className={styles.tiles}>
        <StatTile
          label="Overdue"
          value={data.overdue}
          needsAction={data.overdue > 0}
          detail={data.overdue > 0 ? 'Not taken within the response target' : 'All alerts are within target'}
        />
        <StatTile label="Open" value={data.openTotal} detail={<Link to={OPEN_ALERTS}>See the queue</Link>} />
        <StatTile label="Received this shift" value={data.receivedThisShift} />
        <StatTile label="Closed this shift" value={data.closedThisShift} />
        <StatTile
          label="Typical time to take an alert"
          value={formatMedian(data.medianMinutesToAcknowledge)}
          detail="Median for this shift"
        />
      </div>

      {/* The numbers stay in place while this part scrolls. It takes the focus, so the arrow keys can scroll it. */}
      <div className={`${styles.details} fills-window`} role="region" aria-label="Details of the shift" tabIndex={0}>
        <Panel title="Take these first">
          {data.needsAttention.length === 0 ? (
            <p>Every open alert has an analyst.</p>
          ) : (
            <AlertTable caption="Unassigned alerts with the highest priority" alerts={data.needsAttention} />
          )}
        </Panel>

        <div className={styles.columns}>
          <Panel title="Alerts received per hour">
            <BarChart
              caption="Alerts received in each of the last 12 hours"
              headings={['Hour starting', 'Alerts']}
              bars={data.receivedByHour.map((entry) => ({ label: formatClock(entry.hour), value: entry.count }))}
            />
          </Panel>

          <Panel title="Open by severity">
            <table className={tableStyles.table}>
              <caption className="visually-hidden">Open alerts by severity</caption>
              <thead>
                <tr>
                  <th scope="col">Severity</th>
                  <th scope="col">Open</th>
                </tr>
              </thead>
              <tbody>
                {SEVERITIES.map((severity) => (
                  <tr key={severity}>
                    <td>
                      <SeverityBadge severity={severity} />
                    </td>
                    <td>
                      <Link
                        to={`${OPEN_ALERTS}&severity=${severity}`}
                        aria-label={`${plural(data.openBySeverity[severity], 'open alert')}, ${severityLabels[severity]}`}
                      >
                        {data.openBySeverity[severity]}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <Panel title="Rules to tune">
            {data.noisyRules.length === 0 ? (
              <p>No rule has enough closed alerts to compare yet.</p>
            ) : (
              <table className={tableStyles.table}>
                <caption className="visually-hidden">Rules with the highest share of false positives</caption>
                <thead>
                  <tr>
                    <th scope="col">Rule</th>
                    <th scope="col">False positives</th>
                  </tr>
                </thead>
                <tbody>
                  {data.noisyRules.map((entry) => (
                    <tr key={entry.rule}>
                      <td>
                        <Link to={`/alerts?status=closed&q=${encodeURIComponent(entry.rule)}`} className={tableStyles.link}>
                          {entry.rule}
                        </Link>
                      </td>
                      <td>
                        {Math.round((entry.falsePositives / entry.closed) * 100)}% ({entry.falsePositives} of {entry.closed})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Panel>

          <Panel title="Workload">
            <table className={tableStyles.table}>
              <caption className="visually-hidden">Workload by analyst</caption>
              <thead>
                <tr>
                  <th scope="col">Analyst</th>
                  <th scope="col">Open</th>
                  <th scope="col">Closed this shift</th>
                </tr>
              </thead>
              <tbody>
                {data.workload.map((entry) => {
                  const name = analysts.find((analyst) => analyst.id === entry.analystId)?.name ?? entry.analystId;
                  return (
                    <tr key={entry.analystId}>
                      <td>
                        <Link to={`${OPEN_ALERTS}&assignee=${entry.analystId}`}>{name}</Link>
                      </td>
                      <td>{entry.open}</td>
                      <td>{entry.closedThisShift}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Panel>
        </div>
      </div>
    </>
  );
}
