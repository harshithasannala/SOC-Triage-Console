import { expect, test } from '@playwright/test';
import { openInPage } from './helpers';

test('An analyst opens, assesses and closes an alert with only the keyboard', async ({ page }) => {
  await page.goto('/#/alerts');
  await expect(page.getByRole('table')).toBeVisible();

  await page.keyboard.press('j');
  await page.keyboard.press('j');
  const link = page.locator('[data-alert-link]:focus');
  const id = (await link.getAttribute('data-alert-link'))!;
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Evidence timeline' })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(id));

  await page.keyboard.press('a');
  await expect(page.getByText(`Assigned ${id} to you.`)).toBeVisible();
  await page.keyboard.press('n');
  await page.keyboard.type('Checked with the owner.');
  await page.keyboard.press('Control+Enter');
  await expect(page.getByText('Note saved.')).toBeVisible();
  await page.keyboard.press('Escape');

  await page.keyboard.press('c');
  await page.keyboard.press('2');
  await page.keyboard.press('Enter');
  await expect(page.getByText(`Closed ${id} as false positive.`)).toBeVisible();
  await expect(page.getByText('Outcome: False positive')).toBeVisible();

  await page.keyboard.press('b');
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.locator(`[data-alert-link="${id}"]`)).toHaveCount(0);
  // The next alert is highlighted, so the analyst can carry on without the mouse.
  await expect(page.locator('[data-alert-link]:focus')).toHaveCount(1);
});

test('An analyst searches, opens a result and closes it with only the keyboard', async ({ page }) => {
  await page.goto('/#/alerts');
  await expect(page.getByRole('table')).toBeVisible();
  await page.keyboard.press('/');
  await page.keyboard.type('failed login');
  await page.keyboard.press('Enter');
  const link = page.locator('[data-alert-link]:focus');
  await expect(link).toContainText('failed sign-ins');
  const id = (await link.getAttribute('data-alert-link'))!;
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(id));
  await expect(page.getByRole('heading', { name: 'Evidence timeline' })).toBeVisible();
  await page.keyboard.press('c');
  await page.keyboard.press('2');
  await page.keyboard.press('Enter');
  await expect(page.getByText(`Closed ${id} as false positive.`)).toBeVisible();
});

test('The arrow keys choose a search result, and Enter opens it', async ({ page }) => {
  await page.goto('/#/alerts');
  await expect(page.getByRole('table')).toBeVisible();
  await page.keyboard.press('/');
  await page.keyboard.type('failed login');
  await expect(page.getByText('55 alerts in this view')).toBeVisible();
  const ids = await page.locator('[data-alert-link]').evaluateAll((links) => links.map((link) => link.getAttribute('data-alert-link')!));
  const focused = page.locator('[data-alert-link]:focus');
  // Enter goes to the first result without opening it.
  await page.keyboard.press('Enter');
  await expect(focused).toHaveAttribute('data-alert-link', ids[0]);
  await page.keyboard.press('ArrowDown');
  await expect(focused).toHaveAttribute('data-alert-link', ids[1]);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  await expect(focused).toHaveAttribute('data-alert-link', ids[2]);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(ids[2]));
  await expect(page.getByRole('heading', { name: 'Evidence timeline' })).toBeVisible();
  // Back in the queue, the search and the highlighted alert are still there.
  await page.keyboard.press('b');
  await expect(page.getByLabel('Search')).toHaveValue('failed login');
  await expect(focused).toHaveAttribute('data-alert-link', ids[2]);
});

test('Focus stays in the search box while someone keeps typing', async ({ page }) => {
  await page.goto('/#/alerts');
  await expect(page.getByRole('table')).toBeVisible();
  await page.keyboard.press('/');
  await page.keyboard.type('no such host');
  await page.keyboard.press('Enter');
  await expect(page.getByText('No alerts match these filters')).toBeVisible();
  await page.getByLabel('Search').fill('phishing');
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByLabel('Search')).toBeFocused();
  await expect(page).toHaveURL(/alerts\?q=phishing/);
});

test('A case for alerts from one rule is named after the rule', async ({ page }) => {
  await page.goto('/#/alerts?q=phishing');
  const boxes = page.getByLabel(/^Select ALT-/);
  await boxes.nth(0).check();
  await boxes.nth(1).check();
  await page.keyboard.press('e');
  await expect(page.getByLabel('Case title')).toHaveValue(/phishing/i);
  await expect(page.getByLabel('Case title')).not.toHaveValue(/ opened a /);
});

test('Several alerts are closed at once and focus moves to the next row', async ({ page }) => {
  await page.goto('/#/alerts');
  await expect(page.getByRole('table')).toBeVisible();
  const ids: string[] = [];
  for (let row = 0; row < 3; row += 1) {
    await page.keyboard.press('j');
    ids.push((await page.locator('[data-alert-link]:focus').getAttribute('data-alert-link'))!);
    await page.keyboard.press('x');
  }
  expect(new Set(ids).size).toBe(3);
  await expect(page.getByText('3 selected')).toBeVisible();
  await page.keyboard.press('c');
  await page.keyboard.press('3');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Closed 3 alerts as benign activity.')).toBeVisible();
  for (const id of ids) await expect(page.locator(`[data-alert-link="${id}"]`)).toHaveCount(0);
  await expect(page.locator('[data-alert-link]:focus')).toHaveCount(1);
});

test('A case is opened from the queue and worked on', async ({ page }) => {
  await page.goto('/#/alerts');
  await page.getByLabel(/^Select ALT-/).first().check();
  await page.keyboard.press('e');
  await page.getByLabel('Case title').fill('Stolen backup account');
  await page.getByRole('button', { name: 'Open case' }).click();
  await expect(page.getByText(/to CASE-205/)).toBeVisible();

  await page.keyboard.press('3');
  await page.getByRole('link', { name: 'Stolen backup account' }).click();
  await expect(page.getByRole('heading', { name: 'Alerts in this case (1)' })).toBeVisible();
  await page.getByLabel('Confirm the scope: affected hosts and users').click();
  await expect(page.getByText('Completed the task "Confirm the scope: affected hosts and users"')).toBeVisible();
  await page.getByLabel('Case status').selectOption('contained');
  await expect(page.getByText('CASE-205 is now contained.')).toBeVisible();
  // The alerts have a status of their own, and the screen says so.
  await expect(page.getByRole('columnheader', { name: 'Alert status' })).toBeVisible();
  await expect(page.getByText('Each alert keeps its own status.')).toBeVisible();
  await expect(page.getByRole('table').getByText('Contained')).toHaveCount(0);
});

test('Back leaves a case for the page it was opened from', async ({ page }) => {
  await page.goto('/#/cases');
  await page.getByRole('link', { name: 'Phishing campaign using new domains' }).click();
  await expect(page.getByRole('heading', { name: /^Alerts in this case/ })).toBeVisible();
  const caseAddress = page.url();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/#\/cases$/);

  // From an alert, Back returns to that alert.
  await page.goto(caseAddress);
  await page.getByRole('table').getByRole('link').first().click();
  await expect(page).toHaveURL(/#\/alerts\/ALT-/);
  const alertAddress = page.url();
  await page.getByRole('link', { name: 'CASE-202' }).click();
  await expect(page).toHaveURL(caseAddress);
  await expect(page.getByRole('button', { name: 'Back' })).toBeVisible();
  await page.keyboard.press('b');
  await expect(page).toHaveURL(alertAddress);
});

test('A case opened directly goes back to the list', async ({ page }) => {
  await page.goto('/#/cases/CASE-202');
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/#\/cases$/);
});

test('Filters narrow the queue, stay in the address and can be cleared', async ({ page }) => {
  await page.goto('/#/alerts');
  await page.getByRole('button', { name: 'Critical' }).click();
  await expect(page).toHaveURL(/severity=critical/);
  await page.getByLabel('Search').fill('no such host');
  await expect(page.getByText('No alerts match these filters')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByLabel('Search')).toHaveValue('');
});

test('The shortcuts window closes with its close button, "Done" and Escape', async ({ page }) => {
  await page.goto('/#/alerts');
  await expect(page.getByRole('table')).toBeVisible();
  const shortcuts = page.getByRole('dialog', { name: 'Keyboard shortcuts' });
  for (const close of [
    () => shortcuts.getByRole('button', { name: 'Close' }).click(),
    () => shortcuts.getByRole('button', { name: 'Done' }).click(),
    () => page.keyboard.press('Escape'),
  ]) {
    await page.keyboard.press('?');
    await expect(shortcuts).toBeVisible();
    await close();
    await expect(shortcuts).toHaveCount(0);
  }
});

test('Single-key shortcuts can be turned off', async ({ page }) => {
  await page.goto('/#/alerts');
  await expect(page.getByRole('table')).toBeVisible();
  await page.keyboard.press('?');
  await page.getByLabel('Use single-key shortcuts').uncheck();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.keyboard.press('1');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alert queue');
});

test('Changes are still there after the page is reloaded', async ({ page }) => {
  await page.goto('/#/alerts/ALT-10437');
  await page.getByLabel('Add a note').fill('Kept after a reload.');
  await page.getByRole('button', { name: 'Save note' }).click();
  await expect(page.getByText('Note saved.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Kept after a reload.')).toBeVisible();
});

test('An address that does not exist explains itself', async ({ page }) => {
  await page.goto('/#/alerts/ALT-99999');
  await expect(page.getByText('This alert does not exist')).toBeVisible();
  await page.goto('/#/nowhere');
  await expect(page.getByText('There is nothing at this address')).toBeVisible();
});

test('The queue starts without filters, and "Clear filters" is only offered while one is on', async ({ page }) => {
  await page.goto('/#/alerts');
  const clear = page.getByRole('button', { name: 'Clear filters' });
  const filterButtons = page.getByRole('search').locator('[aria-pressed="true"]');
  await expect(page.getByText('500 alerts in this view')).toBeVisible();
  await expect(filterButtons).toHaveCount(0);
  await expect(clear).toBeHidden();
  // Closed alerts are listed, but after the ones that still need work.
  await expect(page.getByRole('row').filter({ hasText: 'Closed' })).toHaveCount(0);

  for (const name of ['High', 'New']) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(clear).toBeVisible();
    await clear.click();
    await expect(page.getByText('500 alerts in this view')).toBeVisible();
    await expect(filterButtons).toHaveCount(0);
    await expect(clear).toBeHidden();
  }
});

test('Dashboard links show only the open alerts that were counted', async ({ page }) => {
  await page.goto('/#/dashboard');
  await page.getByRole('link', { name: 'See the queue' }).click();
  await expect(page.getByText('120 alerts in this view')).toBeVisible();
  await expect(page.getByRole('button', { name: 'In progress', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('a double click saves only once', async ({ page }) => {
  await page.goto('/#/cases');
  await expect(page.getByText('CASE-201')).toBeVisible();
  const caseCount = await page.getByRole('row').count();

  await openInPage(page, '/alerts/ALT-10442');
  await page.getByRole('button', { name: /^Add to case/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Open case' }).dblclick();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.getByRole('button', { name: /^Close alert/ }).click();
  await page.keyboard.press('1');
  await page.getByLabel('Reason (optional)').fill('Checked with the owner.');
  await page.getByRole('dialog').getByRole('button', { name: /^Close ALT/ }).dblclick();
  await expect(page.getByRole('button', { name: 'Reopen' })).toBeVisible();
  await expect(page.getByText('Checked with the owner.')).toHaveCount(1);

  await openInPage(page, '/cases');
  await expect(page.getByRole('row')).toHaveCount(caseCount + 1);
});

test('closing a window returns the keyboard to where it was', async ({ page }) => {
  await page.goto('/#/alerts');
  await expect(page.getByRole('table')).toBeVisible();
  const dialog = page.getByRole('dialog');
  const actions = page.getByRole('toolbar', { name: 'Actions for alerts' });
  for (const button of [
    actions.getByRole('button', { name: /^Close/ }),
    actions.getByRole('button', { name: /^Add to case/ }),
    page.getByRole('button', { name: /^Shortcuts/ }),
  ]) {
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(button).toBeFocused();
  }

  await page.keyboard.press('j');
  const row = page.locator('[data-alert-link]:focus');
  const id = (await row.getAttribute('data-alert-link'))!;
  await page.keyboard.press('c');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator(`[data-alert-link="${id}"]`)).toBeFocused();
});
