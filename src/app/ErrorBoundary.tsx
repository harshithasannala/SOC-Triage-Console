import { Component, type ReactNode } from 'react';
import { ErrorState } from '../components/StateMessage';

/** Catches bugs while drawing a screen, so the analyst sees a message and not a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error('A screen failed to draw.', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <ErrorState
        title="This screen stopped working"
        message="Your saved work is safe. Reload the page to continue."
        onRetry={() => window.location.reload()}
      />
    );
  }
}
