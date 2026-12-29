import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { ToastProvider, useToast } from './Toast';

const meta: Meta<typeof ToastProvider> = { title: 'Components/Toast', component: ToastProvider };
export default meta;

function Triggers() {
  const showToast = useToast();
  return (
    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
      <Button onClick={() => showToast('Assigned ALT-10056 to you.')}>Show a success message</Button>
      <Button onClick={() => showToast('ALT-10056 was not changed. The alert service cannot be reached.', 'danger')}>
        Show an error message
      </Button>
      <Button onClick={() => showToast('Closed ALT-10056 as benign activity.', 'success', () => showToast('ALT-10056 is back as it was.'))}>
        Show a message with Undo
      </Button>
    </div>
  );
}

export const Messages: StoryObj = {
  render: () => (
    <ToastProvider>
      <Triggers />
    </ToastProvider>
  ),
};
