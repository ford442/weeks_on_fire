import { afterEach, describe, expect, it, vi } from 'vitest';

import { stillTransitionName, viewTransitionsEnabled, withViewTransition } from './viewTransition';

function stubMotion(reduced: boolean) {
  vi.stubGlobal('window', { matchMedia: () => ({ matches: reduced }) });
}

describe('viewTransition', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('runs the update directly without the API', () => {
    vi.stubGlobal('document', {});
    stubMotion(false);
    const update = vi.fn();
    expect(viewTransitionsEnabled()).toBe(false);
    withViewTransition(update);
    expect(update).toHaveBeenCalledOnce();
  });

  it('skips the transition under reduced motion', () => {
    const start = vi.fn();
    vi.stubGlobal('document', { startViewTransition: start });
    stubMotion(true);
    const update = vi.fn();
    withViewTransition(update);
    expect(start).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledOnce();
  });

  it('wraps the update in startViewTransition when allowed', () => {
    const start = vi.fn((callback: () => void) => callback());
    vi.stubGlobal('document', { startViewTransition: start });
    stubMotion(false);
    const update = vi.fn();
    withViewTransition(update);
    expect(start).toHaveBeenCalledOnce();
    expect(update).toHaveBeenCalledOnce();
  });

  it('makes a CSS-safe name', () => {
    expect(stillTransitionName('ep 03/image.jpg')).toBe('still-ep-03-image-jpg');
  });
});
