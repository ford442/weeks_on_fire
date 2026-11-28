// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { installFrameDriver, type FrameDriver } from '../test/frameDriver';
import { FakeIntersectionObserver, FakeResizeObserver, installObservers } from '../test/observers';

import { backingSizeFor, CanvasStage, type StageHandlers, type StageSize } from './canvasStage';

describe('backingSizeFor', () => {
  it('multiplies the logical size by the device-pixel ratio', () => {
    expect(backingSizeFor({ width: 300, height: 150 }, 1.5)).toMatchObject({
      dpr: 1.5,
      width: 450,
      height: 225,
    });
  });

  it('caps the ratio at 2', () => {
    expect(backingSizeFor({ width: 300, height: 150 }, 3)).toMatchObject({
      dpr: 2,
      width: 600,
      height: 300,
    });
  });

  it('takes the exact device-pixel box while the ratio is under the cap', () => {
    // 150% zoom: 333.33 css px is 500 device pixels, which flooring would turn into 499.
    const css = { width: 1000 / 3, height: 100 };
    expect(backingSizeFor(css, 1.5, 2, { width: 500, height: 150 })).toMatchObject({
      width: 500,
      height: 150,
    });
    expect(backingSizeFor(css, 1.5)).toMatchObject({ width: 500, height: 150 });
  });

  it('ignores the device-pixel box above the cap, so a 3x screen does not draw at 3x', () => {
    expect(
      backingSizeFor({ width: 100, height: 50 }, 3, 2, { width: 300, height: 150 }),
    ).toMatchObject({
      width: 200,
      height: 100,
    });
  });

  it('never returns an empty buffer', () => {
    expect(backingSizeFor({ width: 0, height: 0 }, 1)).toMatchObject({ width: 1, height: 1 });
  });
});

/** A `matchMedia` whose queries can be flipped by the test. */
function installMatchMedia() {
  const lists = new Map<string, { matches: boolean; listeners: Set<() => void> }>();
  const get = (query: string) => {
    let entry = lists.get(query);
    if (!entry) {
      entry = { matches: false, listeners: new Set() };
      lists.set(query, entry);
    }
    return entry;
  };
  window.matchMedia = (query: string) => {
    const entry = get(query);
    return {
      get matches() {
        return entry.matches;
      },
      media: query,
      addEventListener: (_type: string, listener: () => void) => entry.listeners.add(listener),
      removeEventListener: (_type: string, listener: () => void) =>
        entry.listeners.delete(listener),
    } as unknown as MediaQueryList;
  };
  return {
    set(query: string, matches: boolean) {
      const entry = get(query);
      entry.matches = matches;
      for (const listener of [...entry.listeners]) listener();
    },
    listenerCount: (query: string) => get(query).listeners.size,
  };
}

function setHidden(hidden: boolean) {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('CanvasStage', () => {
  let driver: FrameDriver;
  let media: ReturnType<typeof installMatchMedia>;
  let canvas: HTMLCanvasElement;
  let stages: CanvasStage[];
  let draws: number;
  let stepCount: number;

  const handlers = (extra: Partial<StageHandlers> = {}): StageHandlers => ({
    step: () => {
      stepCount += 1;
    },
    draw: () => {
      draws += 1;
    },
    ...extra,
  });

  const create = (config: ConstructorParameters<typeof CanvasStage>[1] = {}) => {
    const stage = new CanvasStage(canvas, config);
    stages.push(stage);
    return stage;
  };

  beforeEach(() => {
    driver = installFrameDriver();
    media = installMatchMedia();
    installObservers();
    canvas = document.createElement('canvas');
    document.body.append(canvas);
    stages = [];
    draws = 0;
    stepCount = 0;
  });

  afterEach(() => {
    for (const stage of stages) stage.dispose();
    setHidden(false);
    canvas.remove();
    driver.uninstall();
    vi.restoreAllMocks();
  });

  it('runs the same number of steps over 2 s at 60, 120 and 144 Hz, and draws every frame', () => {
    const counts: number[] = [];
    for (const hz of [60, 120, 144]) {
      stepCount = 0;
      draws = 0;
      const stage = create({ logicalSize: { width: 720, height: 440 } });
      stage.start(handlers());
      const frames = driver.run(hz, 2000);
      counts.push(stepCount);
      expect(draws).toBe(frames);
      stage.dispose();
    }
    expect(counts).toEqual([120, 120, 120]);
  });

  it('sizes a fixed logical stage from the capped device-pixel ratio', () => {
    vi.spyOn(window, 'devicePixelRatio', 'get').mockReturnValue(3);
    const stage = create({ logicalSize: { width: 720, height: 440 } });
    expect(stage.size).toMatchObject({
      cssWidth: 720,
      cssHeight: 440,
      dpr: 2,
      width: 1440,
      height: 880,
    });
    expect(canvas.width).toBe(1440);
    expect(canvas.height).toBe(880);
  });

  it('leaves the drawing buffer alone when something else owns it', () => {
    canvas.width = 11;
    canvas.height = 7;
    create({ applyBacking: false, logicalSize: { width: 720, height: 440 } });
    expect([canvas.width, canvas.height]).toEqual([11, 7]);
  });

  it('stops scheduling frames once animate() says no, and a request draws one more', () => {
    let alive = true;
    const stage = create();
    stage.start(handlers({ animate: () => alive }));
    driver.run(60, 100);
    alive = false;
    driver.run(60, 100);
    expect(driver.pending).toBe(0);
    const before = draws;

    stage.request();
    expect(driver.pending).toBe(1);
    driver.run(60, 0);
    expect(draws).toBe(before + 1);
    expect(driver.pending).toBe(0);
  });

  it('does not play a stopped span back as steps', () => {
    let alive = true;
    const stage = create();
    stage.start(handlers({ animate: () => alive }));
    driver.run(60, 200);
    alive = false;
    driver.run(60, 50, 200);
    stepCount = 0;
    stage.request();
    driver.run(60, 0, 60_000);
    expect(stepCount).toBe(0);
  });

  describe('visibility', () => {
    it('schedules no frames while the tab is hidden, and resumes without a burst of steps', () => {
      const changes: boolean[] = [];
      const stage = create();
      stage.start(handlers({ onSuspendChange: (suspended) => changes.push(suspended) }));
      driver.run(60, 200);

      setHidden(true);
      expect(stage.suspended).toBe(true);
      expect(driver.pending).toBe(0);

      setHidden(false);
      expect(changes).toEqual([true, false]);
      stepCount = 0;
      driver.run(60, 0, 600_000);
      expect(stepCount).toBe(0);
      expect(driver.pending).toBe(1);
    });

    it('does not start at all in a hidden tab', () => {
      setHidden(true);
      const stage = create();
      stage.start(handlers());
      expect(driver.pending).toBe(0);
      setHidden(false);
      expect(driver.pending).toBe(1);
    });
  });

  describe('offscreen', () => {
    const observer = () => FakeIntersectionObserver.instances.at(-1)!;

    it('schedules no frames while the canvas is scrolled out of view', () => {
      const stage = create();
      stage.start(handlers());
      driver.run(60, 100);

      observer().report(false);
      expect(stage.suspended).toBe(true);
      expect(driver.pending).toBe(0);
      const before = draws;
      driver.run(60, 1000);
      expect(draws).toBe(before);

      observer().report(true);
      expect(driver.pending).toBe(1);
    });

    it('keeps running offscreen while pauseOffscreen() is false (a take is being recorded)', () => {
      let mayPause = true;
      const stage = create();
      stage.start(handlers({ pauseOffscreen: () => mayPause }));
      observer().report(false);
      expect(stage.suspended).toBe(true);

      // The take starts while the canvas is offscreen: the loop must come back.
      mayPause = false;
      stage.evaluate();
      expect(stage.suspended).toBe(false);
      expect(driver.pending).toBe(1);

      // And a scroll away during the take does not stop it.
      observer().report(true);
      observer().report(false);
      expect(stage.suspended).toBe(false);
      expect(driver.pending).toBe(1);
    });

    it('treats a browser without IntersectionObserver as always on screen', () => {
      vi.stubGlobal('IntersectionObserver', undefined);
      const stage = create();
      stage.start(handlers());
      expect(stage.suspended).toBe(false);
    });
  });

  describe('resizing', () => {
    const resizeObserver = () => FakeResizeObserver.instances.at(-1)!;

    it('redraws an idle stage at the new size after a container-only resize', () => {
      const sizes: StageSize[] = [];
      vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(300);
      vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(150);
      const drawnAt: StageSize[] = [];
      const stage = create();
      stage.start({
        draw: ({ size }) => drawnAt.push(size),
        animate: () => false,
        onResize: (size) => sizes.push(size),
      });
      driver.run(60, 0);
      expect(driver.pending).toBe(0);
      expect(drawnAt.at(-1)).toMatchObject({ cssWidth: 300, width: 300 });

      // No window resize: only the element's box changed.
      resizeObserver().report({ width: 500, height: 250 });
      expect(sizes.at(-1)).toMatchObject({
        cssWidth: 500,
        cssHeight: 250,
        width: 500,
        height: 250,
      });
      expect(canvas.width).toBe(500);
      expect(driver.pending).toBe(1);
      driver.run(60, 0);
      expect(drawnAt.at(-1)).toMatchObject({ cssWidth: 500, width: 500 });
    });

    it('uses the device-pixel box when the browser reports one', () => {
      vi.spyOn(window, 'devicePixelRatio', 'get').mockReturnValue(1.5);
      const stage = create();
      stage.start(handlers());
      resizeObserver().report({ width: 1000 / 3, height: 100 }, { width: 500, height: 150 });
      expect(stage.size).toMatchObject({ width: 500, height: 150, dpr: 1.5 });
    });

    it('can follow the layout size rounded like clientWidth, ignoring the device-pixel box', () => {
      const stage = create({ devicePixelBox: false });
      stage.start(handlers());
      // Layout 376 x 211.5 css px: clientHeight says 212, the snapped device box says 211.
      resizeObserver().report({ width: 376, height: 211.5 }, { width: 376, height: 211 });
      expect(stage.size).toMatchObject({ cssWidth: 376, cssHeight: 212, width: 376, height: 212 });
    });

    it('does nothing when the observer reports the size it already has', () => {
      const onResize = vi.fn();
      const stage = create();
      stage.start(handlers({ onResize }));
      resizeObserver().report({ width: 400, height: 200 });
      resizeObserver().report({ width: 400, height: 200 });
      expect(onResize).toHaveBeenCalledTimes(1);
      expect(stage.size.cssWidth).toBe(400);
    });

    it('does not redraw a suspended stage, but draws the new size on return', () => {
      const stage = create();
      stage.start(handlers({ animate: () => false }));
      driver.run(60, 0);
      FakeIntersectionObserver.instances.at(-1)!.report(false);
      resizeObserver().report({ width: 640, height: 360 });
      expect(driver.pending).toBe(0);
      FakeIntersectionObserver.instances.at(-1)!.report(true);
      expect(driver.pending).toBe(1);
      expect(stage.size.cssWidth).toBe(640);
    });

    it('falls back to the window resize event without a ResizeObserver', () => {
      vi.stubGlobal('ResizeObserver', undefined);
      const clientWidth = vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(200);
      vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(100);
      const stage = create();
      stage.start(handlers({ animate: () => false }));
      clientWidth.mockReturnValue(320);
      window.dispatchEvent(new Event('resize'));
      expect(stage.size.cssWidth).toBe(320);
    });

    it('re-measures when the display density changes, and watches the new density', () => {
      let ratio = 1;
      vi.spyOn(window, 'devicePixelRatio', 'get').mockImplementation(() => ratio);
      const stage = create({ logicalSize: { width: 100, height: 50 } });
      stage.start(handlers());
      expect(stage.size).toMatchObject({ dpr: 1, width: 100 });
      expect(media.listenerCount('(resolution: 1dppx)')).toBe(1);

      ratio = 2;
      media.set('(resolution: 1dppx)', false);
      expect(stage.size).toMatchObject({ dpr: 2, width: 200, height: 100 });
      expect(canvas.width).toBe(200);
      expect(media.listenerCount('(resolution: 1dppx)')).toBe(0);
      expect(media.listenerCount('(resolution: 2dppx)')).toBe(1);
    });
  });

  describe('reduced motion', () => {
    const QUERY = '(prefers-reduced-motion: reduce)';

    it('reports the preference and its changes', () => {
      media.set(QUERY, true);
      const seen: boolean[] = [];
      const stage = create();
      stage.start(handlers({ onReducedMotionChange: (reduced) => seen.push(reduced) }));
      expect(stage.reducedMotion).toBe(true);
      media.set(QUERY, false);
      expect(stage.reducedMotion).toBe(false);
      expect(seen).toEqual([false]);
    });

    it('redraws once when the preference flips, even if the loop was stopped', () => {
      const stage = create();
      stage.start(handlers({ animate: () => !stage.reducedMotion }));
      media.set(QUERY, true);
      driver.run(60, 100);
      expect(driver.pending).toBe(0);
      const before = draws;
      media.set(QUERY, false);
      expect(driver.pending).toBe(1);
      driver.run(60, 0);
      expect(draws).toBe(before + 1);
    });
  });

  it('disposes cleanly: no frames, no listeners', () => {
    const stage = create();
    stage.start(handlers());
    stage.dispose();
    expect(driver.pending).toBe(0);
    setHidden(true);
    setHidden(false);
    expect(driver.pending).toBe(0);
    expect(media.listenerCount('(prefers-reduced-motion: reduce)')).toBe(0);
  });
});
