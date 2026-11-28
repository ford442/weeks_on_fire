# Short Packet Farm — motion plan for the generate-first three (hardening pass)

*wof-writer. 2026-11-28. Text only. `promote?: no`. Farm picture → [#22](https://github.com/ford442/weeks_on_fire/issues/22), never #42.*

Companion to [`short-packet-farm-segments.md`](short-packet-farm-segments.md). That file has the boards,
beats, continuity tokens and the long-form **stills** (A–F per packet). It's unchanged, and its stills
are the start and last frames here. This file adds what the boards didn't have: real Imagine **clip
lengths** (6 / 10 / 15 s only), a **start still → last still** pair for every clip, a long-form
**motion** prompt per clip (camera + subject + **one** effect), trims, and reroll rules.

**How to use:** generate the named still from the segments file, feed it as the image ref, paste the
motion prompt, then append the packet's negatives. Stills keep their continuity tokens verbatim; don't
trim them. Mute Imagine audio. Sound goes on in clip_stacker.

Loop rules: [`ideas/loop-grammar.md`](../ideas/loop-grammar.md). Catalog: [`ideas/short-packet-farm.md`](../ideas/short-packet-farm.md).

---

# 1. `bag-at-chest-height` · loop tile · 5.0 s seamless

| Clip | Generate | Use | Start still | Last still | Camera · subject · effect |
|---|---|---|---|---|---|
| 1 | 6s | 0.5 → 5.5 (5.0 s) | **A** rest | **A** rest (must match) | locked · one full circuit of the bag · none (a tile has one system and no effect) |

**Motion (6s)**
```
Six-second photoreal locked shot starting from the given still: an oval honey-oak service counter island in a small municipal mail room, three pale porcelain human hands mounted on short brass wrist-posts, a kraft paper grocery bag with one crisp square fold across its top standing upright in the first hand. Camera: locked at counter height, no push, no drift, no breathing. Subject: from 0 to 1.0 seconds nothing moves. From 1.0 to 2.2 the first hand lifts and passes the bag to the second hand. From 2.2 to 3.4 the second hand passes it across the far side of the island to the third. From 3.4 to 4.6 the third hand returns it to the first hand, fold facing camera exactly as at the start. From 4.6 to 6.0 nothing moves: all three hands open and relaxed, bag upright in the first hand. The bag stays exactly on the worn pale rubbed line at chest height around the outer edge for every frame; it never rises, dips, opens, softens or gains a crease. The wall of small unlit brass pigeonholes, the rubber date-stamp and the vent guard never move. The caged bulb never changes brightness. No arms, no bodies, no faces anywhere in frame. Photoreal, 4:5, 50mm, fine grain, no text. Audio muted.
```

**Negatives:** `no arms, no bodies, no faces, no people, no bag opening, no bag rising or falling, no extra creases, no paper dust, no flicker, no light change, no camera movement, no pigeonhole moving, no text, no labels, no signage, no logos`

**Trim and loop check:** cut 0.5 → 5.5. The frame at 5.5 must match the frame at 0.5 (bag, fold, fingers, bulb).
Lay them over each other at 50%. If anything ghosts, reroll; never fix it in post (`loop-grammar` rule 1).
The two crease sounds go on the first and last handovers in the stacker, on the same frame every pass.

**Reroll if** an arm or sleeve grows out of a wrist-post, a hand passes the bag to itself, the bag
goes round twice, a pigeonhole does anything (that's `pigeonhole-sort`'s job), or the bag ends
with its fold turned away.

**Note:** the catalog row says the hands pass the bag "down a counter". The board says it goes around an
oval island. The board is the one that was hardened, so this plan follows it. Make the catalog row match
when you next touch it.

---

# 2. `we-will-stand` · joke interrupt · 7.0 s

Four clips, straight cuts, no wipes (the board's clip_stacker table). Each is a 6 s generation trimmed hard.

| Slot | Time | Generate | Use | Start still | Last still | Camera · subject · effect |
|---|---|---|---|---|---|---|
| 1 | 0.0–2.8 | 6s | 2.8 s | **A** offer | **B** open, hand leaving | locked · hand sets one chair, opens it, withdraws · none |
| 2 | 2.8–3.9 | 6s | 1.1 s | **C** hold | **C** hold | locked · nothing · none (the echo sits here) |
| 3 | 3.9–5.6 | 6s | 1.7 s | **C** hold | **E** two chairs (passing **D**) | locked · nothing but the chair · **the chair splits into two** |
| 4 | 5.6–7.0 | 6s | 1.4 s | **E** two chairs | **E** two chairs | locked · nothing · none |

**Motion, slot 1 (6s → 2.8)**
```
Six-second photoreal locked interior starting from the given still: a suburban HOA clubhouse meeting room, a beige steel folding chair with a grey polyester seat held folded in a single gloved hand entering from frame right. Camera: locked at seated eye height, no move. Subject: from 0 to 1.4 seconds the gloved hand carries the folded chair to the middle of the frame; from 1.4 to 2.4 it sets the chair down on the clubhouse linoleum with one cracked gavel mark in it and opens it, legs settling square to camera; from 2.4 to 3.0 the hand withdraws out of frame right; from 3.0 to 6.0 nothing moves, one empty open chair. Framing cuts off above the elbow: no faces, no shoulders. Stacked chair trolley, banquet table, cracked gavel and corkboard stay still. A fluorescent troffer with one tube pinker than the other stays steady. Photoreal, 2.39:1, 35mm, mild grain, no legible text. Audio muted.
```
Use 0.0 → 2.8; the hand must be clear of frame by 2.8 (retime ≤ 8% or reroll).

**Motion, slot 2 (6s → 1.1)**
```
Six-second photoreal locked interior starting from the given still: one beige steel folding chair with a grey polyester seat standing open, empty, dead centre of a suburban HOA clubhouse meeting room. Camera: locked, no move. Subject: nothing moves at all for six seconds: no hand, no person, no chair motion, no shadow change, the fluorescent troffer with one tube pinker than the other perfectly steady. The room waits as if it expects to be sat in. Photoreal, 2.39:1, 35mm, mild grain, no legible text. Audio muted.
```
Use the stillest 1.1 s. If every take breathes or flickers, hold still **C** as a 1.1 s freeze. On a
1.1 s hold, a freeze reads as patience, not as a stall.

**Motion, slot 3 (6s → 1.7), the punch**
```
Six-second photoreal locked interior starting from the given still: one beige steel folding chair with a grey polyester seat standing open and empty, dead centre of a suburban HOA clubhouse meeting room. Camera: locked, no move. Subject: nothing else in the room moves. One effect: at 1.0 second the chair's seat hinges open one fold more than it should, along a seam that should not exist, and a second identical beige steel folding chair separates out of it and stands itself on the linoleum beside the first, clean mechanical hinge motion like a real folding chair unfolding, both chairs on the floor by 2.2 seconds and settled square to camera, touching at the frame rail, by 2.7; from 2.7 to 6.0 two still empty chairs. No stretching, no melting, no morphing, no glow, no particles, no hands, no faces, nobody sits. Photoreal, 2.39:1, 35mm, mild grain, no legible text. Audio muted.
```
Use 0.8 → 2.5 so the extra hinge lands about 0.2 s in, and put the hinge creak on that frame.

**Motion, slot 4 (6s → 1.4)**: the slot 2 prompt with "two identical beige steel folding chairs with
grey polyester seats standing open and empty side by side, touching at the frame rail" in place of the one
chair. Use the stillest 1.4 s, hard out. A freeze of **E** is the fallback.

**Negatives (all four slots):** `no faces, no shoulders, no bodies above the elbow, no one sitting, no people, no morphing, no melting, no stretching, no glow, no particles, no camera movement, no flicker, no legible text, no signage, no logos`

**Reroll if** the split reads as a melt or a duplicate fading in, a hand helps it, the second chair lands
on top of the first, or anyone appears. The Two are never on camera. The echo "We'll stand." is the only
line and it stays off camera. The polyester half of the line is never said.

---

# 3. `the-approval-desk` · gag sketch · 30 s

The board's eight clip_stacker slots from six generations. Slots 5–7 are **one chained orbit**: the last
frame of each is the start of the next, and the camera orbits at one constant rate: about 4.5° a second,
roughly 25° per 6 s clip, which puts the used footage at about 0° → 60°. Stills C, D and E are the strike
frames inside the orbit (about 10°, 40° and 60°), not the clip ends.

| Slot | Time | Generate | Use | Start still | Last still | Camera · subject · effect |
|---|---|---|---|---|---|---|
| 1 | 0–3 | 6s | 3.0 s | **A** rest | **A** rest | locked · nothing · none |
| 2 | 3–7 | 6s | 4.0 s | **A** rest | **A** rest, insert bare | locked · form in, one strike, form out · none |
| 3 | 7–11 | 6s (reroll of 2) | 4.0 s, cut 4 frames earlier | **A** | **A** | same as 2, faster |
| 4 | 11–15 | — | 4.0 s | reuse slot 1 | — | the wait |
| 5 | 15–19 | 6s | 4.0 s | **A** rest | orbit ≈ 20° (strike frame = **C**) | orbit begins · strike on the bare marble · none |
| 6 | 19–24 | 6s | 5.0 s (ramp 1.15×) | slot 5 last frame | orbit ≈ 45° (third strike ≈ **D**) | orbit continues · three small strikes · none |
| 7 | 24–28 | 6s | 4.0 s | slot 6 last frame | orbit ≈ 65° (self-strike = **E**) | orbit continues · arm folds over · **lenses go dark one beat** |
| 8 | 28–30 | 6s | 2.0 s | **F** without the paper | **F** | locked at the slot-1 framing · a form slides in · none |

**Motion, slot 1 (6s → 3.0)**
```
Six-second photoreal locked object shot starting from the given still: an articulated brass desk lamp with two small pale pink lenses set in the shade rim, folded at rest on a honey-oak desk with a rectangular grey marble insert, a second brass arm ending in a wooden-handled rubber stamp hanging folded at its side. Camera: locked at desk height. Subject: nothing moves; the two pink lenses glow steadily at half intensity. Wire in-tray, brass paper spike, porcelain cup of pencils and vent guard are furniture and never move. No face, no mouth, no eyes beyond the two pink lenses. Photoreal, 16:9, 40mm, fine grain, no legible text. Audio muted.
```

**Motion, slot 2 (6s → 4.0)**
```
Six-second photoreal locked object shot starting from the given still of the brass desk lamp at rest. Camera: locked at desk height. Subject: at 0.5 seconds a single sheet of pale paper slides onto the bare marble insert from the left edge of frame by itself, no hand; at 1.2 the lamp leans forward over it, the two pink lenses brighten half a stop, and the second brass arm lifts the wooden-handled rubber stamp; at 2.0 it drives the stamp straight down onto the paper, one mechanical strike, no wobble, no bounce; at 2.4 it lifts; at 2.8 the paper slides off the marble to the right by itself; from 3.2 the lamp folds back to its exact rest pose, lenses back to half, and holds. No face, no mouth, no eyes beyond the two pink lenses; the lenses change brightness only, never shape, never blink. Nothing else on the desk moves. Photoreal, 16:9, 40mm, fine grain, no legible text on the paper. Audio muted.
```
Use 0.3 → 4.3 with the strike at 2.0 → thump 1. Slot 3 is a reroll of this prompt with "faster" times (strike
at 1.6), cut 4 frames earlier than slot 2: the rhythm speeding up is the setup.

**Motion, slot 5 (6s → 4.0), orbit begins**
```
Six-second photoreal object shot starting from the given still of the brass desk lamp at rest on the honey-oak desk with a bare grey marble insert. Camera: from the first frame a slow, constant orbit to the left around the desk at desk height, about twenty-five degrees over the clip, never stopping, never speeding up. Subject: at 1.0 second the lamp leans forward over the empty marble insert, the pink lenses brighten half a stop, and at 2.0 the stamp arm drives the wooden-handled rubber stamp straight down onto the bare marble with no paper under it, one mechanical strike, leaving a small ink mark on the stone; at 2.4 it lifts and holds, the lamp still angled at the work. No face, no mouth, no eyes beyond the two pink lenses. Nothing else on the desk moves. Photoreal, 16:9, 40mm, fine grain, no legible text. Audio muted.
```
Use 1.0 → 5.0 (strike at 2.0 → thump 3). Its last frame is the slot 6 start. The strike frame should read like still **C**.

**Motion, slot 6 (6s → 5.0, ramp 1.15×)**
```
Six-second photoreal object shot starting from the given frame, continuing the same slow constant orbit to the left around the honey-oak desk at desk height, about twenty-five degrees further over the clip, never stopping. Subject: the brass lamp's stamp arm strikes three times, evenly, one mechanical strike each with no wobble: at 1.0 on the rounded front edge of the desk, at 2.5 on the brass drawer pull below it, at 4.0 on the flange of the lamp's own base, each strike leaving one small neat ink mark in a row like inventory. The pink lenses stay half a stop bright. No face, no mouth, no eyes beyond the two pink lenses. Nothing else on the desk moves. Photoreal, 16:9, 40mm, fine grain, no legible text. Audio muted.
```
Ramp 1.15× to fit 5.0 s (use about 0.1 → 5.85 of the source); three light thumps. Its last frame is the slot 7 start. The third strike should read like still **D**.

**Motion, slot 7 (6s → 4.0), the land**
```
Six-second photoreal object shot starting from the given frame, continuing the same slow constant orbit to the left around the honey-oak desk, about twenty-five degrees further over the clip, never stopping. Subject: at 1.0 second the brass stamp arm folds up and over the top of the lamp in one slow mechanical arc through its visible pivots, no bending, no stretching, and at 2.5 presses the wooden-handled rubber stamp flat against the outside of the lamp's own brass shade. One effect: on that contact both pale pink lenses go completely dark for one beat, then come back to half intensity at 3.0. At 3.4 the arm lifts off, leaving a small dark ink mark on the shade. No face, no mouth, no eyes beyond the two pink lenses; the lenses change brightness only. Nothing else on the desk moves. Photoreal, 16:9, 40mm, fine grain, no legible text. Audio muted.
```
Use 0.5 → 4.5, with the self-strike at 2.5 → thump 4, the heaviest.

**Motion, slot 8 (6s → 2.0)**
```
Six-second photoreal locked object shot from the original rest-frame position, starting from the given still: the brass desk lamp folded at rest, a small dark ink mark on the outside of its shade, the grey marble insert bare. Camera: locked, no orbit. Subject: at 0.5 seconds a single fresh sheet of pale paper slides onto the marble insert by itself and stops square; the lamp does not lean, does not angle toward it, does not move at all; the pink lenses stay at half. Nothing else moves. No face, no mouth, no eyes beyond the two pink lenses. Photoreal, 16:9, 40mm, fine grain, no legible text on the paper. Audio muted.
```
Generate its start still as **F** with "a single fresh sheet of pale paper lying squarely on the marble
insert" removed and "the marble insert bare" put in its place. Use 0.3 → 2.3. Snap back from slot 7's
60° to this framing on a hard cut.

**Negatives (all slots):** `no face, no mouth, no eyes beyond the two pink lenses, no blinking, no character pose, no looking at camera, no hands, no people, no glow, no particles, no sparks, no HUD, no wobble, no recoil bounce, no legible text on any paper, no logos, no chrome`

**Reroll if** the lenses blink, change shape or turn toward camera, the arm bends like a limb instead of
rotating at pivots, the orbit stops or changes speed inside slots 5–7, or any paper becomes readable.

---

## Do-not (unchanged, all three)

No faces, no lipsync, nobody sits, nobody speaks on camera. One room per packet; the mail room, the
clubhouse and the office never see each other. The chest-height audit and the mail room never share a
frame. No new Minimax bed. Don't commit stills from these boards.
