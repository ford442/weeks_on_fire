import { describe, expect, it } from 'vitest';

import { personalities } from '../data/generated/personalities';

import {
  BRAIN_VIZ_PRESETS,
  brainVizProfile,
  bytesToBase64,
  exportPersona,
  maxProjection,
  mulberry32,
  personaField,
  proceduralZone,
  quantizeField,
  voxelToWorld,
} from './field';
import { NeuroPersonaSchema, PERSONA_FIELD_DIM, neuroPersonaJsonSchema } from './schema';

import type { NeuroPersona } from './schema';

const base: NeuroPersona = {
  schema: 'neuro-persona/1',
  id: 'test',
  name: 'Test',
  source: { project: 'weeks_on_fire', characterId: 'test' },
  summary: 'A test persona.',
  promptFragments: { voice: ['Says test things.'] },
  regions: { frontal: 0.5, occipital: 0, temporal: 0.2, parietal: 0.2 },
  neuromodulators: { dopamine: 0, serotonin: 0, acetylcholine: 0, gaba: 0 },
  dynamics: { volatility: 0.5, recovery: 0.5 },
  seed: 42,
};

describe('brainVizProfile', () => {
  it('reproduces a brain_viz preset when only that modulator is set', () => {
    const profile = brainVizProfile({
      ...base,
      neuromodulators: { dopamine: 0.7, serotonin: 0, acetylcholine: 0, gaba: 0 },
    });
    const { dopamine } = BRAIN_VIZ_PRESETS;
    expect(profile.color).toBe(dopamine.color);
    expect(profile.diffusionRate).toBe(dopamine.diffusionRate);
    expect(profile.decayRate).toBe(dopamine.decayRate);
    // volatility 0.5 and recovery 0.5 are the identity scales.
    expect(profile.pulseSaturation).toBe(dopamine.pulseSaturation);
    expect(profile.trailLength).toBe(dopamine.trailLength);
    expect(profile.retentionBias).toEqual(base.regions);
  });

  it('falls back to the baseline preset with every level at 0', () => {
    const profile = brainVizProfile(base);
    expect(profile.decayRate).toBe(BRAIN_VIZ_PRESETS.baseline.decayRate);
    expect(profile.diffusionRate).toBe(BRAIN_VIZ_PRESETS.baseline.diffusionRate);
  });

  it('keeps every cast profile inside brain_viz panel ranges', () => {
    for (const persona of personalities) {
      const p = brainVizProfile(persona);
      expect(p.decayRate).toBeGreaterThanOrEqual(0.85);
      expect(p.decayRate).toBeLessThanOrEqual(0.98);
      expect(p.diffusionRate).toBeGreaterThanOrEqual(0.05);
      expect(p.diffusionRate).toBeLessThanOrEqual(0.2);
      expect(p.pulseSaturation).toBeLessThanOrEqual(3);
      expect(p.trailLength).toBeLessThanOrEqual(5);
    }
  });
});

describe('personaField', () => {
  it('is deterministic for a seed and changes with it', () => {
    const a = quantizeField(personaField(base));
    expect(quantizeField(personaField(base))).toEqual(a);
    expect(quantizeField(personaField({ ...base, seed: 43 }))).not.toEqual(a);
    expect(a.length).toBe(PERSONA_FIELD_DIM ** 3);
  });

  it('stays in [0, 1] and is 0 outside the envelope', () => {
    const field = personaField({ ...base, dynamics: { volatility: 1, recovery: 0 } });
    expect(Math.min(...field)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...field)).toBeLessThanOrEqual(1);
    expect(field[0]).toBe(0); // the cube's corner
  });

  it('raises the lobe a persona is biased toward', () => {
    const lobeMean = (persona: NeuroPersona, zone: number) => {
      const field = personaField(persona);
      const dim = PERSONA_FIELD_DIM;
      let sum = 0;
      let n = 0;
      for (let i = 0; i < field.length; i++) {
        const x = i % dim;
        const y = Math.floor(i / dim) % dim;
        const z = Math.floor(i / (dim * dim));
        const v = field[i] ?? 0;
        if (
          v > 0 &&
          proceduralZone(voxelToWorld(x, dim), voxelToWorld(y, dim), voxelToWorld(z, dim)) === zone
        ) {
          sum += v;
          n++;
        }
      }
      return sum / n;
    };
    const frontal = { ...base, regions: { ...base.regions, frontal: 1 } };
    const occipital = { ...base, regions: { ...base.regions, frontal: -1 } };
    expect(lobeMean(frontal, 1)).toBeGreaterThan(lobeMean(occipital, 1) + 0.3);
  });

  it('projects dim² values', () => {
    const field = personaField(base);
    for (const axis of ['x', 'y', 'z'] as const) {
      const projection = maxProjection(field, PERSONA_FIELD_DIM, axis);
      expect(projection.length).toBe(PERSONA_FIELD_DIM ** 2);
      expect(Math.max(...projection)).toBeGreaterThan(0);
    }
  });
});

describe('helpers', () => {
  it('mulberry32 matches its reference output', () => {
    const rand = mulberry32(1);
    expect(Math.round(rand() * 1e9)).toBe(627073941); // 0.6270739405881613;
  });

  it('encodes base64 like Buffer does', () => {
    for (const bytes of [[], [1], [1, 2], [1, 2, 3], [255, 0, 128, 7]]) {
      const u8 = Uint8Array.from(bytes);
      expect(bytesToBase64(u8)).toBe(Buffer.from(u8).toString('base64'));
    }
  });
});

describe('neuro-persona/1 schema', () => {
  it('accepts every authored record and its export with a volume', () => {
    for (const persona of personalities) {
      expect(NeuroPersonaSchema.safeParse(persona).success).toBe(true);
      const exported = exportPersona(persona, { withVolume: true });
      expect(NeuroPersonaSchema.safeParse(exported).success).toBe(true);
      expect(Buffer.from(exported.volume?.data ?? '', 'base64').length).toBe(
        PERSONA_FIELD_DIM ** 3,
      );
    }
  });

  it('rejects unknown keys and out-of-range levels', () => {
    expect(NeuroPersonaSchema.safeParse({ ...base, mood: 'x' }).success).toBe(false);
    expect(
      NeuroPersonaSchema.safeParse({
        ...base,
        neuromodulators: { ...base.neuromodulators, dopamine: 1.2 },
      }).success,
    ).toBe(false);
  });

  it('emits a closed JSON Schema with the authored fields required', () => {
    const schema = neuroPersonaJsonSchema('https://example.test/s.json');
    expect(schema.$id).toBe('https://example.test/s.json');
    expect(schema.additionalProperties).toBe(false);
    expect(schema.required).toEqual(
      expect.arrayContaining(['schema', 'regions', 'neuromodulators', 'dynamics', 'seed']),
    );
  });
});

it('covers the main cast', () => {
  const ids = personalities.map((p) => p.id);
  for (const id of [
    'lillith',
    'rubella',
    'vivienne-vale',
    'liliane-vale',
    'qing-rao',
    'pizza-guy',
    'riley-smith',
  ]) {
    expect(ids).toContain(id);
  }
});
