/**
 * Quality tiers for the 3D Sequences engine.
 *
 * Replaces the single coarse-pointer signal with a measured, reported tier.
 * Pure data; the caller decides how to apply it (context attributes, FBO samples, shader precision, etc.).
 */

export type QualityTier = 'low' | 'medium' | 'high';

export interface QualitySettings {
  msaa: number; // 0 = off, 2 or 4 samples
  maxDpr: number;
  resolutionScale: number; // 1 = native, <1 = downscale
  highp: boolean;
  dither: boolean;
  ghostMsaaSamples: number;
}

export const TIER_SETTINGS: Record<QualityTier, QualitySettings> = {
  low: {
    msaa: 0,
    maxDpr: 1,
    resolutionScale: 0.7,
    highp: false,
    dither: false,
    ghostMsaaSamples: 0,
  },
  medium: {
    msaa: 2,
    maxDpr: 1.5,
    resolutionScale: 0.85,
    highp: false,
    dither: true,
    ghostMsaaSamples: 2,
  },
  high: {
    msaa: 4,
    maxDpr: 2,
    resolutionScale: 1,
    highp: true,
    dither: true,
    ghostMsaaSamples: 4,
  },
};

/** Device signals used to pick a starting tier. */
export interface DeviceSignals {
  maxSamples: number;
  hasHighp: boolean;
  renderer?: string; // from WEBGL_debug_renderer_info
  deviceMemory?: number;
  hardwareConcurrency?: number;
  coarsePointer: boolean;
}

const SOFTWARE_RENDERERS = /swiftshader|llvmpipe|softpipe|virgl/i;

export function detectTier(signals: DeviceSignals): QualityTier {
  if (SOFTWARE_RENDERERS.test(signals.renderer ?? '')) return 'low';
  if (signals.deviceMemory !== undefined && signals.deviceMemory <= 2) return 'low';
  if (signals.hardwareConcurrency !== undefined && signals.hardwareConcurrency <= 2) return 'low';

  const capable = signals.maxSamples >= 4 && signals.hasHighp && !signals.coarsePointer;
  if (capable) return 'high';
  if (signals.maxSamples >= 2 || signals.hasHighp) return 'medium';
  return 'low';
}

export function settingsFor(tier: QualityTier): QualitySettings {
  return TIER_SETTINGS[tier];
}
