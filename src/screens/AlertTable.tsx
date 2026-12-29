import { Link } from 'react-router-dom';
import type { AlertSummary } from '../../shared/types';
import { useAnalysts } from '../api/queries';
import { formatDateTime, formatDuration, useNow } from '../app/time';
import { Checkbox } from '../components/Checkbox';
import { SeverityBadge } from '../components/SeverityBadge';
import { StatusBadge } from '../components/StatusBadge';
import { sourceLabels } from '../labels';
import { DueTime } from './DueTime';
import styles from './AlertTable.module.css';

interface RowSelection {
  selectedIds: ReadonlySet<string>;
  /** The highlighted row. Only its controls are in the tab order. */
  activeId: string | null;
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onActivate: (id: string) => void;
}

interface AlertTableProps {
  caption: string;
  alerts: AlertSummary[];
  /** "Alert status" on screens that also show another status, such as a case. */
  statusHeading?: string;
  /** Adds checkboxes and a highlighted row. Used by the queue. */
  selection?: RowSelection;
}

/** Names the value on small screens, where the column headings are hidden. Screen readers get the heading. */
export function CellLabel({ children }: { children: string }) {
  return (
    <span className={styles.cellLabel} aria-hidden="true">
      {children}
    </span>
  );
}

export function AlertTable({ caption, alerts, statusHeading = 'Status', selection }: AlertTableProps) {
  const now = useNow();
  const { data: analysts = [] } = useAnalysts();
  const analystNames = new Map(analysts.map((analyst) => [analyst.id, analyst.name]));
  const alertIds = alerts.map((alert) => alert.id);
  const selectedCount = selection ? alertIds.filter((id) => selection.selectedIds.has(id)).length : 0;

  return (
    <table role="table" className={[styles.table, styles.cards, !selection && styles.inPanel].filter(Boolean).join(' ')}>
      <caption className="visually-hidden">{caption}</caption>
      <thead role="rowgroup">
        <tr role="row">
          {selection && (
            <th role="columnheader" scope="col" className={styles.check}>
              <Checkbox
                label="Select all alerts on this page"
                hideLabel
                checked={selectedCount === alerts.length}
                indeterminate={selectedCount > 0 && selectedCount < alerts.length}
                onChange={selection.onToggleAll}
              />
            </th>
          )}
          <th role="columnheader" scope="col">Severity</th>
          <th role="columnheader" scope="col">Alert</th>
          <th role="columnheader" scope="col">Host and user</th>
          <th role="columnheader" scope="col" className={styles.source}>Source</th>
          <th role="columnheader" scope="col">{statusHeading}</th>
          <th role="columnheader" scope="col">Assignee</th>
          <th role="columnheader" scope="col">Response</th>
          <th role="columnheader" scope="col">Age</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {alerts.map((alert) => {
          const isActive = selection?.activeId === alert.id;
          const isSelected = selection?.selectedIds.has(alert.id) ?? false;
          const tabIndex = !selection || isActive ? 0 : -1;
          return (
            <tr
              role="row"
              key={alert.id}
              className={[isActive && styles.active, isSelected && styles.selected].filter(Boolean).join(' ')}
              onFocus={() => selection?.onActivate(alert.id)}
            >
              {selection && (
                <td role="cell" className={styles.check}>
                  <Checkbox
                    label={`Select ${alert.id}`}
                    hideLabel
                    tabIndex={tabIndex}
                    checked={isSelected}
                    onChange={() => selection.onToggle(alert.id)}
                  />
                </td>
              )}
              <td role="cell" className={styles.severity}>
                <SeverityBadge severity={alert.severity} />
              </td>
              <td role="cell" className={styles.alert}>
                <Link
                  to={`/alerts/${alert.id}`}
                  state={{ alertIds }}
                  tabIndex={tabIndex}
                  data-alert-link={alert.id}
                  className={styles.link}
                >
                  {alert.title}
                </Link>
                <span className={styles.secondary}>
                  {alert.id}
                  {alert.caseId && `, in ${alert.caseId}`}
                </span>
              </td>
              <td role="cell" className={styles.host}>
                <CellLabel>Host and user</CellLabel>
                {alert.asset.host}
                <span className={styles.secondary}>{alert.asset.user}</span>
              </td>
              <td role="cell" className={styles.source}>
                <CellLabel>Source</CellLabel>
                {sourceLabels[alert.source]}
              </td>
              <td role="cell" className={styles.status}>
                <StatusBadge status={alert.status} />
              </td>
              <td role="cell">
                <CellLabel>Assignee</CellLabel>
                {alert.assigneeId ? (
                  (analystNames.get(alert.assigneeId) ?? alert.assigneeId)
                ) : (
                  <span className={styles.muted}>Unassigned</span>
                )}
              </td>
              <td role="cell" className={styles.nowrap}>
                <CellLabel>Response</CellLabel>
                <DueTime alert={alert} now={now} />
              </td>
              <td role="cell" className={styles.nowrap}>
                <CellLabel>Age</CellLabel>
                <time dateTime={alert.createdAt} title={formatDateTime(alert.createdAt)}>
                  {formatDuration(now - Date.parse(alert.createdAt))}
                </time>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
