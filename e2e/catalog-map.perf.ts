import { expect, test } from '@playwright/test';

/**
 * Frame cadence of the catalog map while it is being driven: every frame zooms (a wheel event)
 * and moves the hover, so every frame re-eases emphasis and redraws all discs, links and labels.
 * Software GL at the harness's 1280x720, so a GPU laptop has headroom on top of this.
 *
 * The goal is 60 fps: the median interval says the map runs at that rate, and the count of dropped
 * frames says it stays there. A dropped frame is an interval over 1.5 x the median (a missed vsync).
 * The count is taken over ten seconds, so one hiccup on a shared runner is a small part of it.
 */
const BASE = 'http://127.0.0.1:4173/weeks_on_fire/';
const FRAMES = 600;
const MAX_DROPPED = FRAMES * 0.05;

for (const { name, query } of [
  { name: 'WebGL', query: '' },
  { name: '2D fallback', query: '?renderer=2d' },
]) {
  test(`catalog map holds 60 fps while zooming and hovering (${name})`, async ({
    browser,
  }, testInfo) => {
    test.setTimeout(60_000);
    const context = await browser.newContext({
      baseURL: BASE,
      viewport: { width: 1280, height: 720 },
      serviceWorkers: 'block',
    });
    try {
      const page = await context.newPage();
      await page.goto(`show/map${query}`);
      const frame = page.getByTestId('catalog-map-canvas');
      await expect(frame).not.toHaveAttribute('data-renderer', 'none');
      await page.locator('canvas[role=img]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(1000);
      const result = await page.evaluate(
        (count) =>
          new Promise<{ renderer: string; intervals: number[] }>((resolve) => {
            const canvas = document.querySelector<HTMLCanvasElement>('canvas[role=img]')!;
            const rect = canvas.getBoundingClientRect();
            const intervals: number[] = [];
            let last = 0;
            let n = 0;
            const tick = (now: number) => {
              if (last) intervals.push(now - last);
              last = now;
              n += 1;
              const x = rect.left + rect.width / 2 + Math.sin(n / 9) * 200;
              const y = rect.top + rect.height / 2 + Math.cos(n / 7) * 150;
              canvas.dispatchEvent(
                new WheelEvent('wheel', {
                  deltaY: n % 120 < 60 ? -12 : 12,
                  clientX: x,
                  clientY: y,
                  bubbles: true,
                  cancelable: true,
                }),
              );
              canvas.dispatchEvent(
                new PointerEvent('pointermove', {
                  clientX: x,
                  clientY: y,
                  pointerType: 'mouse',
                  bubbles: true,
                }),
              );
              if (intervals.length < count) requestAnimationFrame(tick);
              else
                resolve({
                  renderer: canvas.closest<HTMLElement>('[data-renderer]')!.dataset.renderer ?? '',
                  intervals,
                });
            };
            requestAnimationFrame(tick);
          }),
        FRAMES,
      );
      const sorted = [...result.intervals].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)]!;
      const p95 = sorted[Math.floor(sorted.length * 0.95)]!;
      const dropped = sorted.filter((interval) => interval > median * 1.5).length;
      const summary = { renderer: result.renderer, median, p95, max: sorted.at(-1), dropped };
      await testInfo.attach(`catalog-map-${result.renderer}-frames.json`, {
        body: JSON.stringify({ ...summary, intervals: result.intervals }, null, 2),
        contentType: 'application/json',
      });
      console.info(JSON.stringify(summary));
      // 60 Hz is 16.7 ms a frame. The median check is not optional: dropped frames are counted
      // against the median, so a map that ran at a steady 30 fps would drop none.
      expect(median, 'median frame interval (ms)').toBeLessThan(17.5);
      expect(dropped, `dropped frames out of ${FRAMES}`).toBeLessThanOrEqual(MAX_DROPPED);
    } finally {
      await context.close();
    }
  });
}
