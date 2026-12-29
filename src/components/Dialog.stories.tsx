import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from './Button';
import { Dialog, DialogActions } from './Dialog';

const meta: Meta<typeof Dialog> = { title: 'Components/Dialog', component: Dialog };
export default meta;

function ResetExample() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Reset sample data</Button>
      {isOpen && (
        <Dialog title="Reset sample data?" onClose={() => setIsOpen(false)}>
          <p>This deletes every change made so far. It cannot be undone.</p>
          <DialogActions>
            <Button onClick={() => setIsOpen(false)}>Keep my changes</Button>
            <Button variant="danger" onClick={() => setIsOpen(false)}>
              Reset data
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}

function InformationExample() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Show help</Button>
      {isOpen && (
        <Dialog title="Help" icon="?" onClose={() => setIsOpen(false)}>
          <p>The icon adds a title bar with a close button.</p>
        </Dialog>
      )}
    </>
  );
}

export const Confirmation: StoryObj = { render: () => <ResetExample /> };
export const WithTitleBar: StoryObj = { render: () => <InformationExample /> };
