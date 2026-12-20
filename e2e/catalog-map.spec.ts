import { expect, test, type Page } from '@playwright/test';

import { catalogGraph } from '../src/data/generated/catalog-graph';
import { catalogMap } from '../src/data/generated/catalog-map';

/**
 * The catalog map in a real browser: jsdom has no WebGL, so this is the only check that the
 * instanced shaders compile and that a click on a drawn disc selects its record. Software GL, the
 * same as the sequence frame harness.
 */

const HUB = 'episode:03';

/** Where a node sits on screen at the opening camera (`fitCamera` with its default padding). */
async function screenPoint(page: Page, key: string): Promise<{ x: number; y: number }> {
  const box = await page.locator('canvas[role=img]').boundingBox();
  if (!box) throw new Error('map canvas has no box');
  const node = catalogMap.nodes.find((entry) => entry.key === key);
  if (!node) throw new Error(`no ${key} in the catalog map`);
  const zoom = (Math.min(box.width, box.height) - 32) / (2 * catalogMap.extent);
  return { x: box.x + box.width / 2 + node.x * zoom, y: box.y + box.height / 2 + node.y * zoom };
}

async function openMap(page: Page, query = '') {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`show/map${query}`);
  const frame = page.getByTestId('catalog-map-canvas');
  await expect(frame).not.toHaveAttribute('data-renderer', 'none');
  await page.locator('canvas[role=img]').scrollIntoViewIfNeeded();
  return { frame, errors };
}

for (const { name, query, renderer } of [
  { name: 'WebGL2', query: '', renderer: 'webgl2' },
  { name: 'the 2D fallback', query: '?renderer=2d', renderer: '2d' },
]) {
  test(`catalog map draws with ${name} and a click on a disc selects it`, async ({ page }) => {
    const { frame, errors } = await openMap(page, query);
    await expect(frame).toHaveAttribute('data-renderer', renderer);

    const title = catalogGraph.nodes.find((node) => node.key === HUB)?.title ?? '';
    const point = await screenPoint(page, HUB);
    await page.mouse.click(point.x, point.y);
    await expect(page).toHaveURL(/[?&]node=episode%3A03/);
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();

    // Escape on the focused canvas lets go of it again.
    await page.locator('canvas[role=img]').focus();
    await page.keyboard.press('Escape');
    await expect(page).not.toHaveURL(/node=/);
    expect(errors).toEqual([]);
  });
}

test('catalog map list view carries the same filters as the map', async ({ page }) => {
  await page.goto('show/map?view=list&kind=character');
  const list = page.getByTestId('catalog-map-list');
  await expect(list.getByRole('heading', { level: 2 })).toHaveText([/^Characters/]);
  await list.getByRole('button', { name: 'Show on map: Rubella Vale' }).click();
  await expect(page).toHaveURL(/node=character%3Arubella/);
  await expect(page.getByTestId('catalog-map-canvas')).toHaveAttribute('data-renderer', 'webgl2');
});
