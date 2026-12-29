import type { Meta, StoryObj } from '@storybook/react-vite';
import { DetailList } from './DetailList';
import { Timeline } from './Timeline';

const meta: Meta<typeof Timeline> = {
  title: 'Components/Timeline',
  component: Timeline,
  args: {
    label: 'Evidence in time order',
    items: [
      {
        id: '1',
        at: '2026-12-22T05:42:41Z',
        time: '05:42:41',
        tag: 'Process',
        title: 'rundll32.exe opened lsass.exe',
        children: <DetailList monospace items={[{ label: 'Access mask', value: '0x1FFFFF' }]} />,
      },
      { id: '2', at: '2026-12-22T05:43:11Z', time: '05:43:11', title: 'Alert raised', highlight: true },
    ],
  },
};
export default meta;

export const Evidence: StoryObj<typeof Timeline> = {};
