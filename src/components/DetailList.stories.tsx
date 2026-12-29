import type { Meta, StoryObj } from '@storybook/react-vite';
import { DetailList } from './DetailList';

const meta: Meta<typeof DetailList> = {
  title: 'Components/DetailList',
  component: DetailList,
  args: {
    items: [
      { label: 'Host', value: 'SRV-DC01' },
      { label: 'IP address', value: '10.10.1.10' },
    ],
  },
};
export default meta;

export const Default: StoryObj<typeof DetailList> = {};
export const Monospace: StoryObj<typeof DetailList> = { args: { monospace: true } };
