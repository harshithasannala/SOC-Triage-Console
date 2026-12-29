/**
 * The single source for every design value.
 * "npm run tokens" writes src/design/tokens.css for the app and design/tokens.json for Figma.
 * Components use the CSS variables and never a raw colour. Names describe the job of a value,
 * not its appearance, so a light theme can be added as a second set with the same names.
 */
export const darkColors = {
  canvas: '#0f1418',
  surface: '#161d23',
  raised: '#1f2830',
  hover: '#26323b',

  'border-subtle': '#2c3842',
  'border-control': '#70818f',

  text: '#e3e9ed',
  'text-secondary': '#b3bfc8',
  'text-muted': '#94a3af',

  accent: '#62cbb8',
  'accent-hover': '#82d9c9',
  'accent-tint': '#17352f',
  'on-accent': '#0b1f1b',
  focus: '#f2f6f8',

  success: '#86d39c',
  'success-tint': '#18301f',
  danger: '#ff9990',
  'danger-hover': '#ffb3ac',
  'danger-tint': '#3b1f1f',
  'on-danger': '#2a0d0b',
  warning: '#edc95f',
  'warning-tint': '#332c17',

  critical: '#ff9990',
  'critical-tint': '#43201f',
  high: '#ffb076',
  'high-tint': '#3a2819',
  medium: '#edd06f',
  'medium-tint': '#322d18',
  low: '#90c0f3',
  'low-tint': '#1b2d40',
  info: '#b3bfc8',
  'info-tint': '#28323a',

  'status-new': '#53ecae',
  'status-progress': '#f2a864',
  'status-closed': '#85c5f6',

  'response-overdue': '#ff7886',
  'response-soon': '#f2a864',
  'response-taken': '#6ddaeb',
  'response-done': '#a88af2',
} as const;

export type ColorName = keyof typeof darkColors;

export const fonts = {
  body: "'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif",
  mono: "'IBM Plex Mono', Consolas, monospace",
} as const;

/** Sizes in rem, so they follow the browser's text size setting. */
export const fontSizes = {
  small: '0.8125rem',
  body: '0.875rem',
  large: '1rem',
  title: '1.375rem',
  figure: '1.875rem',
} as const;

export const spacing = {
  '1': '0.25rem',
  '2': '0.5rem',
  '3': '0.75rem',
  '4': '1rem',
  '5': '1.5rem',
  '6': '2rem',
} as const;

export const radii = { small: '4px', medium: '6px' } as const;

/** In a dark interface, height is shown by a lighter surface first and a shadow second. */
export const shadows = {
  raised: '0 4px 12px rgb(0 0 0 / 35%)',
  dialog: '0 16px 48px rgb(0 0 0 / 55%)',
} as const;

/** Quick for hover and press, gentle for windows and messages that appear. Rows of a table never move. */
export const durations = { quick: '120ms', gentle: '200ms' } as const;

interface ContrastRule {
  foreground: ColorName;
  backgrounds: ColorName[];
  minimum: number;
}

const SURFACES: ColorName[] = ['canvas', 'surface', 'raised', 'hover'];
const TEXT = 4.5;
const GRAPHIC = 3;

/** Every colour pair the console uses. The contrast test fails if one drops below WCAG 2.2 AA. */
export const contrastRules: ContrastRule[] = [
  { foreground: 'text', backgrounds: [...SURFACES, 'accent-tint', 'danger-tint', 'warning-tint', 'success-tint'], minimum: TEXT },
  { foreground: 'text-secondary', backgrounds: SURFACES, minimum: TEXT },
  { foreground: 'text-muted', backgrounds: SURFACES, minimum: TEXT },
  { foreground: 'accent', backgrounds: [...SURFACES, 'accent-tint'], minimum: TEXT },
  { foreground: 'on-accent', backgrounds: ['accent', 'accent-hover'], minimum: TEXT },
  { foreground: 'on-danger', backgrounds: ['danger', 'danger-hover'], minimum: TEXT },
  { foreground: 'danger', backgrounds: [...SURFACES, 'danger-tint'], minimum: TEXT },
  { foreground: 'warning', backgrounds: [...SURFACES, 'warning-tint'], minimum: TEXT },
  { foreground: 'success', backgrounds: [...SURFACES, 'success-tint'], minimum: TEXT },
  { foreground: 'critical', backgrounds: [...SURFACES, 'critical-tint'], minimum: TEXT },
  { foreground: 'high', backgrounds: [...SURFACES, 'high-tint'], minimum: TEXT },
  { foreground: 'medium', backgrounds: [...SURFACES, 'medium-tint'], minimum: TEXT },
  { foreground: 'low', backgrounds: [...SURFACES, 'low-tint'], minimum: TEXT },
  { foreground: 'info', backgrounds: [...SURFACES, 'info-tint'], minimum: TEXT },
  { foreground: 'status-new', backgrounds: [...SURFACES, 'accent-tint'], minimum: TEXT },
  { foreground: 'status-progress', backgrounds: [...SURFACES, 'accent-tint'], minimum: TEXT },
  { foreground: 'status-closed', backgrounds: [...SURFACES, 'accent-tint'], minimum: TEXT },
  { foreground: 'response-overdue', backgrounds: [...SURFACES, 'accent-tint'], minimum: TEXT },
  { foreground: 'response-soon', backgrounds: [...SURFACES, 'accent-tint'], minimum: TEXT },
  { foreground: 'response-taken', backgrounds: [...SURFACES, 'accent-tint'], minimum: TEXT },
  { foreground: 'response-done', backgrounds: [...SURFACES, 'accent-tint'], minimum: TEXT },
  { foreground: 'border-control', backgrounds: SURFACES, minimum: GRAPHIC },
  { foreground: 'focus', backgrounds: [...SURFACES, 'accent-tint'], minimum: GRAPHIC },
];
