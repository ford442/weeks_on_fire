import { afterEach, describe, expect, it, vi } from 'vitest';

import { registerPreloadRecovery } from './preloadRecovery';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('preload recovery', () => {
  it('reloads once per app version and allows a failed retry to surface', () => {
    const target = new EventTarget();
    const reload = vi.fn();
    const values = new Map<string, string>();
    vi.stubGlobal('window', Object.assign(target, { location: { reload } }));
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    });
    registerPreloadRecovery();

    const first = new Event('vite:preloadError', { cancelable: true });
    target.dispatchEvent(first);
    expect(first.defaultPrevented).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);

    const retry = new Event('vite:preloadError', { cancelable: true });
    target.dispatchEvent(retry);
    expect(retry.defaultPrevented).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);

    expect([...values.keys()][0]).toMatch(/^wof:preload-reload:/);
  });

  it('does not reload when session storage is unavailable', () => {
    const target = new EventTarget();
    const reload = vi.fn();
    vi.stubGlobal('window', Object.assign(target, { location: { reload } }));
    vi.stubGlobal('sessionStorage', {
      getItem: () => {
        throw new Error('Storage unavailable');
      },
    });
    registerPreloadRecovery();
    const event = new Event('vite:preloadError', { cancelable: true });
    target.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });
});
