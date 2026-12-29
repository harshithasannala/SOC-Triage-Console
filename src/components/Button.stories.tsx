import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Assign to me' },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Secondary: Story = {};
export const Primary: Story = { args: { variant: 'primary', children: 'Close alert' } };
export const Quiet: Story = { args: { variant: 'quiet', children: 'Clear filters' } };
export const Danger: Story = { args: { variant: 'danger', children: 'Reset data' } };
export const WithShortcut: Story = { args: { shortcut: 'a' } };
export const Disabled: Story = { args: { disabled: true } };
