import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from './Skeleton';

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Skeleton',
  component: Skeleton,
  args: { label: 'Loading alerts', lines: 5 },
};
export default meta;

export const Loading: StoryObj<typeof Skeleton> = {};
