import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { CASE_STATUSES, type CaseDetail, type CaseStatus } from '../../shared/types';
import { RequestError } from '../api/client';
import { useAddCaseNote, useAnalysts, useCase, useChangeCaseStatus, useSetCaseTask } from '../api/queries';
import { useShortcuts } from '../app/shortcuts';
import { formatDateTime } from '../app/time';
import { BackButton } from '../components/BackButton';
import { Checkbox } from '../components/Checkbox';
import { DetailList } from '../components/DetailList';
import { Select } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { SeverityBadge } from '../components/SeverityBadge';
import { Skeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StateMessage';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import { plural, statusLabels } from '../labels';
import { AlertTable } from './AlertTable';
import { HistoryPanel, NotesPanel } from './Notes';
import { useScreenTitle } from './useScreenTitle';
import styles from './AlertScreen.module.css';

export function CaseScreen() {
  const { id = '' } = useParams();
  useScreenTitle(id);
  const caseQuery = useCase(id);

  if (caseQuery.isPending) {
    return (
      <>
        <PageHeader title={id} />
        <Skeleton label={`Loading ${id}`} lines={10} />
      </>
    );
  }
  if (caseQuery.isError) {
    const isMissing = caseQuery.error instanceof RequestError && caseQuery.error.status === 404;
    return (
      <>
        <PageHeader title={id} />
        <ErrorState
          title={isMissing ? 'This case does not exist' : 'This case could not be loaded'}
          message={caseQuery.error.message}
          onRetry={isMissing ? undefined : () => caseQuery.refetch()}
        />
        <p>
          <Link to="/cases">Back to cases</Link>
        </p>
      </>
    );
  }
  return <CaseContent key={id} item={caseQuery.data} />;
}

const unique = (values: string[]) => [...new Set(values)].sort().join(', ') || 'None';

function CaseContent({ item }: { item: CaseDetail }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: analysts = [] } = useAnalysts();
  const changeStatus = useChangeCaseStatus(item.id);
  const setTask = useSetCaseTask(item.id);
  const addNote = useAddCaseNote(item.id);
  const showToast = useToast();
  const openAlerts = item.alerts.filter((alert) => alert.status !== 'closed').length;

  // A case can be opened from the list or from an alert. Without a page before it, the list is the way back.
  const goBack = () => (location.key === 'default' ? navigate('/cases') : navigate(-1));
  useShortcuts({ b: goBack });

  const saveStatus = (status: CaseStatus) =>
    changeStatus.mutate(status, {
      onSuccess: () => showToast(`${item.id} is now ${statusLabels[status].toLowerCase()}.`),
      onError: (error) => showToast(`The status was not changed. ${error.message}`, 'danger'),
    });

  return (
    <>
      <PageHeader
        title={item.title}
        back={<BackButton onClick={goBack} />}
        context={
          <>
            <SeverityBadge severity={item.severity} />
            <StatusBadge status={item.status} />
            <span>{item.id}</span>
          </>
        }
        actions={
          <Select
            label="Case status"
            value={item.status}
            disabled={changeStatus.isPending}
            onChange={(event) => saveStatus(event.target.value as CaseStatus)}
            options={CASE_STATUSES.map((status) => ({ value: status, label: statusLabels[status] }))}
          />
        }
      />

      <Panel title={`Alerts in this case (${item.alerts.length})`}>
        {item.alerts.length === 0 ? (
          <EmptyState title="This case has no alerts" action={<Link to="/alerts">Go to the alert queue</Link>}>
            Select alerts in the queue and choose Add to case.
          </EmptyState>
        ) : (
          <>
            {item.status === 'closed' && openAlerts > 0 && (
              <p>
                The case is closed but {plural(openAlerts, 'alert')} in it {openAlerts === 1 ? 'is' : 'are'} still open.
              </p>
            )}
            <p className={styles.hint}>Each alert keeps its own status. Changing the case status does not change it.</p>
            <AlertTable caption={`Alerts in ${item.id}`} alerts={item.alerts} statusHeading="Alert status" />
          </>
        )}
      </Panel>

      <div className={styles.columns}>
        <div className={styles.column}>
          <Panel title="Summary">
            <p className={styles.description}>{item.summary || 'No summary yet. Use the notes to record what you find.'}</p>
          </Panel>
          <NotesPanel notes={item.notes} analysts={analysts} onAdd={addNote.mutateAsync} />
        </div>
        <div className={styles.column}>
          <Panel title="Tasks">
            {item.tasks.length === 0 ? (
              <p>This case has no tasks.</p>
            ) : (
              <ul className={styles.tasks}>
                {item.tasks.map((task) => (
                  <li key={task.id}>
                    <Checkbox
                      label={task.text}
                      checked={task.done}
                      disabled={setTask.isPending}
                      onChange={(event) =>
                        setTask.mutate(
                          { taskId: task.id, done: event.target.checked },
                          { onError: (error) => showToast(`The task was not saved. ${error.message}`, 'danger') },
                        )
                      }
                    />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title="Details">
            <DetailList
              items={[
                {
                  label: 'Owner',
                  value: analysts.find((analyst) => analyst.id === item.ownerId)?.name ?? item.ownerId,
                },
                { label: 'Opened', value: formatDateTime(item.createdAt) },
                { label: 'Closed', value: item.closedAt ? formatDateTime(item.closedAt) : 'Not closed' },
                { label: 'Hosts', value: unique(item.alerts.map((alert) => alert.asset.host)) },
                { label: 'Users', value: unique(item.alerts.map((alert) => alert.asset.user)) },
              ]}
            />
          </Panel>
          <HistoryPanel activity={item.activity} analysts={analysts} />
        </div>
      </div>
    </>
  );
}
