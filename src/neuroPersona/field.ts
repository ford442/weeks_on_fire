import {
  PERSONA_FIELD_DIM,
  PERSONA_MODULATORS,
  PERSONA_REGIONS,
  type BrainVizProfile,
  type NeuroPersona,
  type PersonaModulator,
  type PersonaVolume,
} from './schema';

/**
 * Pure, dependency-free derivations of a neuro-persona/1 record (docs/personality-tensors.md):
 * the brain_viz neuromodulator profile and the deterministic 32³ seed field. Every step is
 * specified in the doc so brain_viz and the_jokesters can port it and get the same bytes.
 */

type PresetProfile = Omit<BrainVizProfile, 'name' | 'retentionBias'>;

/** Copied from ford442/brain_viz src/neuromodulators.js (DEFAULT_PROFILES). */
export const BRAIN_VIZ_PRESETS: Readonly<Record<PersonaModulator | 'baseline', PresetProfile>> = {
  baseline: {
    color: '#ffffff',
    diffusionRate: 0.1,
    decayRate: 0.96,
    pulseSaturation: 1.0,
    trailLength: 1.0,
  },
  dopamine: {
    color: '#ffaa00',
    diffusionRate: 0.1,
    decayRate: 0.95,
    pulseSaturation: 1.2,
    trailLength: 1.5,
  },
  serotonin: {
    color: '#00aaff',
    diffusionRate: 0.15,
    decayRate: 0.98,
    pulseSaturation: 0.8,
    trailLength: 2.0,
  },
  acetylcholine: {
    color: '#ff00aa',
    diffusionRate: 0.05,
    decayRate: 0.92,
    pulseSaturation: 1.5,
    trailLength: 1.0,
  },
  gaba: {
    color: '#00ffaa',
    diffusionRate: 0.2,
    decayRate: 0.85,
    pulseSaturation: 0.5,
    trailLength: 0.5,
  },
};

const round4 = (value: number) => Math.round(value * 10_000) / 10_000;

function hexToRgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(rgb: readonly number[]): string {
  return `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;
}

/**
 * The record as a brain_viz profile: the four presets mixed by the modulator levels' ratios,
 * then pulse scaled by volatility and trails by recovery. Every value stays inside brain_viz's
 * panel ranges (pulse ≤ 3, trail ≤ 5) and the presets' decay / diffusion hull.
 */
export function brainVizProfile(persona: NeuroPersona): BrainVizProfile {
  const total = PERSONA_MODULATORS.reduce((sum, m) => sum + persona.neuromodulators[m], 0);
  const weights = PERSONA_MODULATORS.map((m) => ({
    preset: BRAIN_VIZ_PRESETS[total > 0 ? m : 'baseline'],
    w: total > 0 ? persona.neuromodulators[m] / total : 1 / PERSONA_MODULATORS.length,
  }));
  const mix = (key: 'diffusionRate' | 'decayRate' | 'pulseSaturation' | 'trailLength') =>
    weights.reduce((sum, { preset, w }) => sum + preset[key] * w, 0);
  const color = [0, 1, 2].map((i) =>
    weights.reduce((sum, { preset, w }) => sum + (hexToRgb(preset.color)[i] ?? 0) * w, 0),
  );
  const { volatility, recovery } = persona.dynamics;

  return {
    name: persona.name,
    color: rgbToHex(color),
    diffusionRate: round4(mix('diffusionRate')),
    decayRate: round4(mix('decayRate')),
    pulseSaturation: round4(mix('pulseSaturation') * (0.75 + 0.5 * volatility)),
    trailLength: round4(mix('trailLength') * (1.5 - recovery)),
    retentionBias: { ...persona.regions },
  };
}

/** mulberry32: the seeded uint32 generator the field draws from, one draw per voxel. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const fr = Math.fround;
/** brain_viz BRAIN_RANGE: the world half-extent of the field cube. */
const BRAIN_RANGE = fr(1.6);

/** brain_viz voxelToWorld (docs/tensor-physics.md §4.1), in float32. */
export function voxelToWorld(i: number, dim: number): number {
  return fr(fr(fr(i / dim) * 2 - 1) * BRAIN_RANGE);
}

/** brain_viz's procedural atlas (§3.1.1): 1 frontal, 2 occipital, 3 temporal, 4 parietal, 0 core. */
export function proceduralZone(wx: number, wy: number, wz: number): number {
  if (wz > fr(0.5)) return 1;
  if (wz < fr(-0.5)) return 2;
  if (Math.abs(wx) > fr(0.8)) return 3;
  if (wy > fr(0.6)) return 4;
  return 0;
}

/** The ellipsoid the field lives in; voxels outside are 0. Semi-axes x 1.25, y 1.15, z 1.5. */
function envelope(wx: number, wy: number, wz: number): number {
  return (wx / 1.25) ** 2 + (wy / 1.15) ** 2 + (wz / 1.5) ** 2;
}

/**
 * The seed field: dim³ activations in [0, 1], index z·dim² + y·dim + x. Each lobe starts at
 * 0.5 + 0.5·bias (the core at 0.5 + 0.25·mean bias), falls off toward the envelope, and gets
 * seeded noise scaled by volatility. Deterministic for a given record and dim.
 */
export function personaField(persona: NeuroPersona, dim = PERSONA_FIELD_DIM): Float32Array {
  const biases = PERSONA_REGIONS.map((region) => persona.regions[region]);
  const meanBias = biases.reduce((sum, b) => sum + b, 0) / biases.length;
  const zoneBase = [0.5 + 0.25 * meanBias, ...biases.map((b) => 0.5 + 0.5 * b)];
  const noise = 0.1 + 0.4 * persona.dynamics.volatility;
  const rand = mulberry32(persona.seed);
  const field = new Float32Array(dim * dim * dim);

  for (let z = 0; z < dim; z++) {
    const wz = voxelToWorld(z, dim);
    for (let y = 0; y < dim; y++) {
      const wy = voxelToWorld(y, dim);
      for (let x = 0; x < dim; x++) {
        const wx = voxelToWorld(x, dim);
        const r = rand();
        const e = envelope(wx, wy, wz);
        if (e > 1) continue;
        const base = (zoneBase[proceduralZone(wx, wy, wz)] ?? 0) * (1 - 0.35 * e);
        field[z * dim * dim + y * dim + x] = Math.min(1, Math.max(0, base + (r - 0.5) * noise));
      }
    }
  }
  return field;
}

/** Field → bytes: round(v · 255). */
export function quantizeField(field: Float32Array): Uint8Array {
  const bytes = new Uint8Array(field.length);
  for (let i = 0; i < field.length; i++) bytes[i] = Math.round((field[i] ?? 0) * 255);
  return bytes;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Plain base64 (no Buffer / btoa), so it runs the same in Node, a browser and a worker. */
export function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = ((bytes[i] ?? 0) << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    out += B64.charAt((n >> 18) & 63) + B64.charAt((n >> 12) & 63);
    out += i + 1 < bytes.length ? B64.charAt((n >> 6) & 63) : '=';
    out += i + 2 < bytes.length ? B64.charAt(n & 63) : '=';
  }
  return out;
}

export function personaVolume(persona: NeuroPersona, dim = PERSONA_FIELD_DIM): PersonaVolume {
  return {
    dim,
    encoding: 'u8-base64',
    data: bytesToBase64(quantizeField(personaField(persona, dim))),
  };
}

/** The authored fields only: drops the `$schema` editor hint and the derived `brainViz` / `volume`. */
export function authoredPersona(persona: NeuroPersona): NeuroPersona {
  const copy: NeuroPersona = { ...persona };
  delete copy.$schema;
  delete copy.brainViz;
  delete copy.volume;
  return copy;
}

/** The portable record: authored fields plus the derived brain_viz profile (and volume, if asked). */
export function exportPersona(
  persona: NeuroPersona,
  { withVolume = false }: { withVolume?: boolean } = {},
): NeuroPersona {
  return {
    ...authoredPersona(persona),
    brainViz: brainVizProfile(persona),
    ...(withVolume ? { volume: personaVolume(persona) } : {}),
  };
}

/** Maximum-intensity projection along one axis: dim² values, row-major [row][col]. */
export function maxProjection(
  field: Float32Array,
  dim: number,
  axis: 'x' | 'y' | 'z',
): Float32Array {
  const out = new Float32Array(dim * dim);
  for (let z = 0; z < dim; z++) {
    for (let y = 0; y < dim; y++) {
      for (let x = 0; x < dim; x++) {
        const v = field[z * dim * dim + y * dim + x] ?? 0;
        // Rows run top to bottom on screen: front (+z) up for the top view, +y up otherwise.
        const [row, col] =
          axis === 'y'
            ? [dim - 1 - z, x]
            : axis === 'z'
              ? [dim - 1 - y, x]
              : [dim - 1 - y, dim - 1 - z];
        const k = row * dim + col;
        if (v > (out[k] ?? 0)) out[k] = v;
      }
    }
  }
  return out;
}
