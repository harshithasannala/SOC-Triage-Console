import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, openInPage } from './helpers';

const SCREENS = [
  { path: '/dashboard', ready: 'Workload' },
  { path: '/alerts', ready: '1 to 25 of' },
  { path: '/alerts/ALT-10442', ready: 'What happened' },
  { path: '/cases', ready: 'CASE-201' },
  { path: '/cases/CASE-202', ready: 'Alerts in this case' },
  { path: '/system', ready: 'Running' },
];
/** Phones, both sides of each layout change, laptops and large monitors. */
const WIDTHS = [320, 375, 640, 641, 767, 768, 1023, 1024, 1440, 1920, 2560];
const PHONE = { width: 375, height: 812 };

const fitsWidth = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

for (const { path, ready } of SCREENS) {
  test(`${path} fits every screen size without scrolling sideways`, async ({ page }) => {
    await page.goto(`/#${path}`);
    await expect(page.getByText(ready).first()).toBeVisible();
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => fitsWidth(page), { message: `${width} px` }).toBe(true);
    }
  });

  test(`${path} passes the accessibility check on a phone`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/#${path}`);
    await expect(page.getByText(ready).first()).toBeVisible();
    await expectAccessible(page);
  });
}

test('on a phone, rows are cards and still a table for screen readers', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/#/alerts');
  const row = page.getByRole('table').getByRole('row').nth(1);
  await expect(row.getByRole('cell')).toHaveCount(8);
  await expect(page.getByRole('columnheader', { name: 'Severity' })).toBeAttached();
  const card = await row.boundingBox();
  expect(card!.height).toBeGreaterThan(120);
});

test('on a phone, an alert can be filtered, opened and closed by tapping', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/#/alerts');
  const toggle = page.getByRole('button', { name: 'Filters' });
  await expect(page.getByLabel('Source')).toBeHidden();
  await toggle.click();
  await page.getByRole('button', { name: 'Critical' }).click();
  await expect(page.getByRole('button', { name: 'Filters (on)' })).toHaveAttribute('aria-expanded', 'true');

  await page.getByRole('link', { name: 'LSASS memory read on SRV-DC02' }).click();
  await page.getByRole('button', { name: 'Close alert' }).click();
  await page.getByRole('dialog').getByText('False positive').click();
  await page.getByRole('dialog').getByRole('button', { name: /^Close ALT/ }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText(/ALT-10442 closed|Closed ALT-10442/).first()).toBeVisible();
});

test('on a phone, the links are in a menu that opens and closes', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/#/alerts');
  const menu = page.getByRole('button', { name: 'Menu' });
  const cases = page.getByRole('link', { name: 'Cases', exact: true });
  await expect(cases).toBeHidden();
  const bar = await page.getByText('SOC triage').locator('..').boundingBox();
  expect(bar!.height).toBeLessThanOrEqual(60);

  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(cases).toBeVisible();
  await expectAccessible(page);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(cases).toBeHidden();
  await expect(menu).toBeFocused();

  await menu.click();
  await cases.click();
  await expect(page.getByRole('heading', { level: 1, name: 'Cases' })).toBeVisible();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});

test('on a phone, actions appear at the bottom once an alert is ticked', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/#/alerts');
  const actions = page.getByRole('toolbar', { name: 'Actions for alerts' });
  await expect(page.getByLabel('Select ALT-10460')).toBeVisible();
  await expect(actions).toBeHidden();
  await page.getByLabel('Select ALT-10460').check();
  await expect(actions).toBeInViewport({ ratio: 1 });
  await expectAccessible(page);
  await actions.getByRole('button', { name: 'Assign to me' }).click();
  await expect(page.getByText('Assigned ALT-10460 to you.')).toBeVisible();
  await expect(actions).toBeHidden();
});

test('on a wide screen, the System panels in one row are equally tall', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/system');
  await expect(page.getByText('Running')).toBeVisible();
  const height = async (name: string) => (await page.getByRole('region', { name }).boundingBox())!.height;
  expect(await height('Import alerts')).toBeCloseTo(await height('Alert service'), 0);
  expect(await height('Sample data')).toBeCloseTo(await height('Test scenarios'), 0);
});

test('text grows on a large monitor, and the page uses its whole width', async ({ page }) => {
  const textSize = () => page.getByRole('row').nth(1).getByRole('link').evaluate((link) => parseFloat(getComputedStyle(link).fontSize));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/alerts');
  await expect(page.getByText('1 to 25 of')).toBeVisible();
  expect(await textSize()).toBeCloseTo(14, 1);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await expect.poll(textSize).toBeCloseTo(16.8, 1);
  const table = (await page.getByRole('table').boundingBox())!;
  expect(table.width).toBeGreaterThan(1800);
});

test.describe('with a touch screen', () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true });

  test('buttons and fields on a tablet are large enough for a finger', async ({ page }) => {
    for (const { path, ready } of SCREENS) {
      await page.goto(`/#${path}`);
      await expect(page.getByText(ready).first()).toBeVisible();
      const small = await page
        .locator('main button:visible, main select:visible, main input[type="search"]:visible')
        .evaluateAll((controls) => controls.filter((control) => control.getBoundingClientRect().height < 44).map((control) => control.outerHTML));
      expect(small, path).toEqual([]);
      expect(await fitsWidth(page), path).toBe(true);
    }
  });

  test('a tap anywhere on a card opens it, and the checkbox still selects it', async ({ page }) => {
    await page.goto('/#/alerts');
    const card = page.getByRole('table').getByRole('row').nth(1);
    const box = (await card.boundingBox())!;
    // Just beside the checkbox.
    await page.touchscreen.tap(box.x + 8, box.y + 24);
    await expect(card.getByRole('checkbox')).toBeChecked();
    await page.touchscreen.tap(box.x + box.width - 60, box.y + box.height - 30);
    await expect(page).toHaveURL(/#\/alerts\/ALT-/);
  });
});

test('windows fade in, unless the system asks for less motion', async ({ page }) => {
  await page.goto('/#/dashboard');
  await expect(page.getByRole('heading', { name: 'Workload' })).toBeVisible();
  // The running animations, because a wrong name in the styles would go unnoticed.
  const animations = () => page.getByRole('dialog').evaluate((dialog) => dialog.getAnimations().length);
  await page.keyboard.press('?');
  expect(await animations()).toBe(0);
  await page.keyboard.press('Escape');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  // Slow enough to be seen while it runs.
  await page.addStyleTag({ content: ':root { --duration-gentle: 5s; }' });
  await page.keyboard.press('?');
  await page.getByRole('dialog').waitFor();
  expect(await animations()).toBe(1);
});

test('a very long word in an imported alert does not push anything off the screen', async ({ page }) => {
  const title = 'x'.repeat(110);
  const alert = { title, severity: 'critical', source: 'dns', host: 'h'.repeat(60), user: 'u'.repeat(60), createdAt: '2026-01-05T09:12:00Z' };
  await page.goto('/#/system');
  await expect(page.getByText('Running')).toBeVisible();
  await page.getByLabel('Alert file').setInputFiles({ name: 'a.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify([alert])) });
  await page.getByRole('link', { name: 'Open the first one in the queue' }).click();
  const link = page.getByRole('link', { name: title });
  const expectToFit = async (screen: string) => {
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => fitsWidth(page), { message: `${screen} at ${width} px` }).toBe(true);
    }
  };
  await expect(link).toBeVisible();
  await expectToFit('queue');
  await link.click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await expectToFit('alert');
  await page.getByRole('button', { name: /^Add to case/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Open case' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('link', { name: /^CASE-/ }).first().click();
  await expect(page.getByText('Alerts in this case')).toBeVisible();
  await expectToFit('case');
  await openInPage(page, '/cases');
  await expect(link).toBeVisible();
  await expectToFit('cases');
  await openInPage(page, '/dashboard');
  await expect(page.getByRole('heading', { name: 'Workload' })).toBeVisible();
  await expectToFit('dashboard');
});

test('a message for the whole page is in the middle of the free space', async ({ page }) => {
  await page.goto('/#/alerts?q=nothing-has-this-name');
  const message = page.getByText('No alerts match these filters').locator('..');
  await expect(message).toBeVisible();
  for (const size of [{ width: 1440, height: 900 }, { width: 768, height: 1024 }, PHONE]) {
    await page.setViewportSize(size);
    const box = (await message.boundingBox())!;
    const search = (await page.getByLabel('Search').boundingBox())!;
    expect(Math.abs(box.x - (size.width - box.x - box.width)), `${size.width} px, sideways`).toBeLessThanOrEqual(1);
    expect(box.y, `${size.width} px, below the filters`).toBeGreaterThan(search.y + search.height + 100);
    expect(size.height - box.y - box.height, `${size.width} px, above the end`).toBeGreaterThan(100);
  }
});

test('page numbers open a page, keep the keyboard in place and fit on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/#/alerts');
  const number = (value: number) => page.getByRole('button', { name: `Page ${value}`, exact: true });
  await number(5).click();
  await expect(page.getByText('101 to 125 of 500 alerts')).toBeVisible();
  await expect(number(5)).toHaveAttribute('aria-current', 'page');
  await expect(number(5)).toBeFocused();
  await number(20).press('Enter');
  await expect(page.getByText('476 to 500 of 500 alerts')).toBeVisible();
  // The new page starts at its first alert, although the numbers are at the end.
  await expect(page.getByRole('row').nth(1)).toBeInViewport();
  await number(20).scrollIntoViewIfNeeded();
  await expect(number(20)).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
