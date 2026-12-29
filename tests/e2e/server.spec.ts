import { expect, test } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ request }) => {
  await request.post('/api/reset', { headers: { 'X-Analyst-Id': 'asha' } });
});

test('New alerts are imported from a file and can be opened', async ({ page }) => {
  await page.goto('/#/system');
  await page.getByLabel('Alert file').setInputFiles('examples/new-alerts.json');
  await expect(page.getByText('Imported 2 alerts.')).toBeVisible();
  await page.getByRole('link', { name: 'Open the first one in the queue' }).click();
  await page.getByRole('link', { name: 'Unknown service installed on SRV-APP03' }).click();
  await expect(page.getByText('Service qkzpt installed')).toBeVisible();
});

test('A file with mistakes is refused with a list of what to fix', async ({ page }) => {
  await page.goto('/#/system');
  await page.getByLabel('Alert file').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('[{"title":"No severity"}]'),
  });
  await expect(page.getByText('Nothing was imported')).toBeVisible();
  await expect(page.getByText('Alert 1: "severity" must be one of')).toBeVisible();
  await page.getByLabel('Alert file').setInputFiles({
    name: 'broken.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{not json'),
  });
  await expect(page.getByText('broken.json is not a valid JSON file.')).toBeVisible();
});

test('A file can be dropped on the import area', async ({ page }) => {
  await page.goto('/#/system');
  const area = page.getByRole('button', { name: 'Drop a JSON file here' });
  const file = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(['{not json'], 'dropped.json', { type: 'application/json' }));
    return data;
  });
  await area.dispatchEvent('dragover', { dataTransfer: file });
  await expect(area).toHaveClass(/draggedOver/);
  await area.dispatchEvent('drop', { dataTransfer: file });
  await expect(area).not.toHaveClass(/draggedOver/);
  await expect(page.getByText('dropped.json is not a valid JSON file.')).toBeVisible();

  // The same area opens the file picker from the keyboard.
  const picker = page.waitForEvent('filechooser');
  await area.press('Enter');
  await (await picker).setFiles({ name: 'chosen.json', mimeType: 'application/json', buffer: Buffer.from('{not json') });
  await expect(page.getByText('chosen.json is not a valid JSON file.')).toBeVisible();
});

test('A lost connection is shown and can be retried', async ({ page }) => {
  await page.route('**/api/**', (route) => route.abort());
  await page.goto('/#/alerts');
  await expect(page.getByText('The alert queue could not be loaded')).toBeVisible();
  await expect(page.getByText('Connection lost.')).toBeVisible();
  await page.unroute('**/api/**');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('table')).toBeVisible();
});

test('The server refuses broken, oversized and out-of-folder requests', async ({ request }) => {
  const headers = { 'X-Analyst-Id': 'asha', 'Content-Type': 'application/json' };
  expect((await request.post('/api/alerts/import', { headers, data: Buffer.from('{oops') })).status()).toBe(400);
  expect((await request.post('/api/alerts/import', { headers, data: Buffer.alloc(6_000_000, 'a') })).status()).toBe(413);
  expect((await request.get('/..%2fpackage.json')).status()).toBe(404);
  expect((await request.get('/api/health')).status()).toBe(200);
});
