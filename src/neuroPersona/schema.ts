import { z } from 'zod';

/**
 * neuro-persona/1 — a compact "tensor brain" descriptor for a character, shared by
 * weeks_on_fire (authored in `content/personalities/`), ford442/brain_viz (loads it as a
 * neuromodulator profile and seeds its 32³ field) and ford442/the_jokesters (impersonation
 * personas). This Zod schema is the single source: codegen writes the JSON Schema other projects
 * validate against to `public/schemas/neuro-persona-1.schema.json`. Spec: docs/personality-tensors.md.
 *
 * Region and modulator names are brain_viz's own (src/neuromodulators.js, docs/tensor-physics.md
 * §3.1, §3.4), in brain_viz's `retentionBias` order (X, Y, Z, W), so a record needs no mapping
 * to drive that renderer.
 */
export const NEURO_PERSONA_SCHEMA = 'neuro-persona/1';

/** brain_viz lobes, in `retentionBias` order. Zone = index + 1; zone 0 is the unlabelled core. */
export const PERSONA_REGIONS = ['frontal', 'occipital', 'temporal', 'parietal'] as const;
export type PersonaRegion = (typeof PERSONA_REGIONS)[number];

/** brain_viz's neuromodulator profiles (src/neuromodulators.js), minus `baseline`. */
export const PERSONA_MODULATORS = ['dopamine', 'serotonin', 'acetylcholine', 'gaba'] as const;
export type PersonaModulator = (typeof PERSONA_MODULATORS)[number];

/** The field side length brain_viz runs at by default (`params.voxelDim`). */
export const PERSONA_FIELD_DIM = 32;

const unit = z.number().min(0).max(1);
const bias = z.number().min(-1).max(1);
const phrase = z.string().min(1).max(200);

const RegionsSchema = z
  .object({
    frontal: bias,
    occipital: bias,
    temporal: bias,
    parietal: bias,
  })
  .strict()
  .describe(
    'Per-lobe activation / retention bias in [-1, 1]. Becomes brain_viz retentionBias verbatim and sets each lobe’s base level in the seeded field.',
  );

const ModulatorsSchema = z
  .object({
    dopamine: unit,
    serotonin: unit,
    acetylcholine: unit,
    gaba: unit,
  })
  .strict()
  .describe(
    'Tonic neuromodulator levels in [0, 1]. Their ratios mix brain_viz’s preset profiles into one.',
  );

const DynamicsSchema = z
  .object({
    volatility: unit.describe('How far activity swings: field noise and pulse saturation.'),
    recovery: unit.describe('How fast activity returns to baseline: shorter trails when high.'),
  })
  .strict();

const BrainVizProfileSchema = z
  .object({
    name: z.string(),
    color: z.string().regex(/^#[0-9a-f]{6}$/),
    diffusionRate: z.number(),
    decayRate: z.number(),
    pulseSaturation: z.number(),
    trailLength: z.number(),
    retentionBias: RegionsSchema,
  })
  .strict()
  .describe(
    'Derived, never authored: the record as a brain_viz neuromodulator profile (the shape of its Custom profile).',
  );

const VolumeSchema = z
  .object({
    dim: z.number().int().min(2).max(256),
    encoding: z.literal('u8-base64'),
    data: z.string().min(1),
  })
  .strict()
  .describe(
    'Optional quantized activation volume: dim³ bytes (0–255 ↦ 0–1), index z·dim² + y·dim + x, base64. Absent when the field is regenerated from `seed`.',
  );

export const NeuroPersonaSchema = z
  .object({
    $schema: z.string().optional(),
    schema: z.literal(NEURO_PERSONA_SCHEMA),
    id: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .describe('Stable slug, unique within its project.'),
    name: z.string().min(1),
    source: z
      .object({
        project: z.string().min(1).describe('e.g. "weeks_on_fire", "the_jokesters".'),
        characterId: z.string().min(1).describe('The character’s id in that project.'),
      })
      .strict(),
    summary: z.string().min(1).max(280).describe('One-line personality summary.'),
    promptFragments: z
      .object({
        voice: z.array(phrase).min(1).max(6).describe('Dialogue / LLM conditioning lines.'),
        visual: z.array(phrase).max(6).optional().describe('Image / video prompt fragments.'),
        avoid: z.array(phrase).max(12).optional().describe('Words or moves the character refuses.'),
      })
      .strict(),
    regions: RegionsSchema,
    neuromodulators: ModulatorsSchema,
    dynamics: DynamicsSchema,
    seed: z
      .number()
      .int()
      .min(0)
      .max(0xffffffff)
      .describe('uint32 seed for the deterministic field (docs/personality-tensors.md).'),
    brainViz: BrainVizProfileSchema.optional(),
    volume: VolumeSchema.optional(),
  })
  .strict()
  .meta({
    title: 'neuro-persona/1',
    description:
      'A character personality as a compact tensor-brain descriptor (weeks_on_fire · brain_viz · the_jokesters).',
  });

export type NeuroPersona = z.infer<typeof NeuroPersonaSchema>;
export type BrainVizProfile = z.infer<typeof BrainVizProfileSchema>;
export type PersonaVolume = z.infer<typeof VolumeSchema>;

/** The JSON Schema other projects validate records against. */
export function neuroPersonaJsonSchema(schemaUrl: string): Record<string, unknown> {
  return {
    ...z.toJSONSchema(NeuroPersonaSchema, { target: 'draft-2020-12' }),
    $id: schemaUrl,
  };
}
