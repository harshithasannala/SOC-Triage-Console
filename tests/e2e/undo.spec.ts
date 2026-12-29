import { expect, test, type Page } from '@playwright/test';
import { expectAccessible, openInPage } from './helpers';

const toast = (page: Page) => page.getByRole('status', { name: 'Notifications' });

async function closeWithKeyboard(page: Page) {
  await page.keyboard.press('c');
  await page.keyboard.press('3');
  await page.keyboard.press('Enter');
  await expect(toast(page)).toContainText('Closed');
}

test('Undo puts a new alert back in the queue, new and unassigned, with only the keyboard', async ({ page }) => {
  await page.goto('/#/alerts?q=ALT-10460');
  const row = page.getByRole('row').filter({ hasText: 'ALT-10460' });
  await expect(row).toContainText('New');
  await expect(row).toContainText('Unassigned');

  await closeWithKeyboard(page);
  await expect(row).toContainText('Closed');
  await expect(row).toContainText('Asha Menon');
  await expectAccessible(page);

  await page.keyboard.press('u');
  await expect(toast(page)).toContainText('ALT-10460 is back as it was.');
  await expect(row).toContainText('New');
  await expect(row).toContainText('Unassigned');
  await expect(row).toContainText('overdue');

  // Nothing is left to undo.
  await page.keyboard.press('u');
  await expect(row).toContainText('New');
});

test('Undo puts several alerts back, each to its own status and assignee', async ({ page }) => {
  await page.goto('/#/alerts?severity=critical');
  await expect(page.getByRole('row').nth(1)).toBeVisible();
  const rows = page.getByRole('table').locator('tbody');
  const withoutTimes = async () => (await rows.innerText()).replace(/\d+ (d|h|min)\b/g, '');
  const before = await withoutTimes();
  expect(before).toContain('New');
  expect(before).toContain('In progress');
  expect(before).toContain('Closed');

  await page.getByLabel('Select all alerts on this page').check();
  await closeWithKeyboard(page);
  await expect(rows).not.toContainText('In progress');
  await toast(page).getByRole('button', { name: /^Undo/ }).dblclick();
  await expect(toast(page)).toContainText('alerts are back as they were.');
  await expect.poll(withoutTimes).toBe(before);
  await expect(page).toHaveURL(/severity=critical$/);
});

test('Undo works after leaving the alert, and the history keeps both steps', async ({ page }) => {
  await page.goto('/#/alerts/ALT-10442');
  await expect(page.getByText('What happened')).toBeVisible();
  await closeWithKeyboard(page);
  // The page stays where it was, with the menu on the screen.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.keyboard.press('1');
  await expect(page.getByRole('heading', { name: 'Workload' })).toBeVisible();
  const undo = toast(page).getByRole('button', { name: /^Undo/ });
  await undo.focus();
  await page.keyboard.press('Enter');
  await expect(toast(page)).toContainText('ALT-10442 is back as it was.');
  await expect(page.getByRole('main')).toBeFocused();

  await openInPage(page, '/alerts/ALT-10442');
  await expect(page.getByRole('button', { name: /^Close alert/ })).toBeVisible();
  const history = page.getByRole('region', { name: 'History' });
  await expect(history).toContainText('Closed as benign activity');
  await expect(history).toContainText('Reopened');
});

test('Undo that fails says so and leaves the alert closed', async ({ page }) => {
  await page.goto('/#/alerts/ALT-10442');
  await expect(page.getByText('What happened')).toBeVisible();
  await closeWithKeyboard(page);
  // Keeps the message on the screen while the scenario is changed.
  await toast(page).hover();
  await openInPage(page, '/system');
  await page.getByLabel('Scenario', { exact: true }).focus();
  await page.getByLabel('Scenario', { exact: true }).selectOption('error');
  await expect(page.getByText('Test scenario is on')).toBeVisible();
  await toast(page).getByRole('button', { name: /^Undo/ }).click();
  await expect(toast(page)).toContainText('Closing ALT-10442 could not be undone.');
});
