import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatusBadge } from './StatusBadge';

const meta: Meta<typeof StatusBadge> = {
  title: 'Components/StatusBadge',
  component: StatusBadge,
  args: { status: 'new' },
};
export default meta;
type Story = StoryObj<typeof StatusBadge>;

export const New: Story = {};
export const InProgress: Story = { args: { status: 'in_progress' } };
export const Closed: Story = { args: { status: 'closed' } };
export const CaseOpen: Story = { args: { status: 'open' } };
export const CaseContained: Story = { args: { status: 'contained' } };
