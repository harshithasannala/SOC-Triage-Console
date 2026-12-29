import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { Panel } from './Panel';

const meta: Meta<typeof Panel> = {
  title: 'Components/Panel',
  component: Panel,
  args: { title: 'What happened', children: 'A process read the memory of lsass.exe on SRV-DC01.' },
};
export default meta;

export const Default: StoryObj<typeof Panel> = {};
export const WithAction: StoryObj<typeof Panel> = { args: { actions: <Button variant="quiet">Copy evidence</Button> } };
