import type { Metric } from 'web-vitals';

const safeTimingFields = [
  'inputDelay',
  'processingDuration',
  'presentationDelay',
  'timeToFirstByte',
  'resourceLoadDelay',
  'resourceLoadDuration',
  'elementRenderDelay',
] as const;

export function safeAttribution(metric: Metric): Record<string, number> | undefined {
  if (!('attribution' in metric) || !metric.attribution || typeof metric.attribution !== 'object') {
    return undefined;
  }
  const source = metric.attribution as Record<string, unknown>;
  const timings: Record<string, number> = {};
  for (const field of safeTimingFields) {
    const value = source[field];
    if (typeof value === 'number' && Number.isFinite(value)) timings[field] = value;
  }
  return Object.keys(timings).length ? timings : undefined;
}

export function vitalBeaconUrl(configured: string | undefined, location: Location): string | null {
  if (!configured || new URLSearchParams(location.search).get('vitals') !== '1') return null;
  try {
    const url = new URL(configured, location.href);
    return url.origin === location.origin && /^https?:$/.test(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function registerWebVitals(): void {
  const stats = new URLSearchParams(window.location.search).has('stats');
  const endpoint = vitalBeaconUrl(import.meta.env.VITE_VITALS_BEACON_URL, window.location);
  if (!stats && !endpoint) return;

  const start = () => {
    void import('web-vitals/attribution')
      .then(({ onCLS, onFCP, onINP, onLCP, onTTFB }) => {
        const report = (raw: Metric) => {
          const { name, value, delta, rating, id, navigationType } = raw;
          const metric = {
            name,
            value,
            delta,
            rating,
            id,
            navigationType,
            attribution: safeAttribution(raw),
          };
          if (stats) console.info('[web-vitals]', metric);
          if (endpoint && typeof navigator.sendBeacon === 'function') {
            navigator.sendBeacon(endpoint, JSON.stringify(metric));
          }
        };
        onCLS(report);
        onFCP(report);
        onINP(report);
        onLCP(report);
        onTTFB(report);
      })
      .catch(() => {
        if (stats) console.warn('[web-vitals] Could not load metrics');
      });
  };

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(start, { timeout: 3000 });
  } else {
    setTimeout(start, 1);
  }
}
