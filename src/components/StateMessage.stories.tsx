import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { EmptyState, ErrorState } from './StateMessage';

const meta: Meta<typeof EmptyState> = {
  title: 'Components/State messages',
  component: EmptyState,
  subcomponents: { ErrorState },
};
export default meta;

export const Empty: StoryObj = {
  render: () => (
    <EmptyState title="There are no cases" action={<Button>Go to the alert queue</Button>}>
      Open one from the queue: select the related alerts and choose Add to case.
    </EmptyState>
  ),
};
export const OnlyTitle: StoryObj = { render: () => <EmptyState title="No alerts match these filters" /> };
export const Failed: StoryObj = {
  render: () => (
    <ErrorState
      title="The alert queue could not be loaded"
      message="The alert service took too long to answer."
      onRetry={() => undefined}
    />
  ),
};
