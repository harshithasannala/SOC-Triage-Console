import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import type { Alert, AlertChange } from '../../shared/types';
import { RequestError } from '../api/client';
import { useAddAlertNote, useAlert, useAnalysts, useChangeAlerts } from '../api/queries';
import { useCurrentAnalystId } from '../app/currentAnalyst';
import { useShortcuts } from '../app/shortcuts';
import { formatClockWithSeconds, formatDateTime, useNow } from '../app/time';
import { BackButton } from '../components/BackButton';
import { Button } from '../components/Button';
import { DetailList } from '../components/DetailList';
import { Select } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { SeverityBadge } from '../components/SeverityBadge';
import { Skeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StateMessage';
import { StatusBadge } from '../components/StatusBadge';
import { Timeline } from '../components/Timeline';
import { useToast } from '../components/Toast';
import { dispositionLabels, evidenceLabels, sourceLabels } from '../labels';
import { AddToCaseDialog } from './AddToCaseDialog';
import { CloseAlertsDialog } from './CloseAlertsDialog';
import { DueTime } from './DueTime';
import { HistoryPanel, NotesPanel } from './Notes';
import { useScreenTitle } from './useScreenTitle';
import styles from './AlertScreen.module.css';

export function AlertScreen() {
  const { id = '' } = useParams();
  useScreenTitle(id);
  const alert = useAlert(id);

  if (alert.isPending) {
    return (
      <>
        <PageHeader title={id} />
        <Skeleton label={`Loading ${id}`} lines={10} />
      </>
    );
  }
  if (alert.isError) {
    const isMissing = alert.error instanceof RequestError && alert.error.status === 404;
    return (
      <>
        <PageHeader title={id} />
        <ErrorState
          title={isMissing ? 'This alert does not exist' : 'This alert could not be loaded'}
          message={alert.error.message}
          onRetry={isMissing ? undefined : () => alert.refetch()}
        />
        <p>
          <Link to="/alerts">Back to the queue</Link>
        </p>
      </>
    );
  }
  return <AlertDetail key={id} alert={alert.data} />;
}

/** Plain text for a ticket or a chat message. */
function evidenceAsText(alert: Alert): string {
  const entries = alert.evidence.map((item) => {
    const fields = Object.entries(item.fields).map(([label, value]) => `  ${label}: ${value}`);
    return [`${item.at} ${evidenceLabels[item.type]}: ${item.summary}`, ...fields].join('\n');
  });
  return [`${alert.id} ${alert.title}`, ...entries].join('\n\n');
}

function AlertDetail({ alert }: { alert: Alert }) {
  const navigate = useNavigate();
  const location = useLocation();
  const now = useNow();
  const { data: analysts = [] } = useAnalysts();
  const analystId = useCurrentAnalystId();
  const changeAlerts = useChangeAlerts();
  const addNote = useAddAlertNote(alert.id);
  const showToast = useToast();
  const noteInput = useRef<HTMLTextAreaElement>(null);
  const [dialog, setDialog] = useState<'close' | 'case' | null>(null);

  const isClosed = alert.status === 'closed';

  // Closing an alert removes the button that opened the dialog, so focus would fall back to the page.
  useEffect(() => {
    if (dialog !== null || document.activeElement !== document.body) return;
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [dialog]);

  // The list this alert was opened from, so the analyst can go through it without returning to the queue.
  const listIds = (location.state as { alertIds?: string[] } | null)?.alertIds ?? [];
  const position = listIds.indexOf(alert.id);
  const previousId = listIds[position - 1];
  const nextId = position >= 0 ? listIds[position + 1] : undefined;
  const openAlert = (id: string | undefined) => {
    if (id) navigate(`/alerts/${id}`, { state: location.state, replace: true });
  };
  const goBack = () => (position >= 0 ? navigate(-1) : navigate('/alerts'));

  const save = (change: AlertChange, message: string) =>
    changeAlerts.mutate(
      { ids: [alert.id], change },
      {
        onSuccess: () => showToast(message),
        onError: (error) => showToast(`${alert.id} was not changed. ${error.message}`, 'danger'),
      },
    );
  const assignToMe = () => {
    if (!isClosed && alert.assigneeId !== analystId) save({ assigneeId: analystId }, `Assigned ${alert.id} to you.`);
  };

  const copyEvidence = async () => {
    try {
      await navigator.clipboard.writeText(evidenceAsText(alert));
      showToast('Evidence copied.');
    } catch {
      showToast('The browser did not allow copying. Select the text and copy it instead.', 'danger');
    }
  };

  useShortcuts({
    a: assignToMe,
    c: () => !isClosed && setDialog('close'),
    e: () => !isClosed && setDialog('case'),
    n: () => noteInput.current?.focus(),
    j: () => openAlert(nextId),
    k: () => openAlert(previousId),
    b: goBack,
  });

  return (
    <>
      <div className={styles.navigation}>
        <BackButton onClick={goBack} />
        {position >= 0 && (
          <>
            <span className={styles.position}>
              {position + 1} of {listIds.length} in this list
            </span>
            <Button variant="quiet" shortcut="k" disabled={!previousId} onClick={() => openAlert(previousId)}>
              Previous
            </Button>
            <Button variant="quiet" shortcut="j" disabled={!nextId} onClick={() => openAlert(nextId)}>
              Next
            </Button>
          </>
        )}
      </div>

      <PageHeader
        title={alert.title}
        context={
          <>
            <SeverityBadge severity={alert.severity} />
            <StatusBadge status={alert.status} />
            <span>{alert.id}</span>
            {alert.disposition ? (
              <span>Outcome: {dispositionLabels[alert.disposition]}</span>
            ) : (
              <DueTime alert={alert} now={now} />
            )}
          </>
        }
        actions={
          isClosed ? (
            <Button
              disabled={changeAlerts.isPending}
              onClick={() => save({ status: 'in_progress' }, `Reopened ${alert.id}.`)}
            >
              Reopen
            </Button>
          ) : (
            <>
              <Button
                shortcut="a"
                disabled={alert.assigneeId === analystId || changeAlerts.isPending}
                onClick={assignToMe}
              >
                {alert.assigneeId === analystId ? 'Assigned to you' : 'Assign to me'}
              </Button>
              <Button shortcut="e" onClick={() => setDialog('case')}>
                Add to case
              </Button>
              <Button variant="primary" shortcut="c" onClick={() => setDialog('close')}>
                Close alert
              </Button>
            </>
          )
        }
      />

      <div className={styles.columns}>
        <div className={styles.column}>
          <Panel title="What happened">
            <p className={styles.description}>{alert.description}</p>
          </Panel>

          <Panel
            title="Evidence timeline"
            actions={
              alert.evidence.length > 0 && (
                <Button variant="quiet" onClick={copyEvidence}>
                  Copy evidence
                </Button>
              )
            }
          >
            {alert.evidence.length === 0 ? (
              <EmptyState title="No evidence was attached">
                Look up {alert.asset.host} in the source system for the original event.
              </EmptyState>
            ) : (
              <Timeline
                label="Evidence in time order"
                items={[
                  ...alert.evidence.map((item) => ({
                    id: item.id,
                    at: item.at,
                    time: formatClockWithSeconds(item.at),
                    tag: evidenceLabels[item.type],
                    title: item.summary,
                    children: (
                      <DetailList
                        monospace
                        items={Object.entries(item.fields).map(([label, value]) => ({ label, value }))}
                      />
                    ),
                  })),
                  {
                    id: 'raised',
                    at: alert.createdAt,
                    time: formatClockWithSeconds(alert.createdAt),
                    title: `Alert raised by the rule "${alert.rule}"`,
                    highlight: true,
                  },
                ]}
              />
            )}
          </Panel>
        </div>

        <div className={styles.column}>
          <Panel title="Next steps">
            {alert.nextSteps.length === 0 ? (
              <p className={styles.description}>This rule has no suggested steps.</p>
            ) : (
              <ol className={styles.steps}>
                {alert.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </Panel>

          <Panel title="Details">
            <DetailList
              items={[
                {
                  label: 'Assignee',
                  value: isClosed ? (
                    (analysts.find((analyst) => analyst.id === alert.assigneeId)?.name ?? 'Unassigned')
                  ) : (
                    <Select
                      label="Assignee"
                      hideLabel
                      value={alert.assigneeId ?? ''}
                      disabled={changeAlerts.isPending}
                      onChange={(event) => save({ assigneeId: event.target.value || null }, 'Assignee changed.')}
                      options={[
                        { value: '', label: 'Unassigned' },
                        ...analysts.map((analyst) => ({ value: analyst.id, label: analyst.name })),
                      ]}
                    />
                  ),
                },
                { label: 'Case', value: alert.caseId ? <Link to={`/cases/${alert.caseId}`}>{alert.caseId}</Link> : 'None' },
                {
                  label: 'Host',
                  value: `${alert.asset.host}${alert.asset.criticality === 'high' ? ' (business critical)' : ''}`,
                },
                { label: 'IP address', value: alert.asset.ip },
                { label: 'User', value: alert.asset.user },
                { label: 'Received', value: formatDateTime(alert.createdAt) },
                { label: 'Source', value: sourceLabels[alert.source] },
                { label: 'Rule', value: alert.rule },
                {
                  label: 'MITRE ATT&CK',
                  value: alert.technique ? `${alert.technique.id} ${alert.technique.name}` : 'Not mapped',
                },
              ]}
            />
          </Panel>

          <NotesPanel notes={alert.notes} analysts={analysts} onAdd={addNote.mutateAsync} inputRef={noteInput} />
          <HistoryPanel activity={alert.activity} analysts={analysts} />
        </div>
      </div>

      {dialog === 'close' && (
        <CloseAlertsDialog
          alerts={[alert]}
          onClose={() => setDialog(null)}
          onDone={() => setDialog(null)}
        />
      )}
      {dialog === 'case' && (
        <AddToCaseDialog
          alertIds={[alert.id]}
          suggestedTitle={alert.title}
          onClose={() => setDialog(null)}
          onDone={() => setDialog(null)}
        />
      )}
    </>
  );
}
