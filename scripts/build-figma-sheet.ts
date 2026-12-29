/**
 * Writes design/component-sheet.svg from the design tokens. Drag the file into Figma to get
 * editable layers in the exact colours of the coded components.
 */
import { writeFileSync } from 'node:fs';
import { SEVERITIES } from '../shared/types';
import { contrastRatio } from '../src/design/contrast';
import { darkColors as color, fontSizes } from '../src/design/tokens';
import { severityLabels } from '../src/labels';

const WIDTH = 1200;
const parts: string[] = [];
const px = (rem: string) => parseFloat(rem) * 16;

function text(x: number, y: number, value: string, fill: string = color.text, size = 14, weight = 400) {
  parts.push(
    `<text x="${x}" y="${y}" fill="${fill}" font-family="IBM Plex Sans" font-size="${size}" font-weight="${weight}">${value}</text>`,
  );
}
function box(x: number, y: number, width: number, height: number, fill: string, stroke = 'none', radius = 4) {
  parts.push(
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" stroke="${stroke}"/>`,
  );
}
function group(name: string, draw: () => void) {
  parts.push(`<g id="${name}">`);
  draw();
  parts.push('</g>');
}

text(40, 60, 'SOC triage components', color.text, 28, 600);

text(40, 110, 'Colour tokens', color.text, 18, 600);
Object.entries(color).forEach(([name, value], index) => {
  const x = 40 + (index % 7) * 160;
  const y = 130 + Math.floor(index / 7) * 92;
  group(`color/${name}`, () => {
    box(x, y, 144, 44, value, color['border-control']);
    text(x, y + 62, name, color.text, 13);
    text(x, y + 78, value, color['text-muted'], 12);
  });
});

const typeTop = 130 + Math.ceil(Object.keys(color).length / 7) * 92 + 30;
text(40, typeTop, 'Type', color.text, 18, 600);
let typeY = typeTop + 14;
for (const [name, size] of Object.entries(fontSizes)) {
  typeY += px(size) * 1.6;
  group(`type/${name}`, () => text(40, typeY, `${name} ${px(size)} px`, color.text, px(size)));
}

const top = typeY + 60;
text(40, top, 'Severity badges', color.text, 18, 600);
SEVERITIES.forEach((severity, index) => {
  const x = 40 + index * 120;
  group(`severity/${severity}`, () => {
    box(x, top + 16, 96, 24, color[`${severity}-tint`]);
    for (let bar = 0; bar < 4; bar += 1) {
      const height = 3 + bar * 2.5;
      const isFilled = bar < SEVERITIES.length - 1 - index;
      parts.push(
        `<rect x="${x + 8.5 + bar * 4}" y="${top + 34 - height}" width="2" height="${height}" fill="${isFilled ? color[severity] : 'none'}" stroke="${color[severity]}"/>`,
      );
    }
    text(x + 31, top + 33, severityLabels[severity], color[severity], 13, 600);
    const ratio = contrastRatio(color[severity], color[`${severity}-tint`]).toFixed(1);
    text(x, top + 58, `Contrast ${ratio}`, color['text-muted'], 12);
  });
});

const buttonsTop = top + 100;
text(40, buttonsTop, 'Buttons', color.text, 18, 600);
const buttons = [
  { name: 'primary', label: 'Close alert', fill: color.accent, stroke: 'none', ink: color['on-accent'] },
  { name: 'secondary', label: 'Assign to me', fill: 'none', stroke: color['border-control'], ink: color.text },
  { name: 'quiet', label: 'Clear filters', fill: 'none', stroke: 'none', ink: color.accent },
  { name: 'danger', label: 'Reset data', fill: color.danger, stroke: 'none', ink: color['on-danger'] },
];
buttons.forEach((button, index) => {
  const x = 40 + index * 140;
  group(`button/${button.name}`, () => {
    box(x, buttonsTop + 16, 120, 32, button.fill, button.stroke);
    text(x + 16, buttonsTop + 37, button.label, button.ink, 14, 500);
  });
});

const fieldTop = buttonsTop + 90;
text(40, fieldTop, 'Field and status', color.text, 18, 600);
group('field/text', () => {
  text(40, fieldTop + 30, 'Search', color['text-secondary'], 13, 500);
  box(40, fieldTop + 38, 260, 32, color.canvas, color['border-control']);
  text(50, fieldTop + 59, 'Title, host, user, IP or ID', color['text-muted']);
});
(['New', 'In progress', 'Closed'] as const).forEach((label, index) => {
  const x = 340 + index * 130;
  const ink = [color['status-new'], color['status-progress'], color['status-closed']][index];
  group(`status/${label}`, () => {
    parts.push(
      `<circle cx="${x + 5}" cy="${fieldTop + 54}" r="4" fill="${index === 2 ? ink : 'none'}" stroke="${ink}" stroke-width="2"/>`,
    );
    if (index === 1) parts.push(`<path d="M${x + 5} ${fieldTop + 50}a4 4 0 0 0 0 8z" fill="${ink}"/>`);
    text(x + 18, fieldTop + 59, label, ink);
  });
});

const height = Math.ceil(fieldTop + 110);
writeFileSync(
  new URL('../design/component-sheet.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}">\n<rect width="${WIDTH}" height="${height}" fill="${color.canvas}"/>\n${parts.join('\n')}\n</svg>\n`,
);
console.log('Wrote design/component-sheet.svg');
