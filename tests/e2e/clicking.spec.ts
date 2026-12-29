import { expect, test, type Page } from '@playwright/test';

/** Clicks with the mouse near the right edge, far away from the text of the link. */
async function clickRightEdge(page: Page, name: string | RegExp, area: 'row' | 'tile' = 'row') {
  const link = page.getByRole('link', { name }).first();
  const box = area === 'row' ? page.getByRole('row').filter({ has: link }).first() : link.locator('../..');
  await box.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await box.boundingBox())!;
  await page.mouse.click(x + width - 6, y + height / 2);
}

for (const width of [1440, 800]) {
  test(`a click anywhere on a row opens the alert or case at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#/alerts');
    await clickRightEdge(page, 'Mass file rename on WS-FIN-030');
    await expect(page).toHaveURL(/#\/alerts\/ALT-10460$/);

    await page.goto('/#/cases');
    await clickRightEdge(page, 'Phishing campaign using new domains');
    await expect(page).toHaveURL(/#\/cases\/CASE-202$/);
  });
}

test('the cell around a checkbox selects the row and does not open the alert', async ({ page }) => {
  await page.goto('/#/alerts');
  const checkbox = page.getByRole('checkbox', { name: 'Select ALT-10460' });
  const cell = (await page.getByRole('cell').filter({ has: checkbox }).boundingBox())!;
  await page.mouse.click(cell.x + cell.width - 3, cell.y + 5);
  await expect(checkbox).toBeChecked();
  await expect(page).toHaveURL(/#\/alerts$/);
});

test('rows and tiles with a link on the dashboard can be clicked anywhere', async ({ page }) => {
  await page.goto('/#/dashboard');
  await clickRightEdge(page, 'See the queue', 'tile');
  await expect(page).toHaveURL(/status=new,in_progress$/);

  await page.goto('/#/dashboard');
  await clickRightEdge(page, /open alerts?, High/);
  await expect(page).toHaveURL(/severity=high$/);

  await page.goto('/#/dashboard');
  await clickRightEdge(page, 'Mei Tanaka');
  await expect(page).toHaveURL(/assignee=/);
});

test('a rule to tune opens its closed alerts', async ({ page }) => {
  await page.goto('/#/dashboard');
  const row = page.getByRole('table', { name: /false positives/ }).getByRole('row').nth(1);
  const closed = (await row.innerText()).match(/of (\d+)\)/)![1];
  await row.getByRole('link').click();
  await expect(page.getByText(`${closed} alerts in this view`)).toBeVisible();
});
