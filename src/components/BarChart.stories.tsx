import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart } from './BarChart';

const meta: Meta<typeof BarChart> = {
  title: 'Components/BarChart',
  component: BarChart,
  args: {
    caption: 'Alerts received in each of the last 6 hours',
    headings: ['Hour starting', 'Alerts'],
    bars: [7, 9, 0, 12, 4, 10].map((value, index) => ({ label: `${String(index + 9).padStart(2, '0')}:00`, value })),
  },
};
export default meta;

export const PerHour: StoryObj<typeof BarChart> = {};
