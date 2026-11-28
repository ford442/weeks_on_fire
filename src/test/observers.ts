import { vi } from 'vitest';

/** A `ResizeObserver` the test drives by hand. */
export class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  observed: Element[] = [];

  constructor(readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }

  observe(target: Element) {
    this.observed.push(target);
  }

  unobserve() {}

  disconnect() {
    this.observed = [];
  }

  /** What the browser reports after a layout change (optionally with the device-pixel box). */
  report(css: { width: number; height: number }, device?: { width: number; height: number }) {
    this.callback(
      [
        {
          contentRect: { width: css.width, height: css.height },
          contentBoxSize: [{ inlineSize: css.width, blockSize: css.height }],
          devicePixelContentBoxSize: device
            ? [{ inlineSize: device.width, blockSize: device.height }]
            : undefined,
        } as unknown as ResizeObserverEntry,
      ],
      this,
    );
  }
}

/** An `IntersectionObserver` the test drives by hand. */
export class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];

  constructor(readonly callback: IntersectionObserverCallback) {
    FakeIntersectionObserver.instances.push(this);
  }

  observe() {}

  unobserve() {}

  disconnect() {}

  takeRecords() {
    return [];
  }

  report(isIntersecting: boolean) {
    this.callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }
}

/** Installs both fakes as globals (undone by `vi.unstubAllGlobals`). */
export function installObservers() {
  FakeResizeObserver.instances = [];
  FakeIntersectionObserver.instances = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  return {
    /** The latest observer made, which is the one for the canvas most recently set up. */
    resize: () => FakeResizeObserver.instances.at(-1),
    intersection: () => FakeIntersectionObserver.instances.at(-1),
  };
}
