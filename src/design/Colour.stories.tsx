import type { Meta, StoryObj } from '@storybook/react-vite';
import { contrastRatio } from './contrast';
import { contrastRules, darkColors } from './tokens';

function Pairs() {
  return (
    <table>
      <caption className="visually-hidden">Colour pairs and their contrast</caption>
      <thead>
        <tr>
          {['Sample', 'Foreground', 'Background', 'Contrast', 'Minimum'].map((heading) => (
            <th key={heading} scope="col" style={{ padding: 'var(--space-2)', textAlign: 'left' }}>
              {heading}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {contrastRules.flatMap((rule) =>
          rule.backgrounds.map((background) => (
            <tr key={`${rule.foreground}-${background}`}>
              <td
                style={{
                  padding: 'var(--space-2)',
                  background: darkColors[background],
                  color: darkColors[rule.foreground],
                }}
              >
                {/* Borders and focus rings are shapes, so they are shown as one. */}
                {rule.minimum < 4.5 ? (
                  <span style={{ display: 'block', height: '1.25rem', border: '2px solid currentcolor' }} />
                ) : (
                  'Alert text'
                )}
              </td>
              <td style={{ padding: 'var(--space-2)' }}>{rule.foreground}</td>
              <td style={{ padding: 'var(--space-2)' }}>{background}</td>
              <td style={{ padding: 'var(--space-2)' }}>
                {contrastRatio(darkColors[rule.foreground], darkColors[background]).toFixed(1)}
              </td>
              <td style={{ padding: 'var(--space-2)' }}>{rule.minimum}</td>
            </tr>
          )),
        )}
      </tbody>
    </table>
  );
}

const meta: Meta = {
  title: 'Colour',
  parameters: {
    docs: {
      description: {
        component:
          'Every colour pair the console uses, with its measured contrast. The automated check covers the same list.',
      },
    },
  },
};
export default meta;

export const ContrastPairs: StoryObj = { render: () => <Pairs /> };
