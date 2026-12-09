---
stream: video
status: draft
created: 2026-12-09
reviewed:
generated:
links: [standalone]
notes: "Folding set, 1 of 5 (short). Pure animation, no people, no cast, so no callbacks and no canon (nothing for the Lore Keeper). Dedupe: the only origami in the repo is one 6s clip in prompts/waterslide-segments.md (#28, a slide folds into a paper boat). This is a tessellation, not a boat, and never a boat. Prompt craft follows prompts/the-soft-gyre-segments.md: events not adjectives, count things, one material contradiction per beat, and keep the LOCK sentence first. Bed is written below; standalone."
---

# Miura — the sheet that keeps folding

**Medium:** photoreal 3D animation, macro, no people
**Runtime:** 40 s (four 10 s clips)
**Premise:** One square sheet of cream paper folds itself on every beat into a new ornate
tessellation, collapses flat, and refolds into a different one, until on the drop it rises
into a vaulted paper dome.
**Tone:** calm, exact, hypnotic. Mathematical folding that feels alive.

**Folding vocabulary (real origami tessellations, used as the choreography):**
- **Miura-ori:** the zig-zag parallelogram pleat that collapses an entire sheet in one motion.
- **Waterbomb tessellation:** a grid of small triangular pockets that bulge outward.
- **Hexagonal twist fold:** each hexagon twists and sinks, the whole sheet rotating a few
  degrees.
- **Square twist:** four pleats meeting, rotating a central square.

## LOCK (paste first in every prompt)

`A single large square sheet of thick cream washi paper, edges gilded with thin gold leaf, lying on a black lacquered table, folding itself along crisp sharp creases into an ornate origami tessellation of repeated geometric cells, every crease casting a fine shadow, warm low raking light from the left, deep black background, macro photoreal 3D, 16:9`

**Material contradiction (one, held for the whole piece):** the paper folds itself, with no
hands, and every fold is perfect.

## Shots

All motion prompts: **one camera move + one subject motion + one effect.**

| # | Time | Clip | Start still | Motion prompt | Last still |
|---|---|---|---|---|---|
| 1 | 0:00–0:10 | 10 s | `[LOCK]`. The sheet lies completely flat and unfolded, top-down view, one faint grid of pre-scored creases visible in the raking light. 50mm macro. | Locked top-down + on each beat a new row of zig-zag pleats snaps in, and by the end the whole sheet has collapsed into a Miura-ori fold, a field of identical parallelograms + gold edges catching a glint on every fold | the sheet as a tight Miura pleat, half its original size |
| 2 | 0:10–0:20 | 10 s | = last of 1. | Slow orbit, 30 degrees + the Miura pleat flattens out in one smooth breath, then re-creases into a waterbomb tessellation of 36 small triangular pockets that pop up in a wave from the centre outward + each pocket throws a tiny triangle of shadow | the sheet as a waterbomb tessellation, pockets raised |
| 3 | 0:20–0:30 | 10 s | = last of 2. **The drop lands at 0:20, on the first frame.** | Slow push in + **on the drop**, every pocket twists at once and the sheet becomes a hexagonal twist-fold pattern, 19 hexagons each rotating and sinking a few degrees, the whole sheet turning 15 degrees + gold edges flash in sequence from the centre outward | the hexagonal twist tessellation, rotated |
| 4 | 0:30–0:40 | 10 s | = last of 3. | Slow crane up and back + the four corners of the sheet lift and curve upward, the tessellation folding into a vaulted paper dome with ribs like a cathedral ceiling + warm light glows through the paper from inside the dome | a small cream paper dome with gold-edged ribs, glowing, on the black table |

**Hardeners:**
- Hands appear → `no hands, no people, the paper moves by itself`
- Mush or crumpling → `crisp straight creases, sharp edges, geometric cells, never crumpled`
- Boat or crane shape → `an abstract tessellation pattern, not an animal, not a boat`

## Music

**Bed (standalone, MiniMax, instrumental):**

STYLE:

Instrumental minimal chamber piece, 120 BPM, D major, exactly forty seconds, cut in four sections of ten seconds. Prepared piano playing a precise repeating eighth-note figure, pizzicato strings, a soft kick on beats one and three, and a crisp paper-crease snap used as percussion on every beat. At 0:20 the texture drops into a fuller section with a low string swell, a single bell and the snap doubled to sixteenth notes. At 0:30 the rhythm slows into long held string chords that rise and end on one sustained bell. Exact, warm, close, no vocals, no melody fireworks, no comedy sound effects.

**Sync:** at 120 BPM a beat is 0.5 s, so every 10 s clip is exactly 20 beats. Fold events land
on beats. **Drop at 0:20** (shot 3).

## Difficulty and risk

**Difficulty: 2 / 5.** One object, one table, one light.
**Riskiest shot: #4, the dome.** The model may crumple the sheet instead of vaulting it.
Fallback: generate the dome as a still and animate only the glow and a slow crane.
