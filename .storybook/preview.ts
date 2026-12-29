import type { Preview } from '@storybook/react-vite';
import { themes } from 'storybook/theming';
import '../src/design/global.css';

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: { theme: { ...themes.dark, appBg: '#0f1418', appContentBg: '#0f1418', appPreviewBg: '#161d23' } },
    backgrounds: { disable: true },
    options: { storySort: { order: ['Introduction', 'Colour', 'Type and spacing', 'Components'] } },
    a11y: { test: 'error' },
  },
};

export default preview;
