import { expect, test } from '@playwright/test';

import budgets from '../perf-budgets.json' with { type: 'json' };

const BASE = 'http://127.0.0.1:4173/weeks_on_fire/';
const RUNS = 3;

declare global {
  interface Window {
    perfMeasure: {
      eventSupported: boolean;
      longTaskSupported: boolean;
      since: number;
      events: Array<{ id: number; duration: number }>;
      longTasks: number[];
    };
  }
}

for (const route of [
  { name: 'Songs', path: 'show/songs', ready: 'Search songs, genres, tags...' },
  { name: 'Gallery', path: 'show/archive', ready: 'Search prompts, scenes, tags...' },
  { name: 'Suggestions', path: 'show/suggestions', ready: 'Search titles, songs, tags...' },
  {
    name: 'Suggestions list',
    path: 'show/suggestions?view=list',
    ready: 'Search titles, songs, tags...',
  },
]) {
  test(`${route.name} interaction budgets (4x CPU)`, async ({ browser }, testInfo) => {
    test.setTimeout(120_000);
    const runs: Array<{
      searchInteractions: number[];
      filterInteractions: number[];
      longTasks: number[];
      belowThreshold: number;
      eventSupported: boolean;
      longTaskSupported: boolean;
    }> = [];
    for (let i = 0; i < RUNS; i++) {
      const context = await browser.newContext({
        baseURL: BASE,
        viewport: { width: 1280, height: 720 },
        serviceWorkers: 'block',
      });
      try {
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
        await page.addInitScript(() => {
          window.perfMeasure = {
            eventSupported: PerformanceObserver.supportedEntryTypes.includes('event'),
            longTaskSupported: PerformanceObserver.supportedEntryTypes.includes('longtask'),
            since: Number.POSITIVE_INFINITY,
            events: [],
            longTasks: [],
          };
          if (window.perfMeasure.eventSupported) {
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries() as PerformanceEventTiming[]) {
                if (entry.interactionId && entry.startTime >= window.perfMeasure.since) {
                  window.perfMeasure.events.push({
                    id: entry.interactionId,
                    duration: entry.duration,
                  });
                }
              }
            }).observe({
              type: 'event',
              buffered: true,
              durationThreshold: 16,
            } as PerformanceObserverInit);
          }
          if (window.perfMeasure.longTaskSupported) {
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) {
                if (entry.startTime >= window.perfMeasure.since)
                  window.perfMeasure.longTasks.push(entry.duration);
              }
            }).observe({ type: 'longtask', buffered: true });
          }
        });
        await page.goto(route.path, { waitUntil: 'load' });
        await expect(page.getByPlaceholder(route.ready)).toBeVisible();
        // Let startup settle before measuring the filter interactions.
        await page.waitForTimeout(3000);
        await page.evaluate(() => {
          const button = document.createElement('button');
          button.id = 'perf-observer-calibration';
          button.textContent = 'Calibrate';
          button.style.cssText = 'position:fixed;top:0;left:0;z-index:2147483647';
          button.addEventListener('click', () => {
            const start = performance.now();
            while (performance.now() - start < 120) {
              // Deliberately slow, only to verify both observers.
            }
          });
          document.body.append(button);
          window.perfMeasure.since = performance.now();
        });
        await page.locator('#perf-observer-calibration').click();
        await page.waitForTimeout(300);
        const calibration = await page.evaluate(() => {
          document.getElementById('perf-observer-calibration')?.remove();
          return {
            events: window.perfMeasure.events,
            longTasks: window.perfMeasure.longTasks,
          };
        });
        expect(
          calibration.events.some((event) => event.duration >= 80),
          'Event Timing calibration',
        ).toBe(true);
        expect(
          calibration.longTasks.some((duration) => duration >= 50),
          'Long Tasks calibration',
        ).toBe(true);
        const searchInteractions: number[] = [];
        const filterInteractions: number[] = [];
        const longTasks: number[] = [];
        let belowThreshold = 0;
        const input = page.getByPlaceholder(route.ready);
        const filter = page
          .locator('label')
          .filter({ has: page.locator('span.sr-only', { hasText: /^Status$/ }) })
          .locator('select');
        for (let j = 0; j < 24; j++) {
          if (j === 0) await input.focus();
          if (j === 12) await filter.focus();
          const before = j < 12 ? await input.inputValue() : await filter.inputValue();
          await page.evaluate(() => {
            window.perfMeasure.events = [];
            window.perfMeasure.longTasks = [];
            window.perfMeasure.since = performance.now();
          });
          if (j < 12) {
            await input.press(j % 2 === 0 ? 'a' : 'Backspace');
          } else {
            await filter.press(j % 2 === 0 ? 'ArrowDown' : 'ArrowUp');
          }
          if (j < 12) await expect(input).not.toHaveValue(before);
          else await expect(filter).not.toHaveValue(before);
          await page.waitForTimeout(300);
          const sample = await page.evaluate(() => ({
            events: window.perfMeasure.events,
            longTasks: window.perfMeasure.longTasks,
          }));
          const grouped = new Map<number, number>();
          for (const event of sample.events) {
            grouped.set(event.id, Math.max(grouped.get(event.id) ?? 0, event.duration));
          }
          if (!grouped.size) belowThreshold++;
          (j < 12 ? searchInteractions : filterInteractions).push(
            grouped.size ? Math.max(...grouped.values()) : 16,
          );
          longTasks.push(...sample.longTasks);
        }
        const support = await page.evaluate(() => ({
          eventSupported: window.perfMeasure.eventSupported,
          longTaskSupported: window.perfMeasure.longTaskSupported,
        }));
        runs.push({
          ...support,
          searchInteractions,
          filterInteractions,
          longTasks,
          belowThreshold,
        });
      } finally {
        await context.close();
      }
    }

    const searchInteractions = runs.flatMap((run) => run.searchInteractions);
    const filterInteractions = runs.flatMap((run) => run.filterInteractions);
    const interactions = [...searchInteractions, ...filterInteractions].sort((a, b) => a - b);
    const interactionP75 = interactions[Math.ceil(interactions.length * 0.75) - 1];
    const maxLongTask = Math.max(0, ...runs.flatMap((run) => run.longTasks));
    const result = {
      route: route.name,
      runs,
      interactionP75,
      maxLongTask,
      budgets,
    };
    await testInfo.attach(`${route.name.toLowerCase()}-performance.json`, {
      body: JSON.stringify(result, null, 2),
      contentType: 'application/json',
    });
    console.info(JSON.stringify(result));
    expect(
      runs.every((run) => run.eventSupported && run.longTaskSupported),
      'Event Timing and Long Tasks must be supported',
    ).toBe(true);
    expect(interactionP75 ?? Number.POSITIVE_INFINITY, 'filter interaction p75 (ms)').toBeLessThan(
      budgets.interactionP75Ms,
    );
    expect(maxLongTask, 'longest filter long task (ms)').toBeLessThanOrEqual(budgets.maxLongTaskMs);
  });
}
