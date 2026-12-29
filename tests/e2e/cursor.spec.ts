import { expect, test } from '@playwright/test';

const CLICKABLE = 'a, button, select, summary, label:has([type="checkbox"], [type="radio"]), [type="checkbox"], [type="radio"]';

/** Clickable parts without a hand cursor. A disabled button may show that it cannot be used. */
const withoutHand = (parts: Element[]) =>
  parts
    .filter((part) => part.checkVisibility() && !part.matches(':disabled'))
    .filter((part) => getComputedStyle(part).cursor !== 'pointer')
    .map((part) => `${part.tagName} ${part.getAttribute('aria-label') ?? part.textContent}`);

for (const path of ['dashboard', 'alerts', 'alerts/ALT-10442', 'cases', 'cases/CASE-202', 'system']) {
  test(`everything clickable shows a hand cursor on ${path}`, async ({ page }) => {
    await page.goto(`/#/${path}`);
    await expect(page.locator('main').locator('a:visible, button:visible').first()).toBeVisible();
    await expect(page.locator('[class*="skeleton"]')).toHaveCount(0);
    expect(await page.locator(CLICKABLE).evaluateAll(withoutHand)).toEqual([]);
  });
}

for (const key of ['e', 'c', '?']) {
  test(`everything clickable shows a hand cursor in the window of "${key}"`, async ({ page }) => {
    await page.goto('/#/alerts');
    await expect(page.getByRole('row').nth(1)).toBeVisible();
    await page.keyboard.press(key);
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await page.getByRole('dialog').locator(CLICKABLE).evaluateAll(withoutHand)).toEqual([]);
  });
}
