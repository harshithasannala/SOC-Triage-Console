import type { Meta, StoryObj } from '@storybook/react-vite';
import { fontSizes, spacing } from './tokens';

const meta: Meta = { title: 'Type and spacing' };
export default meta;

export const TypeSizes: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
      {Object.entries(fontSizes).map(([name, size]) => (
        <p key={name} style={{ fontSize: size }}>
          {name} ({size}): Mass file rename on WS-FIN-030
        </p>
      ))}
      <p style={{ fontFamily: 'var(--font-mono)' }}>mono: 10.20.12.147 0x1FFFFF</p>
    </div>
  ),
};

export const Spacing: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-3)' }}>
      {Object.entries(spacing).map(([name, size]) => (
        <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span style={{ width: '8rem' }}>
            space-{name} ({size})
          </span>
          <span style={{ width: size, height: '1rem', background: 'var(--color-accent)' }} />
        </div>
      ))}
    </div>
  ),
};
