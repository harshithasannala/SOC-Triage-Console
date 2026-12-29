import { Button } from './Button';

/** The way back to the page before this one. It is always at the top left. The screen adds the B key. */
export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="quiet" shortcut="b" onClick={onClick}>
      <svg width="1rem" height="1rem" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75">
        <path d="M14 8H2.5M7.5 3l-5 5 5 5" />
      </svg>
      Back
    </Button>
  );
}
