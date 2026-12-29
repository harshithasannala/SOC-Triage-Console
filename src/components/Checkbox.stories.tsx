import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { label: 'Contain the affected accounts and hosts' },
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const PartlySelected: Story = { args: { label: 'Select all alerts on this page', indeterminate: true } };
export const HiddenLabel: Story = { args: { label: 'Select ALT-10056', hideLabel: true } };
