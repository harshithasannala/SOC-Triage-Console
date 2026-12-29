import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** Fails on any WCAG A or AA problem that axe can find, and names the elements. */
export async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const problems = violations.map((violation) => ({
    rule: violation.id,
    elements: violation.nodes.map((node) => node.html),
  }));
  expect(problems).toEqual([]);
}

export async function chooseScenario(page: Page, scenario: 'slow' | 'empty' | 'error') {
  await page.goto('/#/system');
  await page.getByLabel('Scenario', { exact: true }).selectOption(scenario);
  await expect(page.getByText('Test scenario is on')).toBeVisible();
}

/** Changes the address without reloading, because a reload would start the page's API again. */
export async function openInPage(page: Page, path: string) {
  await page.evaluate((hash) => {
    window.location.hash = hash;
  }, path);
}
