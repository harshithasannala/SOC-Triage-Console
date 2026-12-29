import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from './Kbd';

const meta: Meta<typeof Kbd> = { title: 'Components/Kbd', component: Kbd, args: { children: 'J' } };
export default meta;

export const Letter: StoryObj<typeof Kbd> = {};
export const NamedKey: StoryObj<typeof Kbd> = { args: { children: 'Enter' } };
