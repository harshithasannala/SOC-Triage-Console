import { expect, test, type Locator, type Page } from '@playwright/test';
import { expectAccessible } from './helpers';

const LAPTOP = { width: 1440, height: 900 };
const top = async (item: Locator) => (await item.boundingBox())!.y;
const pageScrolls = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight > innerHeight);

for (const [device, size] of Object.entries({ laptop: LAPTOP, tablet: { width: 768, height: 1024 } })) {
  test(`on a ${device}, only the rows of the queue scroll`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/#/alerts');
    const firstRow = page.getByRole('table').getByRole('row').nth(1);
    const inPlace = [
      page.getByRole('heading', { level: 1 }),
      page.getByLabel('Search'),
      page.getByRole('toolbar', { name: 'Actions for alerts' }),
      page.getByLabel('Select all alerts on this page'),
      page.getByRole('button', { name: 'Page 2', exact: true }),
    ];
    for (const item of inPlace) await expect(item).toBeInViewport({ ratio: 1 });
    expect(await pageScrolls(page)).toBe(false);
    const before = await Promise.all(inPlace.map(top));
    const rowBefore = await top(firstRow);

    await firstRow.hover();
    await page.mouse.wheel(0, 300);
    await expect.poll(() => top(firstRow)).toBeLessThan(rowBefore - 200);
    expect(await Promise.all(inPlace.map(top))).toEqual(before);
    await expectAccessible(page);

    // Another page starts at its first row.
    await page.getByRole('button', { name: 'Page 2', exact: true }).click();
    await expect(page.getByText('26 to 50 of')).toBeVisible();
    await expect.poll(() => top(firstRow)).toBeCloseTo(rowBefore, 0);
  });
}

for (const size of [LAPTOP, { width: 1024, height: 700 }, { width: 1920, height: 1080 }]) test(`at ${size.width} px, the highlighted row is never hidden behind the column names or the page numbers`, async ({ page }) => {
  await page.setViewportSize(size);
  await page.goto('/#/alerts');
  const headings = page.getByRole('columnheader', { name: 'Severity' });
  const pages = page.getByRole('navigation', { name: 'Pages' });
  await expect(pages).toBeVisible();
  const expectFocusVisible = async () => {
    const row = (await page.locator('tbody tr:focus-within').boundingBox())!;
    const heading = (await headings.boundingBox())!;
    expect(row.y).toBeGreaterThanOrEqual(heading.y + heading.height - 1);
    expect(row.y + row.height).toBeLessThanOrEqual((await top(pages)) + 1);
  };
  for (const key of ['j', 'k']) {
    for (let step = 0; step < 25; step += 1) {
      await page.keyboard.press(key);
      await expectFocusVisible();
    }
  }
});

test('the numbers of the dashboard stay in place while the rest scrolls', async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await page.goto('/#/dashboard');
  const tile = page.getByText('Overdue', { exact: true });
  const workload = page.getByRole('heading', { name: 'Workload' });
  await expect(workload).toBeAttached();
  expect(await pageScrolls(page)).toBe(false);
  const [tileTop, workloadTop] = [await top(tile), await top(workload)];
  await page.getByRole('region', { name: 'Details of the shift' }).focus();
  await page.keyboard.press('End');
  await expect.poll(() => top(workload)).toBeLessThan(workloadTop - 100);
  await expect(workload).toBeInViewport();
  expect(await top(tile)).toBe(tileTop);
});

test('in a low window, as with 200% zoom, the whole page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 450 });
  for (const path of ['/alerts', '/dashboard']) {
    await page.goto(`/#${path}`);
    await expect(page.getByRole('table').first()).toBeVisible();
    expect(await pageScrolls(page)).toBe(true);
  }
});

for (const size of [LAPTOP, { width: 1920, height: 985 }, { width: 768, height: 1024 }]) test(`the dashboard has the same space on all sides at ${size.width} px`, async ({ page }) => {
  await page.setViewportSize(size);
  await page.goto('/#/dashboard');
  const details = page.getByRole('region', { name: 'Details of the shift' });
  await expect(details).toBeVisible();
  await details.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  const space = await details.evaluate((element) => {
    const last = element.lastElementChild!.getBoundingClientRect();
    return [last.left, document.documentElement.clientWidth - last.right, window.innerHeight - last.bottom];
  });
  for (const side of space) expect(Math.abs(side - space[0])).toBeLessThanOrEqual(1.5);
});
