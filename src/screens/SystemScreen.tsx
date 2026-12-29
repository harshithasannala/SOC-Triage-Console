import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import { SCENARIOS, type Scenario } from '../../shared/types';
import { RequestError } from '../api/client';
import { useHealth, useImportAlerts, useResetData, useSetScenario } from '../api/queries';
import { formatDateTime, formatDuration, useNow } from '../app/time';
import { Banner } from '../components/Banner';
import { Button } from '../components/Button';
import { DetailList } from '../components/DetailList';
import { Dialog, DialogActions } from '../components/Dialog';
import { Select } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { Panel } from '../components/Panel';
import { Skeleton } from '../components/Skeleton';
import { ErrorState } from '../components/StateMessage';
import { useToast } from '../components/Toast';
import { plural, scenarioLabels } from '../labels';
import { useScreenTitle } from './useScreenTitle';
import styles from './SystemScreen.module.css';

export function SystemScreen() {
  useScreenTitle('System');
  return (
    <>
      <PageHeader title="System" />
      <div className={styles.columns}>
        <HealthPanel />
        <ImportPanel />
        <ScenarioPanel />
        <ResetPanel />
      </div>
    </>
  );
}

function HealthPanel() {
  const health = useHealth();
  const now = useNow();
  return (
    <Panel title="Alert service">
      {health.isPending && <Skeleton label="Checking the alert service" />}
      {health.isError && (
        <ErrorState
          title="The alert service is not answering"
          message={health.error.message}
          onRetry={() => health.refetch()}
        />
      )}
      {health.isSuccess && (
        <DetailList
          items={[
            { label: 'State', value: 'Running' },
            { label: 'Version', value: health.data.version },
            {
              label: 'Runs in',
              value: health.data.mode === 'server' ? 'Local server' : 'This browser (static build)',
            },
            {
              label: 'Started',
              value: `${formatDateTime(health.data.startedAt)} (${formatDuration(now - Date.parse(health.data.startedAt))} ago)`,
            },
            { label: 'Alerts stored', value: health.data.alerts },
            { label: 'Cases stored', value: health.data.cases },
          ]}
        />
      )}
    </Panel>
  );
}

function ImportPanel() {
  const importAlerts = useImportAlerts();
  const fileInput = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState('');

  const [isDraggedOver, setIsDraggedOver] = useState(false);

  const importFile = async (file: File | undefined) => {
    if (!file || importAlerts.isPending) return;
    setFileError('');
    importAlerts.reset();
    try {
      importAlerts.mutate(JSON.parse(await file.text()));
    } catch {
      setFileError(`${file.name} is not a valid JSON file.`);
    }
  };

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    void importFile(event.target.files?.[0]);
    // Lets the same file be chosen again after it has been corrected.
    event.target.value = '';
  };

  const dropFile = (event: DragEvent) => {
    // Without this the browser would leave the console and open the file.
    event.preventDefault();
    setIsDraggedOver(false);
    void importFile(event.dataTransfer.files[0]);
  };

  const details = importAlerts.error instanceof RequestError ? importAlerts.error.details : [];

  return (
    <Panel title="Import alerts">
      <div className={styles.stack}>
        <p>
          Add alerts from a JSON file. Each alert needs a title, severity, source, host and createdAt time. The file{' '}
          <code>examples/new-alerts.json</code> shows the format.
        </p>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          aria-label="Alert file"
          className="visually-hidden"
          tabIndex={-1}
          onChange={chooseFile}
        />
        <button
          type="button"
          className={`${styles.dropArea} ${isDraggedOver ? styles.draggedOver : ''}`}
          onClick={() => !importAlerts.isPending && fileInput.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDraggedOver(true);
          }}
          onDragLeave={() => setIsDraggedOver(false)}
          onDrop={dropFile}
        >
          <svg width="1.75rem" height="2rem" viewBox="0 0 28 32" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M17 1H4a3 3 0 0 0-3 3v24a3 3 0 0 0 3 3h20a3 3 0 0 0 3-3V11zM17 1v10h10M14 25v-9M10 20l4-4l4 4" />
          </svg>
          {importAlerts.isPending ? (
            <span>Importing…</span>
          ) : (
            <>
              <span className={styles.dropHint}>
                Drop a JSON file here, or <span className={styles.browse}>click to choose one</span>
              </span>
              <span className={`${styles.phoneHint} ${styles.browse}`}>Choose a JSON file</span>
            </>
          )}
        </button>
        {fileError && <Banner tone="danger">{fileError}</Banner>}
        {importAlerts.isError && (
          <Banner tone="danger">
            <p>{importAlerts.error.message}</p>
            <ul className={styles.problems}>
              {details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          </Banner>
        )}
        {importAlerts.isSuccess && (
          <Banner tone="success">
            Imported {plural(importAlerts.data.imported, 'alert')}.{' '}
            <Link to={`/alerts?q=${encodeURIComponent(importAlerts.data.ids[0])}`}>Open the first one in the queue</Link>
          </Banner>
        )}
      </div>
    </Panel>
  );
}

function ScenarioPanel() {
  const health = useHealth();
  const setScenario = useSetScenario();
  const showToast = useToast();
  return (
    <Panel title="Test scenarios">
      <div className={styles.stack}>
        <p>Make the alert service behave differently to see the loading, empty and error states of every screen.</p>
        <Select
          label="Scenario"
          value={health.data?.scenario ?? 'normal'}
          disabled={!health.data || setScenario.isPending}
          onChange={(event) =>
            setScenario.mutate(event.target.value as Scenario, {
              onError: (error) => showToast(`The scenario was not changed. ${error.message}`, 'danger'),
            })
          }
          options={SCENARIOS.map((scenario) => ({ value: scenario, label: scenarioLabels[scenario] }))}
        />
      </div>
    </Panel>
  );
}

function ResetPanel() {
  const resetData = useResetData();
  const showToast = useToast();
  const [asksToConfirm, setAsksToConfirm] = useState(false);

  const reset = () =>
    resetData.mutate(undefined, {
      onSuccess: () => {
        setAsksToConfirm(false);
        showToast('The sample data is back to its starting point.');
      },
    });

  return (
    <Panel title="Sample data">
      <div className={`${styles.stack} ${styles.actionAtBottom}`}>
        <p>Go back to the original 500 alerts. The newest alert will be two minutes old.</p>
        <Button onClick={() => setAsksToConfirm(true)}>Reset sample data</Button>
      </div>
      {asksToConfirm && (
        <Dialog title="Reset sample data?" onClose={() => setAsksToConfirm(false)}>
          <p>This deletes imported alerts, notes, new cases and every change made so far. It cannot be undone.</p>
          {resetData.isError && <Banner tone="danger">The data was not reset. {resetData.error.message}</Banner>}
          <DialogActions>
            <Button onClick={() => setAsksToConfirm(false)}>Keep my changes</Button>
            <Button variant="danger" disabled={resetData.isPending} onClick={reset}>
              Reset data
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Panel>
  );
}
