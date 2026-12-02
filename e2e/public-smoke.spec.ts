import { expect, test } from '@playwright/test';

const pages = [
  { name: 'Listen', path: 'listen', landmark: 'Now playing' },
  { name: 'Recipes', path: 'recipes', heading: 'Lillith’s Recipes' },
  { name: 'Errands', path: 'errands', heading: 'Errands' },
  { name: 'laser snakes', path: './', heading: 'Weeks of Fire' },
] as const;

for (const publicPage of pages) {
  test(`${publicPage.name} loads without browser errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => errors.push(`page: ${error.message}`));

    const response = await page.goto(publicPage.path);
    expect(response?.ok()).toBe(true);
    if ('landmark' in publicPage) {
      await expect(page.getByRole('region', { name: publicPage.landmark })).toBeVisible();
    } else {
      await expect(page.getByRole('heading', { name: publicPage.heading, level: 1 })).toBeVisible();
    }
    if (publicPage.name === 'laser snakes') {
      await expect(page.locator('canvas[aria-hidden="true"]')).toBeAttached();
    } else if (publicPage.name === 'Recipes' || publicPage.name === 'Errands') {
      await expect(page.locator('canvas')).toBeVisible();
    }
    await page.waitForLoadState('networkidle');
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    expect(errors).toEqual([]);
  });
}
