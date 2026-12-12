import { afterEach, describe, expect, it, vi } from 'vitest';

import { registerWebVitals, vitalBeaconUrl } from './webVitals';

import type { Metric } from 'web-vitals';

const observers = vi.hoisted(() => ({
  onCLS: vi.fn(),
  onFCP: vi.fn(),
  onINP: vi.fn(),
  onLCP: vi.fn(),
  onTTFB: vi.fn(),
}));
vi.mock('web-vitals/attribution', () => observers);

function location(search = ''): Location {
  return {
    href: `https://example.test/show/songs${search}`,
    origin: 'https://example.test',
    search,
  } as Location;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('field Web Vitals', () => {
  it('only accepts a configured same-origin HTTP endpoint with explicit opt-in', () => {
    expect(vitalBeaconUrl('/metrics', location())).toBeNull();
    expect(vitalBeaconUrl(undefined, location('?vitals=1'))).toBeNull();
    expect(vitalBeaconUrl('https://other.test/metrics', location('?vitals=1'))).toBeNull();
    expect(vitalBeaconUrl('javascript:alert(1)', location('?vitals=1'))).toBeNull();
    expect(vitalBeaconUrl('/metrics', location('?vitals=1'))).toBe('https://example.test/metrics');
  });

  it('does not even schedule metrics without stats or beacon consent', () => {
    const idle = vi.fn();
    vi.stubGlobal('window', { location: location(), requestIdleCallback: idle });
    vi.stubEnv('VITE_VITALS_BEACON_URL', '/metrics');
    registerWebVitals();
    expect(idle).not.toHaveBeenCalled();
  });

  it('loads after idle and sends only the selected metric fields', async () => {
    let start: (() => void) | undefined;
    const beacon = vi.fn();
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    vi.stubEnv('VITE_VITALS_BEACON_URL', '/metrics');
    vi.stubGlobal('window', {
      location: location('?stats&vitals=1'),
      requestIdleCallback: (callback: () => void) => {
        start = callback;
      },
    });
    vi.stubGlobal('navigator', { sendBeacon: beacon });
    registerWebVitals();
    expect(observers.onLCP).not.toHaveBeenCalled();
    expect(start).toBeDefined();
    start?.();
    await vi.dynamicImportSettled();
    expect(observers.onLCP).toHaveBeenCalledOnce();
    const report = observers.onLCP.mock.calls[0]?.[0] as (metric: Metric) => void;
    report({
      name: 'LCP',
      value: 100,
      delta: 100,
      rating: 'good',
      id: 'v1',
      navigationType: 'navigate',
      navigationId: 1,
      entries: [],
      attribution: {
        timeToFirstByte: 12,
        target: '#private-target',
        url: 'https://example.test/private',
      },
    } as Metric);
    expect(info).toHaveBeenCalledOnce();
    expect(beacon).toHaveBeenCalledWith(
      'https://example.test/metrics',
      JSON.stringify({
        name: 'LCP',
        value: 100,
        delta: 100,
        rating: 'good',
        id: 'v1',
        navigationType: 'navigate',
        attribution: { timeToFirstByte: 12 },
      }),
    );
    info.mockRestore();
  });
});
