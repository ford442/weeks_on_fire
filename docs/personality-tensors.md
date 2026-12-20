# Personality tensors (neuro-persona/1)

A character's personality as a compact "tensor brain" descriptor: a few dozen numbers and
prompt lines that seed a 32×32×32 activation field. One schema serves three projects:

| Project                   | Uses a record to…                                                                        |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| **weeks_on_fire** (here)  | author the cast (`content/personalities/`), show it on Characters, condition prompts     |
| **ford442/brain_viz**     | load it as a neuromodulator profile (`brainViz`) and seed its field (`seed` / `volume`)  |
| **ford442/the_jokesters** | describe impersonation personas in the same shape, so SynaptiX can compare them with WoF |

- **Schema (JSON Schema, draft 2020-12):** https://ford442.github.io/weeks_on_fire/schemas/neuro-persona-1.schema.json
- **Cast index:** https://ford442.github.io/weeks_on_fire/personalities/index.json
- **One record:** `https://ford442.github.io/weeks_on_fire/personalities/<id>.json`
- **Source of truth:** `src/neuroPersona/schema.ts` (Zod); codegen writes the JSON Schema from it.
  Derivations: `src/neuroPersona/field.ts`. Tests: `src/neuroPersona/field.test.ts`.

## Record

| Field                                                     | Type                   | Notes                                                            |
| --------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------- |
| `schema`                                                  | `"neuro-persona/1"`    | A breaking change bumps it to `/2`.                              |
| `id`                                                      | slug                   | Unique within its project.                                       |
| `name`                                                    | string                 |                                                                  |
| `source.project`, `source.characterId`                    | string                 | Where the character lives (`weeks_on_fire`, `the_jokesters`, …). |
| `summary`                                                 | ≤ 280 chars            | One line.                                                        |
| `promptFragments.voice`                                   | 1–6 strings            | Dialogue / LLM conditioning.                                     |
| `promptFragments.visual`                                  | 0–6 strings, optional  | Grok Imagine and other image/video prompts.                      |
| `promptFragments.avoid`                                   | 0–12 strings, optional | Refused vocabulary and moves.                                    |
| `regions.{frontal,occipital,temporal,parietal}`           | −1…1                   | brain_viz lobes, in its `retentionBias` order (X, Y, Z, W).      |
| `neuromodulators.{dopamine,serotonin,acetylcholine,gaba}` | 0…1                    | brain_viz's four presets (`src/neuromodulators.js`).             |
| `dynamics.volatility`                                     | 0…1                    | Swing: field noise, pulse saturation.                            |
| `dynamics.recovery`                                       | 0…1                    | Return to baseline: shorter trails when high.                    |
| `seed`                                                    | uint32                 | Seeds the field. In WoF it is FNV-1a 32 of the id.               |
| `brainViz`                                                | object, optional       | **Derived.** The record as a brain_viz Custom profile.           |
| `volume`                                                  | object, optional       | **Derived or imported.** `{ dim, encoding: "u8-base64", data }`. |

Records are closed (`additionalProperties: false`). Authored files in this repo carry neither
`brainViz` nor `volume`; the published `public/personalities/<id>.json` carries `brainViz`, and
the Characters view's **Download tensor** adds `volume` (32 768 bytes, ~44 KB as base64). A
project that has a measured volume, such as the_jokesters' impersonation tensors, can ship
`volume` directly. `seed` stays required, and the volume takes precedence over it.

## Deriving the brain_viz profile

Let `w_m = level_m / Σ levels` over the four modulators (all zero → the `baseline` preset).
With `P_m` brain_viz's preset for modulator `m`:

```
diffusionRate   = Σ w_m · P_m.diffusionRate
decayRate       = Σ w_m · P_m.decayRate
pulseSaturation = Σ w_m · P_m.pulseSaturation · (0.75 + 0.5 · volatility)
trailLength     = Σ w_m · P_m.trailLength     · (1.5 − recovery)
color           = Σ w_m · rgb(P_m.color), rounded per channel
retentionBias   = regions
```

Numbers are rounded to 4 decimals. Volatility 0.5 and recovery 0.5 are the identity, so a
single-modulator record reproduces that preset exactly. Results stay inside the presets'
decay/diffusion hull and the Neuromodulator panel's slider ranges (pulse ≤ 3, trail ≤ 5).
`retentionBias` enters brain_viz's §3.4 (`docs/tensor-physics.md`) unchanged: each unit above
the baseline halves a lobe's loss.

## Seeding the 32³ field

All positions follow brain_viz's field conventions, so a voxel's lobe here is its lobe there.

1. **Grid.** `dim = 32`, index `z·dim² + y·dim + x`. World position per axis:
   `voxelToWorld(i) = fr(fr(fr(i / dim) · 2 − 1) · fr(1.6))`, `fr` = round to float32
   (brain_viz §4.1).
2. **Zone.** brain_viz's procedural atlas (§3.1.1), first match, compared in float32:
   `wz > 0.5` → 1 frontal; `wz < −0.5` → 2 occipital; `|wx| > 0.8` → 3 temporal;
   `wy > 0.6` → 4 parietal; else 0 core.
3. **Base level.** Lobe `k`: `0.5 + 0.5 · regions[k]`. Core: `0.5 + 0.25 · mean(regions)`.
4. **Envelope.** `e = (wx/1.25)² + (wy/1.15)² + (wz/1.5)²`. Voxels with `e > 1` are 0.
   Inside, `base · (1 − 0.35 · e)`.
5. **Noise.** `rand = mulberry32(seed)`, **one draw per voxel in index order, including voxels
   outside the envelope**. Add `(r − 0.5) · (0.1 + 0.4 · volatility)` and clamp to [0, 1].
6. **Quantize.** `round(v · 255)` to bytes; base64 for `volume.data`.

mulberry32 (`mulberry32(1)()` = 0.6270739405881613):

```js
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
```

The Characters view draws the field as three maximum-intensity projections (top, side, front),
tinted with the derived profile colour.

## Loading in brain_viz

- **As a profile:** take `record.brainViz` (or derive it as above). Its shape is the Custom
  profile's (`getCustomProfile()` / `saveCustomProfile()`), so it can be saved under
  `neuromodulator_custom` or applied through the Neuromodulator panel.
- **As a field:** decode `volume` (or regenerate from `seed`) and feed it to the field at
  `voxelDim = 32`. At another resolution, resample it the way the region atlas is resampled.
- **SynaptiX comparison:** the four `regions` plus four `neuromodulators` form an 8-vector per
  persona. Cosine distance between WoF characters and the_jokesters personas is a cheap first
  comparison before comparing fields.

## Adding or tuning a character here

See `content/README.md` → Character personalities. Tune by reading the bible sheet: steady, dry
characters (Rubella, the Pizza Guy, Justine) run high GABA and serotonin with low volatility;
catalysts and hype (Lillith, Madelyn, Kenji) run high dopamine and volatility; precise observers
(Qing Rao, Riley Smith, Liliane) run high acetylcholine and frontal bias.

## Status

This repo publishes the schema and the cast. brain_viz and the_jokesters do not load it yet;
each needs a small loader of its own (a profile import in brain_viz, a persona export in
the_jokesters' `PersonalityStore`) that validates against the published JSON Schema.
