---
stream: video
status: draft
created: 2026-12-20
reviewed:
generated:
links: [much-ado-gulling-of-beatrice, double-double]
notes: "Paste-ready Grok Imagine segment run for Much Ado 3.1, 'The Gulling of Beatrice', segments 0–15 on 10 s boundaries (2:40). Lines are the owner script's (ideas/much-ado-gulling-of-beatrice.md), unchanged. Madelyn's look is from characters/bible/madelyn.md and episodes/episode-03/monster-mash-finale.md, dressed per the current production bible. Several brief paths don't exist in the repo; see 'Notes and open questions' at the end. No new canon."
---

# Much Ado 3.1, "The Gulling of Beatrice": Grok Imagine segment run

**Premise:** Hero and Ursula stage a fake conversation so Beatrice, hiding in the arbor,
overhears that Benedick loves her. They deliver it completely flat. Madelyn's hiding bush creeps
closer between cuts. Nobody looks at it.

**Runtime:** 2:40, 16 segments of 10 s (0–15), every segment starting on a 10 s boundary.
**Follows:** the *Double, Double* song. Segment 0 is the steam clearing out of its last eruption.
**Mouths:** off in every segment (see Editing notes). The dialogue is a separate track.

---

## 1. Blocks (paste verbatim)

Every start still begins with `[STYLE]`. Add `[SET]` for every garden shot, then the block for
each character in frame. Each block is one comma line, as in the Softcore character block.

**[STYLE]**
`photoreal period drama, soft Italian afternoon light, shallow depth of field, 16:9`

**[HERO — RUBELLA]**
`Rubella as Hero, a glamorous exhausted woman with long dark hair worn down under a thin gold circlet, blood-red lipstick, flat bored face, mouth closed, an Italian Renaissance high-waisted gown in muted ivory-cream silk damask with a loose unboned bodice, the square neckline filled to the throat with a high black lace partlet, black lace sleeves tied on at the shoulders with cream ribbon points, small puffs of white linen chemise at the elbows, a thin gold cord girdle, a glossy modern laminated cue card held at mouth height covering her mouth`

**[URSULA — LILLITH]**
`Lillith as Ursula, a glamorous woman with long dark hair worn down, flawless never-smudged mascara, a bright conspiratorial half-smile, mouth closed, safety glasses pushed up into her hair and never used, an Italian Renaissance gentlewoman's high-waisted gown in soft sage-green linen with a loose unboned bodice, the square neckline filled with a fine black lace partlet, sage sleeves ending in black lace cuffs, a small wicker fishing creel on a leather strap, holding a slender tapered wooden fishing pole with a fine horsehair line and a cork float, no reel, no hook`

**[BEATRICE — MADELYN]**
`Madelyn as Beatrice, a cheerful woman with hair doing whatever it is doing, a wide genuine undimmable grin, mouth closed, an Italian Renaissance noblewoman's gown in warm mustard and rust with a green scarf, layered and slightly mismatched, an enormous beige canvas tote bag with a large moulded 3D skull on the side hanging from her shoulder, never set down, never opened toward the camera`

**[MARGARET — YOUNG RUBELLA]** (seg 1 only)
`young Rubella as Margaret, a young woman with long dark hair in a neat low plait under a white linen cap, the same flat bored face as adult Rubella, mouth closed, a waiting-gentlewoman's muted sage linen-and-wool fitted bodice over a pale cream pleated skirt, rolled linen sleeves, a black lace collar, no apron`

**[SET]**
`a late 16th-century villa garden in Messina, a straight pale-cream gravel walk lined with low clipped boxwood parterres, a dense pleached wooden arbor draped in flowering honeysuckle on the left of the walk, slender Italian cypresses, lemon trees in terracotta pots, a pale limestone loggia soft in the background, a distant white marble fountain, warm late-afternoon sun from camera-left, long soft shadows`

**[BUSH]**
`one small waist-high clipped spherical boxwood topiary in a weathered terracotta pot with two handles, matte dark green, obviously portable, slightly too neat`

**End every prompt with:** `Mouths closed. Nobody looks at the bush. No corset, no logos, no modern objects except the laminated card and the safety glasses.`

---

## 2. Set stills (generate first, 16:9)

**S1 · The garden and the gravel walk**
```
Photoreal period drama, soft Italian afternoon light, shallow depth of field, 16:9. An empty late 16th-century villa garden in Messina: a straight pale-cream gravel walk running from the right foreground toward a pale limestone loggia in the background, low clipped boxwood parterres along both sides, slender Italian cypresses, lemon trees in terracotta pots, a distant white marble fountain halfway down the walk, warm late-afternoon sun from camera-left casting long soft shadows across the gravel. No people, no text, no logos.
```

**S2 · The honeysuckle arbor**
```
Photoreal period drama, soft Italian afternoon light, shallow depth of field, 16:9. A dense pleached wooden arbor on the left side of a pale-cream gravel walk, its trained branches thick with flowering honeysuckle forming a shady tunnel, dark and cool inside, the open mouth of the tunnel facing the walk, boxwood parterre in the foreground, warm late-afternoon sun from camera-left lighting the honeysuckle flowers on the outside. No people, no text, no logos.
```

**S3 · The bush prop**
```
Photoreal period drama, soft Italian afternoon light, shallow depth of field, 16:9. One small waist-high clipped spherical boxwood topiary in a weathered terracotta pot with two handles, matte dark green, obviously portable, slightly too neat, standing alone at the edge of a pale-cream gravel walk beside a low boxwood hedge, honeysuckle arbor soft in the background, warm late-afternoon sun from camera-left, a long soft shadow. No people, no text, no logos.
```

---

## 3. Segments

Each motion prompt is **one camera move + one subject motion + one effect**, in that order.
`[TAGS]` are replaced by their blocks above. Lines are exactly as in the owner script.

| # | Time | Line(s) | Start still | Motion prompt |
|---|---|---|---|---|
| 0 | 0:00–0:10 | — | `[STYLE]`. The whole frame is thick white cauldron steam, warm sunlight glowing through it from camera-left. No people. | Locked camera + the steam rolls out of frame to the right, revealing `[SET]`, the honeysuckle arbor first + warm sunlight floods in, the garden fully clear by 6 s |
| 1 | 0:10–0:20 | Hero: "Good Margaret, run thee to the parlour; / There shalt thou find my cousin Beatrice" | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[MARGARET — YOUNG RUBELLA]`. Medium wide, 35mm: the two facing each other on the gravel walk, the loggia steps behind them. | Static camera + young Rubella nods once and walks away toward the loggia at exactly Rubella's unhurried pace, back to camera; Rubella does not move + dust motes drift in the sunbeam |
| 2 | 0:20–0:30 | Hero: "Now, Ursula, when Beatrice doth come… / Our talk must only be of Benedick." | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[URSULA — LILLITH]`. Two-shot side by side, 40mm. Rubella holds the card out toward Lillith; it shows a simple top-down stick diagram of a walk, an arbor and one round bush, no words. | Slow lateral track + Rubella taps the drawn bush on the card once, without looking up + the sun glints off the laminate |
| 3 | 0:30–0:40 | Hero: "For look where Beatrice, like a lapwing, runs / Close by the ground, to hear our conference." | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[URSULA — LILLITH]` `[BEATRICE — MADELYN]`. Deep-focus wide, 28mm: Rubella and Lillith in the soft foreground facing camera; far behind them Madelyn crouches low at the hedge edge, tote on her shoulder. | Static deep-focus + Madelyn crouch-sprints behind the low hedges and dives into the honeysuckle arbor, grin unchanged; neither woman in front turns + a puff of gravel dust kicks up behind her heels |
| 4 | 0:40–0:50 | Ursula: "The pleasant'st angling is to see the fish / Cut with her golden oars the silver stream" | `[STYLE]` `[SET]` `[URSULA — LILLITH]`. Over Lillith's shoulder toward the arbor, 50mm, pole angled back to cast. No water anywhere. | Gentle pan following the cast + Lillith casts the pole in one calm arc and the cork float lands on the gravel at the arbor's mouth + the horsehair line catches one filament of golden backlight |
| 5 | 0:50–1:00 | Ursula: "But are you sure / That Benedick loves Beatrice so entirely?" | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[URSULA — LILLITH]` `[BUSH]`. Medium wide from three-quarter behind, 35mm. In the soft background the bush sits at the hedge edge, about 6 m behind them, already closer than the arbor. | Locked camera + Lillith turns her head toward Rubella, as if reading a quiz question; the bush does not move + a breeze stirs the honeysuckle |
| 6 | 1:00–1:10 | Hero: "So says the prince and my new-trothed lord." | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[BUSH]`. Medium on Rubella, 65mm, card at her mouth, a grease pencil in her other hand. Out of focus behind her, the bush is about 5 m off at the hedge. | Slow push in on Rubella + she lowers the card, makes one pencil tick on it and raises it to her mouth again + sun glints off the laminate edge |
| 7 | 1:10–1:20 | Hero: "But nature never framed a woman's heart / Of prouder stuff than that of Beatrice" **(DROP)** | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[URSULA — LILLITH]` `[BUSH]`. Wide, 24mm: the two women small in the foreground, faces calm; 4 m behind them at the hedge, the bush, its leaves trembling slightly. | **Hold the wide, then at about 3.5 s, on "PROUD-er" and the music hit, a hard crash-zoom past the two women that lands with the bush filling the frame** + the bush's trembling leaves go dead still the instant the zoom lands + focus locks razor-sharp on the matte leaves |
| 8 | 1:20–1:30 | Hero: "Disdain and scorn ride sparkling in her eyes" | `[STYLE]`. Extreme close-up, 100mm macro: Madelyn's eyes peering through a gap in dark boxwood leaves and pale honeysuckle buds, unblinking, the rest of her face hidden. | Locked macro + her eyes do not move or blink + on "SPARK-ling", two tiny crisp four-point glints flash, one on each eye, then vanish |
| 9 | 1:30–1:40 | Hero: "Therefore let Benedick, like cover'd fire, / Consume away in sighs" | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[URSULA — LILLITH]` `[BUSH]`. Medium two-shot beside a potted lemon tree, 50mm; the bush about 2.5 m behind them at the hedge. | Static camera + after "sighs", Lillith's shoulders rise and drop once in a flat mechanical sigh, her face unchanged; Rubella does not look at her + soft sunlight slides on the silk |
| 10 | 1:40–1:50 | (walking beat) | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[URSULA — LILLITH]` `[BUSH]`. Wide, 28mm, down the gravel walk between symmetrical cypresses toward the fountain: the two women walking away from camera, the bush 2 m behind them on the hedge line. | Smooth dolly parallel to the walk + the two stroll away and the bush glides along the hedge line at exactly their pace, upright, the pot never lifting + a faint trail of gravel dust behind the pot only |
| 11 | 1:50–2:00 | Ursula: "She's limed, I warrant you: we have caught her, madam." | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[URSULA — LILLITH]` `[BUSH]`. Medium two-shot from three-quarter behind, 50mm. The bush is directly behind them, almost touching Lillith's skirt; the horsehair line runs from her pole into its leaves. | Slow push in + Lillith draws the line in hand over hand, and on "MA-dam" the cork float comes out of the leaves into her hand; the bush is not dragged + the line throws a fine glint as it tightens |
| 12 | 2:00–2:10 | Hero: "Some Cupid kills with arrows, some with traps." | `[STYLE]` `[SET]` `[HERO — RUBELLA]` `[URSULA — LILLITH]` `[BUSH]`. Medium wide by a classical stone urn, 35mm: the two starting toward the loggia, the bush standing exactly where they stood. | Static camera + the two walk out of frame right, and on "TRAPS" Rubella flips the card over her shoulder to show THE END, without looking back + the laminate flashes once in the sun |
| 13 | 2:10–2:20 | Beatrice: "What fire is in mine ears? Can this be true?" | `[STYLE]` `[SET]` `[BUSH]`. Wide to medium, 35mm: the empty gravel walk, the bush alone in the middle. No person visible. | Static camera + after "TRUE?", Madelyn rises straight up out of the bush, leaves and honeysuckle petals in her hair, the skull tote on her shoulder, her grin unchanged + two boxwood leaves drift down onto her shoulder |
| 14 | 2:20–2:30 | Beatrice: "Contempt, farewell! and maiden pride, adieu!" **(DROP)** | `[STYLE]` `[SET]` `[BEATRICE — MADELYN]` `[BUSH]`. Locked medium close-up, 65mm: Madelyn standing beside the bush, leaves in her hair, golden backlight from camera-left. No petals yet. | Locked camera + she lifts the bush by one handle and tosses it aside out of frame left without looking at it, the tote staying on her shoulder + **on "a-DIEU" and the music hit, at about 3.5 s, a high-speed burst of crimson and blush rose petals erupts around her against the golden backlight, while her face does not change** |
| 15 | 2:30–2:40 | Beatrice: "And, Benedick, love on; I will requite thee" | `[STYLE]` `[SET]` `[BEATRICE — MADELYN]`. Medium, 50mm: Madelyn facing camera, petals still drifting, leaves in her hair. | Slow relentless push in to a deadpan close-up + she looks straight into the lens and does not move + the last petals drift past out of focus; hold, then cut to black in the edit at 2:40 |

---

## 4. The two drops (spelled out)

- **Seg 7 · 1:10–1:20, "Of prouder stuff than that of Beatrice."** The wide holds until about
  1:13.5. On the stressed "**PROUD**-er" and the first music hit, the camera crash-zooms past
  both women onto the bush, which goes dead still the instant the zoom lands. Nobody turns.
- **Seg 14 · 2:20–2:30, "Contempt, farewell! and maiden pride, adieu!"** Madelyn tosses the
  bush aside first. On the stressed "a-**DIEU**", about 2:23.5, with the second music hit, rose
  petals burst around her. Her face doesn't change. These petals are the only vivid colour in
  the whole piece.

---

## 5. Editing notes

- **Hard cuts only.** Every segment change is a hard cut on the 10 s boundary. No dissolves, no
  fades. The single exception is the end: seg 15 cuts to black in the edit at 2:40, and the
  clip itself never fades.
- **Segment 0 is the joint with the song.** It starts on the *Double, Double* track's final
  eruption steam. If that video is cel-shaded, hard-cut from cel to photoreal on its last beat,
  and seg 0 picks up in photoreal steam.
- **Where the dialogue sits.** The spoken lines lead and are recorded as a separate, dry track,
  laid over muted clips. Each line starts near the top of its segment and runs about 3.5 s per
  pentameter line, so most segments are 3.5–7 s of speech and the rest is a held picture. The
  joke usually lives in the hold. Don't stretch the verse to fill the clip.
- **Mouths off.** Rubella's card covers her mouth. Lillith's lines are framed from behind or
  three-quarter (seg 4, 5, 11). Margaret is walking away. Beatrice's lines in seg 13–15 play as
  interior voice-over while her face stays still. No segment needs lip-sync.
- **Gag timing.** Each picture gag lands on a stressed syllable or a full stop, never mid-word.
  The capitalised syllables in the motion prompts (PROUD-er, SPARK-ling, MA-dam, TRAPS, TRUE?,
  a-DIEU) are the cut points.
- **The two music hits.** The bed sits quietly under the speech. It has exactly two hits: seg 7
  on "PROUD-er" (≈1:13.5) and seg 14 on "a-DIEU" (≈2:23.5). Nothing else in the music
  punctuates the picture.
- **Mute all generated clip audio.**

---

## 6. Notes and open questions (not guessed)

1. **Brief paths that don't exist in the repo.** I used the nearest real file for each and
   haven't invented anything to fill the gaps:
   - `scripts/much-ado-3-1.md` → used `ideas/much-ado-gulling-of-beatrice.md`, the owner script.
     Its lines are used exactly.
   - `agents/visual-gag-writer.md` and `agents/script-editor.md` → not found. Used the script's
     own "Rules (per Script Editor)" section and `.claude/agents/wof-writer.md`.
   - `songs/softcore.md` → used `songs/_drawer/Softcore.md` for the one-line character-block
     format.
   - **Staging-reference photos:** none are in the repo, so no blocking here comes from them.
   - **ALT for segment 13** ("bush upgrades to bench → tower", or balcony): neither idea is in
     any Much Ado file in the repo. I left the ALT out rather than guess what it means. Point me
     at the source and I'll add it.
2. **Madelyn's gown colour.** The brief asks for gowns in muted cream and sage. Her bible sheet
   (warm colours, mismatched) and the current production bible give her **mustard and rust with
   a green scarf**, and that's what the block uses. `prompts/much-ado-gulling-motion.md` has her
   in sage velvet instead. If she should match the cream-and-sage palette, swap "warm mustard and
   rust with a green scarf, layered and slightly mismatched" for "soft sage-green silk velvet".
3. **Rod vs. reel.** The script says Lillith "reels in the line slowly" (seg 11), which implies a
   reel. The production bible still lists the reel choice as an open decision. The shooting
   script and the existing motion prompts chose a reel-less period pole with a hand-over-hand
   haul. **These blocks use the pole.** For a reel, swap "no reel" for "a brass centerpin reel"
   in the Ursula block and make seg 11 "she cranks the reel slowly".
4. **Timing conflict with the shooting script.** This run puts every segment on a 10 s boundary,
   as asked: seg 0 is 10 s and the scene is 2:40. The shooting script
   (`ideas/much-ado-gulling-of-beatrice-shooting-script.md`) and
   `prompts/much-ado-gulling-motion.md` use a 6 s seg 0, add a seg 16 (the rest of Beatrice's
   speech) and run to 2:51, so every segment there starts 4 s earlier than here. Pick one
   timeline before recording the dialogue track.
5. **The black lace under the gowns.** The blocks follow the production bible: gowns over the
   modern black lace, unboned, no corset. That's the repo's current costume rule for this scene.
6. **The cut joke.** Shorter wins, so the second-best jokes used in the earlier prompt file are
   dropped here: the beige skull tote peeking out of the bush (segs 4–12) and the falconer's glove
   from the tote in seg 15. Each segment now carries the script's one gag.
7. **Seg 15 ends on an open rhyme.** The script stops on "I will requite thee", whose rhyme
   ("…shall incite thee") is the next line in the play. Ending on the stare is deliberate, and
   it's the owner's script, so it's unchanged here.
