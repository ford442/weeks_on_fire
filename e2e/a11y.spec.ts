import { execFileSync } from 'node:child_process';

import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * axe sweep over every crawlable URL. The list comes from the route table, so a new route is
 * covered the moment it has a table entry. Serious and critical violations fail the test.
 *
 * Local runs can narrow it: `A11Y_ROUTES='^/show/(songs|suggestions)' npm run test:e2e -- a11y`.
 */
const filter = process.env.A11Y_ROUTES ? new RegExp(process.env.A11Y_ROUTES) : undefined;
// The route table is loaded through tsx: it reads JSON modules that Playwright's loader rejects.
const allPaths = JSON.parse(
  execFileSync('npx', ['tsx', 'scripts/list-routes.ts'], { encoding: 'utf8' }),
) as string[];
const routes = allPaths.filter((path) => !filter || filter.test(path)).map((path) => ({ path }));

for (const route of routes) {
  test(`axe: ${route.path}`, async ({ page }) => {
    // Fade-ins are mid-transition when scanned, which reads as false contrast failures.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    // Relative to baseURL (which already carries the Pages base).
    await page.goto(route.path.replace(/^\//, ''));
    await page.waitForLoadState('networkidle');
    // Let lazy chunks mount (views, search index) before scanning.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    const blocking = violations.filter(
      (violation) => violation.impact === 'serious' || violation.impact === 'critical',
    );
    expect(
      blocking.map((violation) => ({
        rule: violation.id,
        impact: violation.impact,
        help: violation.help,
        targets: violation.nodes.slice(0, 5).map((node) => node.target.join(' ')),
      })),
    ).toEqual([]);
  });
}
