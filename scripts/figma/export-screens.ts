/**
 * Writes design/screens/*.svg and design/all-screens.svg from the running console, so the Figma
 * source starts from the real screens. Large monitor, tablet and phone versions get their own folder and file.
 * Run "npm run build:static" first, then "npm run figma". Set PW_CHANNEL=chrome to use installed Chrome.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from '@playwright/test';
import { preview } from 'vite';
import { pageToSvg } from './dom-to-svg';

const root = fileURLToPath(new URL('../..', import.meta.url));
const output = new URL('../../design/screens/', import.meta.url);

const DEVICES = [
  { name: 'desktop', folder: '', file: 'all-screens.svg', width: 1440, height: 900, columns: 4 },
  { name: 'large', folder: 'large/', file: 'all-screens-large.svg', width: 1920, height: 1080, columns: 4 },
  { name: 'tablet', folder: 'tablet/', file: 'all-screens-tablet.svg', width: 768, height: 1024, columns: 6 },
  { name: 'phone', folder: 'phone/', file: 'all-screens-phone.svg', width: 375, height: 812, columns: 12 },
];
type Device = (typeof DEVICES)[number];

interface Screen {
  name: string;
  path: string;
  scenario?: 'slow' | 'empty' | 'error';
  /** Text that shows the screen is ready. */
  ready: string;
  /** Leaves the screen out for other screen sizes. */
  onlyOn?: string;
  prepare?: (page: Page) => Promise<void>;
}

const SCREENS: Screen[] = [
  { name: '01-alert-queue', path: '/alerts', ready: '1 to 25 of' },
  {
    name: '02-alert-queue-selected',
    path: '/alerts',
    ready: '1 to 25 of',
    prepare: async (page) => {
      for (const row of [0, 1, 2]) await page.getByLabel(/^Select ALT-/).nth(row).check();
    },
  },
  { name: '03-alert-detail', path: '/alerts/ALT-10437', ready: 'What happened' },
  {
    name: '04-close-alert',
    path: '/alerts/ALT-10442',
    ready: 'What happened',
    prepare: async (page) => {
      await page.keyboard.press('c');
      await page.keyboard.press('2');
    },
  },
  { name: '05-shift-dashboard', path: '/dashboard', ready: 'Workload' },
  { name: '06-cases', path: '/cases', ready: 'CASE-201' },
  { name: '07-case-detail', path: '/cases/CASE-202', ready: 'Alerts in this case' },
  { name: '08-system', path: '/system', ready: 'Running' },
  { name: '09-state-loading', path: '/alerts', scenario: 'slow', ready: 'Test scenario is on' },
  { name: '10-state-empty', path: '/alerts', scenario: 'empty', ready: 'The queue is clear' },
  { name: '11-state-error', path: '/alerts', scenario: 'error', ready: 'could not be loaded' },
  {
    name: '12-menu',
    path: '/alerts',
    onlyOn: 'phone',
    ready: '1 to 25 of',
    prepare: (page) => page.getByRole('button', { name: 'Menu' }).click(),
  },
  { name: '13-keyboard-shortcuts', path: '/dashboard', ready: 'Workload', prepare: (page) => page.keyboard.press('?') },
  {
    name: '14-undo-after-closing',
    path: '/alerts/ALT-10442',
    ready: 'What happened',
    prepare: async (page) => {
      for (const key of ['c', '2', 'Enter']) await page.keyboard.press(key);
      await page.getByRole('button', { name: /^Undo/ }).waitFor();
    },
  },
];

const screensFor = (device: Device) => SCREENS.filter(({ onlyOn }) => !onlyOn || onlyOn === device.name);

/** Puts every screen side by side in one file, so a single import brings in the whole design. */
function writeAllScreens(device: Device) {
  const { folder, file, columns } = device;
  const gap = 160;
  let x = 0;
  let y = 0;
  let rowHeight = 0;
  let width = 0;
  const groups = screensFor(device).map(({ name }, index) => {
    const svg = readFileSync(new URL(`${folder}${name}.svg`, output), 'utf8');
    const [, screenWidth, screenHeight] = /width="(\d+)" height="(\d+)"/.exec(svg)!.map(Number);
    if (index > 0 && index % columns === 0) {
      x = 0;
      y += rowHeight + gap;
      rowHeight = 0;
    }
    const content = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    const group = `<g id="${name}" transform="translate(${x} ${y})">${content}</g>`;
    x += screenWidth + gap;
    width = Math.max(width, x - gap);
    rowHeight = Math.max(rowHeight, screenHeight);
    return group;
  });
  const height = y + rowHeight;
  writeFileSync(
    new URL(`../${file}`, output),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n${groups.join('\n')}\n</svg>\n`,
  );
}

for (const { folder } of DEVICES) mkdirSync(new URL(folder, output), { recursive: true });
const server = await preview({ root, build: { outDir: 'dist-static' }, preview: { port: 4390 } });
const address = server.resolvedUrls!.local[0];
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL });

try {
  for (const device of DEVICES) {
    await Promise.all(
      screensFor(device).map(async (screen) => {
        const page = await browser.newPage({ viewport: { width: device.width, height: device.height }, reducedMotion: 'reduce' });
        if (screen.scenario) {
          await page.goto(`${address}#/system`);
          await page.getByLabel('Scenario', { exact: true }).selectOption(screen.scenario);
          await page.getByText('Test scenario is on').waitFor();
          // Changing only the part after # keeps the page, and with it the scenario.
          await page.evaluate((path) => (window.location.hash = path), screen.path);
        } else {
          await page.goto(`${address}#${screen.path}`);
        }
        await page.getByText(screen.ready).first().waitFor();
        await screen.prepare?.(page);
        await page.evaluate(() => document.fonts.ready);
        // tsx adds a helper call to named functions, which the page does not have.
        await page.evaluate('window.__name = (value) => value');
        const svg = await page.evaluate(pageToSvg);
        writeFileSync(new URL(`${device.folder}${screen.name}.svg`, output), svg);
        if (process.env.FIGMA_COMPARE) {
          await page.screenshot({ path: `${process.env.FIGMA_COMPARE}/${device.name}-${screen.name}-real.png`, fullPage: true });
        }
      }),
    );
    writeAllScreens(device);
  }
  console.log(`Wrote ${DEVICES.flatMap(screensFor).length} screens to design/screens`);
} finally {
  await browser.close();
  await server.close();
}
