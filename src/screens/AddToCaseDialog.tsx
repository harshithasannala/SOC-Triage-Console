import { useRef, useState, type FormEvent } from 'react';
import { useCases, useChangeAlerts, useCreateCase } from '../api/queries';
import { Button } from '../components/Button';
import { Dialog, DialogActions } from '../components/Dialog';
import { Select, TextField } from '../components/Field';
import { ErrorState } from '../components/StateMessage';
import { Skeleton } from '../components/Skeleton';
import { useToast } from '../components/Toast';
import { plural } from '../labels';
import styles from './CloseAlertsDialog.module.css';

const NEW_CASE = 'new';

interface AddToCaseDialogProps {
  alertIds: string[];
  /** Fills in the title of a new case. The analyst can change it. */
  suggestedTitle: string;
  onClose: () => void;
  onDone: () => void;
}

export function AddToCaseDialog({ alertIds, suggestedTitle, onClose, onDone }: AddToCaseDialogProps) {
  const [target, setTarget] = useState(NEW_CASE);
  const [title, setTitle] = useState(suggestedTitle);
  const [titleError, setTitleError] = useState('');
  const cases = useCases();
  const changeAlerts = useChangeAlerts();
  const createCase = useCreateCase();
  /** Set at once, unlike isPending, so the second click of a double click does not save again. */
  const isSent = useRef(false);
  const showToast = useToast();
  const subject = alertIds.length === 1 ? alertIds[0] : plural(alertIds.length, 'alert');
  const isSaving = changeAlerts.isPending || createCase.isPending;
  const error = changeAlerts.error ?? createCase.error;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const finish = (caseId: string) => {
      showToast(`Added ${subject} to ${caseId}.`);
      onDone();
    };
    const onError = () => {
      isSent.current = false;
    };
    if (target === NEW_CASE && !title.trim()) {
      setTitleError('Enter a title for the case.');
      return;
    }
    if (isSent.current) return;
    isSent.current = true;
    if (target === NEW_CASE) {
      createCase.mutate({ title, alertIds }, { onSuccess: (created) => finish(created.id), onError });
    } else {
      changeAlerts.mutate({ ids: alertIds, change: { caseId: target } }, { onSuccess: () => finish(target), onError });
    }
  };

  return (
    <Dialog title={`Add ${subject} to a case`} onClose={onClose}>
      {cases.isPending && <Skeleton label="Loading cases" />}
      {cases.isError && (
        <ErrorState title="Cases could not be loaded" message={cases.error.message} onRetry={() => cases.refetch()} />
      )}
      <form onSubmit={submit} className={styles.form}>
        {cases.data && (
          <>
            <Select
              label="Case"
              value={target}
              onChange={(event) => setTarget(event.target.value)}
              options={[
                { value: NEW_CASE, label: 'Open a new case' },
                ...cases.data
                  .filter((item) => item.status !== 'closed')
                  .map((item) => ({ value: item.id, label: `${item.id}: ${item.title}` })),
              ]}
            />
            {target === NEW_CASE && (
              <TextField
                label="Case title"
                maxLength={120}
                value={title}
                error={titleError}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setTitleError('');
                }}
              />
            )}
          </>
        )}
        {error && (
          <p className={styles.error} role="alert">
            {subject} could not be added. {error.message}
          </p>
        )}
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={!cases.data || isSaving}>
            {isSaving ? 'Saving…' : target === NEW_CASE ? 'Open case' : 'Add to case'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
