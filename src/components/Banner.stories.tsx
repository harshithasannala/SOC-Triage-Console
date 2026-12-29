import type { Meta, StoryObj } from '@storybook/react-vite';
import { Banner } from './Banner';
import { Button } from './Button';

const meta: Meta<typeof Banner> = {
  title: 'Components/Banner',
  component: Banner,
  args: { tone: 'warning', children: 'Test scenario is on: Slow (loading states).' },
};
export default meta;
type Story = StoryObj<typeof Banner>;

export const Warning: Story = { args: { action: <Button>Return to normal</Button> } };
export const Success: Story = { args: { tone: 'success', children: 'Imported 2 alerts.' } };
export const Danger: Story = {
  args: { tone: 'danger', children: 'Connection lost. The numbers on this page may be out of date.' },
};
