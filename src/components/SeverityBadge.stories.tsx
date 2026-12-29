import type { Meta, StoryObj } from '@storybook/react-vite';
import { SEVERITIES } from '../../shared/types';
import { SeverityBadge } from './SeverityBadge';

const meta: Meta<typeof SeverityBadge> = {
  title: 'Components/SeverityBadge',
  component: SeverityBadge,
  args: { severity: 'critical' },
};
export default meta;

export const Critical: StoryObj<typeof SeverityBadge> = {};
export const AllLevels: StoryObj<typeof SeverityBadge> = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
      {SEVERITIES.map((severity) => (
        <SeverityBadge key={severity} severity={severity} />
      ))}
    </div>
  ),
};
