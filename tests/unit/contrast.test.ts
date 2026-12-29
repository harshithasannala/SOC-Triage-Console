import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../../src/design/contrast';
import { contrastRules, darkColors } from '../../src/design/tokens';

describe('contrast formula', () => {
  it('matches the values published by WCAG', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });
});

describe('dark theme contrast (WCAG 2.2 AA)', () => {
  const pairs = contrastRules.flatMap((rule) =>
    rule.backgrounds.map((background) => ({ foreground: rule.foreground, background, minimum: rule.minimum })),
  );

  it.each(pairs)('$foreground on $background is at least $minimum', ({ foreground, background, minimum }) => {
    expect(contrastRatio(darkColors[foreground], darkColors[background])).toBeGreaterThanOrEqual(minimum);
  });

  it('checks every colour that is used as text or as a sign', () => {
    const backgrounds = /^(canvas|surface|raised|hover|border-subtle)$|-tint$|-hover$/;
    const checked = new Set<string>(contrastRules.map((rule) => rule.foreground));
    const missing = Object.keys(darkColors).filter((name) => !backgrounds.test(name) && !checked.has(name));
    expect(missing).toEqual([]);
  });

  it('uses the same values in the generated CSS', () => {
    const css = readFileSync('src/design/tokens.css', 'utf8');
    for (const [name, value] of Object.entries(darkColors)) expect(css).toContain(`--color-${name}: ${value};`);
  });
});
