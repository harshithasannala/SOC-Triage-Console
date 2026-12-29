import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { DISPOSITIONS, type AlertSummary, type Disposition } from '../../shared/types';
import { useChangeAlerts, useRestoreAlerts } from '../api/queries';
import { Button } from '../components/Button';
import { Dialog, DialogActions } from '../components/Dialog';
import { TextArea } from '../components/Field';
import { Kbd } from '../components/Kbd';
import { useToast } from '../components/Toast';
import { dispositionLabels, plural } from '../labels';
import styles from './CloseAlertsDialog.module.css';

const EXPLANATIONS: Record<Disposition, string> = {
  true_positive: 'The activity was malicious or broke policy.',
  false_positive: 'The rule was wrong. It counts towards rule tuning.',
  benign: 'The rule was right, but the activity was expected.',
};

interface CloseAlertsDialogProps {
  alerts: AlertSummary[];
  onClose: () => void;
  onDone: () => void;
}

export function CloseAlertsDialog({ alerts, onClose, onDone }: CloseAlertsDialogProps) {
  const [disposition, setDisposition] = useState<Disposition | null>(null);
  const [note, setNote] = useState('');
  const [showsError, setShowsError] = useState(false);
  const changeAlerts = useChangeAlerts();
  const restoreAlerts = useRestoreAlerts();
  /** Set at once, unlike isPending, so the second click of a double click does not save again. */
  const isSent = useRef(false);
  const showToast = useToast();
  const alertIds = alerts.map((alert) => alert.id);
  const subject = alertIds.length === 1 ? alertIds[0] : plural(alertIds.length, 'alert');

  // A promise, because this window is gone by the time the analyst chooses Undo.
  const undo = () =>
    restoreAlerts.mutateAsync(alerts).then(
      () => showToast(`${subject} ${alerts.length === 1 ? 'is back as it was' : 'are back as they were'}.`),
      (error: Error) => showToast(`Closing ${subject} could not be undone. ${error.message}`, 'danger'),
    );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!disposition) {
      setShowsError(true);
      return;
    }
    if (isSent.current) return;
    isSent.current = true;
    changeAlerts.mutate(
      { ids: alertIds, change: { status: 'closed', disposition, note: note.trim() || undefined } },
      {
        onSuccess: () => {
          showToast(`Closed ${subject} as ${dispositionLabels[disposition].toLowerCase()}.`, 'success', undo);
          onDone();
        },
        onError: () => {
          isSent.current = false;
        },
      },
    );
  };

  const onKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    const isInNote = event.target instanceof HTMLTextAreaElement;
    if (isInNote && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.currentTarget.requestSubmit();
    } else if (!isInNote) {
      const choice = DISPOSITIONS[Number(event.key) - 1];
      if (!choice) return;
      setDisposition(choice);
      event.currentTarget.querySelector<HTMLInputElement>(`input[value="${choice}"]`)?.focus();
    }
  };

  return (
    <Dialog title={`Close ${subject}`} onClose={onClose}>
      <form onSubmit={submit} onKeyDown={onKeyDown} className={styles.form}>
        <fieldset className={styles.outcomes} aria-describedby={showsError ? 'outcome-error' : undefined}>
          <legend className={styles.legend}>Outcome</legend>
          {DISPOSITIONS.map((option, index) => (
            <label key={option} className={styles.outcome}>
              <input
                type="radio"
                name="disposition"
                value={option}
                checked={disposition === option}
                onChange={() => {
                  setDisposition(option);
                  setShowsError(false);
                }}
              />
              <span>
                <span className={styles.name}>{dispositionLabels[option]}</span>
                <span className={styles.explanation}>{EXPLANATIONS[option]}</span>
              </span>
              <span aria-hidden="true" className="keyboard-hint">
                <Kbd>{String(index + 1)}</Kbd>
              </span>
            </label>
          ))}
          {showsError && !disposition && (
            <p id="outcome-error" className={styles.error} role="alert">
              Choose an outcome to close {subject}.
            </p>
          )}
        </fieldset>
        <TextArea
          label="Reason (optional)"
          hint={
            <>
              Saved as a note. <span className="keyboard-hint">Press Ctrl+Enter to close from here.</span>
            </>
          }
          maxLength={2000}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
        {changeAlerts.isError && (
          <p className={styles.error} role="alert">
            {subject} could not be closed. {changeAlerts.error.message}
          </p>
        )}
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={changeAlerts.isPending}>
            {changeAlerts.isPending ? 'Closing…' : `Close ${subject}`}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
