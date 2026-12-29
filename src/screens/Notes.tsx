import { useState, type FormEvent, type Ref } from 'react';
import type { Activity, Analyst, Note } from '../../shared/types';
import { formatDateTime } from '../app/time';
import { Button } from '../components/Button';
import { TextArea } from '../components/Field';
import { Panel } from '../components/Panel';
import { useToast } from '../components/Toast';
import styles from './Notes.module.css';

const nameOf = (analysts: Analyst[], id: string) => analysts.find((analyst) => analyst.id === id)?.name ?? id;

interface NotesPanelProps {
  notes: Note[];
  analysts: Analyst[];
  onAdd: (text: string) => Promise<unknown>;
  inputRef?: Ref<HTMLTextAreaElement>;
}

export function NotesPanel({ notes, analysts, onAdd, inputRef }: NotesPanelProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const showToast = useToast();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) {
      setError('Write a note before saving.');
      return;
    }
    setIsSaving(true);
    try {
      await onAdd(text);
      setText('');
      showToast('Note saved.');
    } catch (reason) {
      setError(`The note was not saved. ${reason instanceof Error ? reason.message : ''}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Panel title="Notes">
      {notes.length === 0 ? (
        <p className={styles.none}>No notes yet.</p>
      ) : (
        <ul className={styles.notes}>
          {notes.map((note) => (
            <li key={note.id}>
              <p className={styles.meta}>
                {nameOf(analysts, note.authorId)}, <time dateTime={note.at}>{formatDateTime(note.at)}</time>
              </p>
              <p className={styles.text}>{note.text}</p>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} className={styles.form}>
        <TextArea
          ref={inputRef}
          label="Add a note"
          maxLength={2000}
          value={text}
          error={error}
          onChange={(event) => {
            setText(event.target.value);
            setError('');
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) event.currentTarget.form?.requestSubmit();
            if (event.key === 'Escape') event.currentTarget.blur();
          }}
          hint={<span className="keyboard-hint">Press Ctrl+Enter to save, or Esc to leave the box.</span>}
        />
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Save note'}
        </Button>
      </form>
    </Panel>
  );
}

export function HistoryPanel({ activity, analysts }: { activity: Activity[]; analysts: Analyst[] }) {
  return (
    <Panel title="History">
      {activity.length === 0 ? (
        <p className={styles.none}>No one has worked on this yet.</p>
      ) : (
        <ol className={styles.notes}>
          {activity.map((entry) => (
            <li key={entry.id}>
              <p>{entry.action}</p>
              <p className={styles.meta}>
                {nameOf(analysts, entry.actorId)}, <time dateTime={entry.at}>{formatDateTime(entry.at)}</time>
              </p>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
