import { expect, test } from '@playwright/test';
import { chooseScenario, expectAccessible, openInPage } from './helpers';

const SCREENS = [
  { name: 'Dashboard', path: '/dashboard', empty: 'Nothing to report yet', error: 'The dashboard could not be loaded', loading: 'Loading the dashboard' },
  { name: 'Alert queue', path: '/alerts', empty: 'The queue is clear', error: 'The alert queue could not be loaded', loading: 'Loading alerts' },
  { name: 'Alert', path: '/alerts/ALT-10437', empty: 'No evidence was attached', error: 'This alert could not be loaded', loading: 'Loading ALT-10437' },
  { name: 'Cases', path: '/cases', empty: 'There are no cases', error: 'Cases could not be loaded', loading: 'Loading cases' },
  { name: 'Case', path: '/cases/CASE-202', empty: 'This case has no alerts', error: 'This case could not be loaded', loading: 'Loading CASE-202' },
];

for (const screen of SCREENS) {
  test(`${screen.name}: normal state passes the accessibility check`, async ({ page }) => {
    await page.goto(`/#${screen.path}`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText(screen.loading)).toHaveCount(0);
    await expectAccessible(page);
  });

  for (const state of ['empty', 'error'] as const) {
    test(`${screen.name}: ${state} state is shown and passes the accessibility check`, async ({ page }) => {
      await chooseScenario(page, state);
      await openInPage(page, screen.path);
      await expect(page.getByText(screen[state])).toBeVisible();
      await expectAccessible(page);
    });
  }

  test(`${screen.name}: loading state is shown and passes the accessibility check`, async ({ page }) => {
    await chooseScenario(page, 'slow');
    await openInPage(page, screen.path);
    await expect(page.getByText(screen.loading)).toBeAttached();
    await expectAccessible(page);
  });
}

test('System screen and dialogs pass the accessibility check', async ({ page }) => {
  await page.goto('/#/system');
  await expect(page.getByText('Running')).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Reset sample data' }).click();
  await expectAccessible(page);
  await page.keyboard.press('Escape');

  await page.goto('/#/alerts');
  await expect(page.getByRole('link', { name: /./ }).first()).toBeVisible();
  for (const key of ['?', 'c', 'e']) {
    await expect(page.getByRole('table')).toBeVisible();
    await page.keyboard.press(key);
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectAccessible(page);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('Selected rows, chosen outcomes and errors in dialogs pass the accessibility check', async ({ page }) => {
  await page.goto('/#/alerts');
  await page.getByLabel('Select all alerts on this page').check();
  await expectAccessible(page);
  await page.keyboard.press('c');
  await page.getByRole('dialog').getByRole('button', { name: /^Close 25/ }).click();
  await expect(page.getByText('Choose an outcome')).toBeVisible();
  await expectAccessible(page);
  await page.keyboard.press('2');
  await expectAccessible(page);
});

test('Movement stops when the analyst asks for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await chooseScenario(page, 'slow');
  await openInPage(page, '/alerts');
  const line = page.locator('[role="status"] [aria-hidden="true"]').first();
  await expect(line).toBeVisible();
  expect(await line.evaluate((element) => getComputedStyle(element).animationName)).toBe('none');
});
