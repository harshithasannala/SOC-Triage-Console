import type { Meta, StoryObj } from '@storybook/react-vite';
import { Select, TextArea, TextField } from './Field';

const meta: Meta<typeof TextField> = {
  title: 'Components/Form fields',
  component: TextField,
  subcomponents: { TextArea, Select },
  args: { label: 'Case title' },
};
export default meta;

export const Text: StoryObj<typeof TextField> = {};
export const TextWithError: StoryObj<typeof TextField> = { args: { error: 'Enter a title for the case.' } };
export const LongText: StoryObj = {
  render: () => <TextArea label="Add a note" hint="Press Ctrl+Enter to save, or Esc to leave the box." />,
};
export const Choice: StoryObj = {
  render: () => (
    <Select
      label="Sort by"
      options={[
        { value: 'priority', label: 'Priority' },
        { value: 'newest', label: 'Newest first' },
      ]}
    />
  ),
};
