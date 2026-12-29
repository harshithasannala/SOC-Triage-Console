import type { Meta, StoryObj } from '@storybook/react-vite';
import { StatTile } from './StatTile';

const meta: Meta<typeof StatTile> = {
  title: 'Components/StatTile',
  component: StatTile,
  args: { label: 'Closed this shift', value: 37 },
};
export default meta;

export const Default: StoryObj<typeof StatTile> = {};
export const NeedsAction: StoryObj<typeof StatTile> = {
  args: { label: 'Overdue', value: 12, needsAction: true, detail: 'Not taken within the response target' },
};
