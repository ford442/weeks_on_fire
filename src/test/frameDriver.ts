import { vi } from 'vitest';

/**
 * A manual `requestAnimationFrame` for tests: frames run only when the test says so, at the
 * display rate the test picks, so a game can be played for 2 s on a 60, 120 or 144 Hz screen
 * without waiting for it or depending on a timer's granularity.
 */
export interface FrameDriver {
  /** Frames queued right now. */
  readonly pending: number;
  /** Runs frames at `hz` for `ms` of display time, the first at t = `startMs`. Returns frames run. */
  run(hz: number, ms: number, startMs?: number): number;
  uninstall(): void;
}

export function installFrameDriver(): FrameDriver {
  const queue = new Map<number, FrameRequestCallback>();
  let nextId = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    nextId += 1;
    queue.set(nextId, callback);
    return nextId;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    queue.delete(id);
  });

  return {
    get pending() {
      return queue.size;
    },
    run(hz, ms, startMs = 0) {
      const frames = Math.round((ms * hz) / 1000);
      let ran = 0;
      for (let k = 0; k <= frames; k += 1) {
        const due = [...queue.entries()];
        queue.clear();
        for (const [, callback] of due) callback(startMs + (k * 1000) / hz);
        ran += due.length;
      }
      return ran;
    },
    uninstall() {
      vi.unstubAllGlobals();
    },
  };
}

/** mulberry32: a small seeded generator, so a game can be replayed exactly. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
