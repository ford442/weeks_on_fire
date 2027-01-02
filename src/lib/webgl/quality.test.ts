import { describe, expect, it } from 'vitest';
import { detectTier, settingsFor, type DeviceSignals } from './quality';

const base: DeviceSignals = {
  maxSamples: 4,
  hasHighp: true,
  coarsePointer: false,
};

describe('detectTier', () => {
  it('returns low for software renderers', () => {
    expect(detectTier({ ...base, renderer: 'SwiftShader' })).toBe('low');
    expect(detectTier({ ...base, renderer: 'llvmpipe' })).toBe('low');
  });

  it('returns low for low memory or few cores', () => {
    expect(detectTier({ ...base, deviceMemory: 2 })).toBe('low');
    expect(detectTier({ ...base, hardwareConcurrency: 2 })).toBe('low');
  });

  it('returns high for capable non-coarse devices', () => {
    expect(detectTier(base)).toBe('high');
  });

  it('returns medium for coarse pointer with samples', () => {
    expect(detectTier({ ...base, coarsePointer: true })).toBe('medium');
  });

  it('returns low when nothing is available', () => {
    expect(detectTier({ maxSamples: 0, hasHighp: false, coarsePointer: true })).toBe('low');
  });
});

describe('settingsFor', () => {
  it('gives high the full settings', () => {
    const s = settingsFor('high');
    expect(s.msaa).toBe(4);
    expect(s.highp).toBe(true);
    expect(s.dither).toBe(true);
  });
});
