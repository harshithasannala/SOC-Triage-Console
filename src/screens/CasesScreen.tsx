import { Link } from 'react-router-dom';
import { useAnalysts, useCases } from '../api/queries';
import { formatDateTime } from '../app/time';
import { PageHeader } from '../components/PageHeader';
import { SeverityBadge } from '../components/SeverityBadge';
import { Skeleton } from '../components/Skeleton';
import { EmptyState, ErrorState } from '../components/StateMessage';
import { StatusBadge } from '../components/StatusBadge';
import { plural } from '../labels';
import { CellLabel } from './AlertTable';
import { useScreenTitle } from './useScreenTitle';
import tableStyles from './AlertTable.module.css';
import styles from './QueueScreen.module.css';

export function CasesScreen() {
  useScreenTitle('Cases');
  const cases = useCases();
  const { data: analysts = [] } = useAnalysts();

  return (
    <>
      <PageHeader
        title="Cases"
        context={cases.data && `${plural(cases.data.filter((item) => item.status !== 'closed').length, 'case')} not closed`}
      />
      {cases.isPending && <Skeleton label="Loading cases" lines={6} />}
      {cases.isError && (
        <ErrorState title="Cases could not be loaded" message={cases.error.message} onRetry={() => cases.refetch()} />
      )}
      {cases.data?.length === 0 && (
        <EmptyState title="There are no cases" action={<Link to="/alerts">Go to the alert queue</Link>}>
          Open one from the queue: select the related alerts and choose Add to case.
        </EmptyState>
      )}
      {cases.data && cases.data.length > 0 && (
        <div className={styles.queue}>
          <table role="table" className={`${tableStyles.table} ${tableStyles.cards}`}>
            <caption className="visually-hidden">Cases, newest first</caption>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">Severity</th>
                <th role="columnheader" scope="col">Case</th>
                <th role="columnheader" scope="col">Status</th>
                <th role="columnheader" scope="col">Alerts</th>
                <th role="columnheader" scope="col">Owner</th>
                <th role="columnheader" scope="col">Opened</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {cases.data.map((item) => (
                <tr role="row" key={item.id}>
                  <td role="cell" className={tableStyles.severity}>
                    <SeverityBadge severity={item.severity} />
                  </td>
                  <td role="cell" className={tableStyles.case}>
                    <Link to={`/cases/${item.id}`} className={tableStyles.link}>
                      {item.title}
                    </Link>
                    <span className={tableStyles.secondary}>{item.id}</span>
                  </td>
                  <td role="cell" className={tableStyles.status}>
                    <StatusBadge status={item.status} />
                  </td>
                  <td role="cell">
                    <CellLabel>Alerts</CellLabel>
                    {item.alertCount}
                  </td>
                  <td role="cell">
                    <CellLabel>Owner</CellLabel>
                    {analysts.find((analyst) => analyst.id === item.ownerId)?.name ?? item.ownerId}
                  </td>
                  <td role="cell">
                    <CellLabel>Opened</CellLabel>
                    {formatDateTime(item.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
