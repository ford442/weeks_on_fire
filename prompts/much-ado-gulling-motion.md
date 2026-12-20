# Much Ado 3.1 — Imagine stills and clips

Copy-ready **Grok Imagine** image prompts and image-to-video prompts for *Much Ado About Nothing* 3.1, "The Gulling of Beatrice."

Source timeline, lines and gags: [`ideas/much-ado-gulling-of-beatrice-shooting-script.md`](../ideas/much-ado-gulling-of-beatrice-shooting-script.md).
Owner script: [`ideas/much-ado-gulling-of-beatrice.md`](../ideas/much-ado-gulling-of-beatrice.md).
Vocal bed (separate from these clips): [`ideas/much-ado-vocal-delivery.md`](../ideas/much-ado-vocal-delivery.md).
Farm: picture → [#22](https://github.com/ford442/weeks_on_fire/issues/22). The dialog bed, if generated, goes to songs → [#18](https://github.com/ford442/weeks_on_fire/issues/18) / [#33](https://github.com/ford442/weeks_on_fire/issues/33). Never [#42](https://github.com/ford442/weeks_on_fire/issues/42).

`id` much-ado-gulling · `world` Leonato's garden, Messina · `length` 2:51 (short 2:36) · `laugh:` *A bush sneaks up behind two ladies and they never notice.* · `drop:` seg 7 **transforms** (the frame snaps onto the bush and it freezes); seg 14 **appears** (rose petals burst; her face does not move) · `end reaction:` none · `do-not` lip-sync, open the tote, set the tote down, use the safety glasses, call anyone sisters, bring the building (no mug, no basket, no soldering iron), explain why a younger Rubella is in the garden · `promote?: no`

Not a cutaway. This file does not end in `-segments.md`, so it is not on the catalog allowlist and `xai-batch.py` will not run it. Paste one fence at a time.

## Costume call

The shooting script's paste blocks replace the lace with full period gowns and a structured bodice. The Vale sheets say **no corset, no century costume**. These prompts use the costume companion's fix, the same one *Double, Double* uses for the witch robes: the garden gown goes **over** the modern black lace. Lace shows at the throat and the wrists. The bodice is loose, high-waisted and unboned. Lillith's safety glasses stay pushed up and are never used. The looks follow the production bible: Rubella's hair down under a thin gold circlet; Madelyn in warm mustard and rust with a green scarf and the skull tote; Margaret a waiting-gentlewoman with no apron. Everything else follows the shooting script: wooden pole, no reel, no hook; sun from camera-left; mouths off.

## How to generate

1. **Image.** Paste an `Image` fence. 16:9, except the four reference stills, which are 9:16.
2. **Video.** Use that still as the first frame. Paste the matching `Video` fence. Duration is the first line of the fence (6, 10 or 15 seconds). Mute the clip's own audio. Dialog and the consort bed are recorded separately.
3. **Last still** is the frame the clip should land on. Generate it only when a video drifts. The next clip does not always start on it: the bush changes place between cuts, and only seg 10 shows it move.

Generate the four reference stills first, then 07, 10, 14 and 08, then the rest in order.

## Paste blocks

Repeat these inside every prompt that needs them. The fences below already contain them.

**[STYLE]** `Photoreal cinematic period drama, soft Italian afternoon light, shallow depth of field, 16:9, fine grain`

**[SET]** `a late-16th-century Messina villa garden, pale limestone loggia soft in the background, a straight pale-cream gravel walk, low clipped boxwood parterres, slender Italian cypresses, lemon trees in terracotta pots, a dense honeysuckle arbor on the left of the walk, a distant carved white marble fountain, warm late-afternoon sun from camera-left, long soft shadows`

**[RUBELLA]** `Rubella as Hero, a glamorous exhausted woman with long dark hair worn down under a thin gold circlet, blood-red lipstick, expression of patient resignation, lids slightly low, mouth closed, a muted ivory-cream silk damask garden gown with a loose unboned high waist worn over a modern black lace long-sleeve evening dress, the black lace one stop darker than Lillith's and showing at the throat and the wrists, black heels, a glossy clear-laminated cue card held up at mouth height so the mouth is covered`

**[LILLITH]** `Lillith as Ursula, a glamorous woman with long dark hair worn down, flawless never-smudged mascara, a bright conspiratorial half-smile, safety glasses pushed up into her hair and never used, mouth closed, a muted sage linen garden gown with a loose unboned high waist worn over a modern black lace dress one stop lighter than Rubella's, black lace showing at the throat and the cuffs, black heels, a slender tapered wooden fishing pole with a fine horsehair line and a small cork float, no reel, no hook`

**[MADELYN]** `Madelyn as Beatrice, a cheerful woman with hair doing whatever it is doing, a wide genuine fixed grin, mouth closed, a layered, slightly mismatched garden gown in warm muted mustard and rust with a green scarf, an enormous beige canvas tote bag with a large moulded 3D skull on the side hanging from her shoulder, the tote never set down and never opened toward the camera`

**[YOUNG RUBELLA]** `young Rubella as Margaret, a young woman with long dark hair in a neat low plait under a white linen cap, the same flat bored face as adult Rubella, mouth closed, a waiting-gentlewoman's muted sage linen bodice over a pale cream pleated skirt, black lace at the collar, no apron`

**[BUSH]** `one small waist-high spherical boxwood topiary in a weathered terracotta pot with two handles, matte dark green, obviously portable, slightly too neat`

**[TELL]** `a corner of the beige tote and its moulded skull showing through the leaves on the bush's left side`

**End every prompt:** `Mouths closed. Nobody looks at the bush. Nobody looks at the camera except seg 15 and seg 16. No corset, no logos, no modern objects except the laminated card and the safety glasses.`

The card has no words except where a prompt says so. Seg 2 is a stick diagram (a walk, an arbor, a round bush). Seg 6 is one pencil tick. Seg 12 flips to a blank cream face; add "THE END" in the edit if you want the capitals. The bush is the joke either way.

## Hardeners

Reroll when any of these happen. Paste the matching line onto the end and run it again.

- A face reacts, smiles wider, or turns toward the bush → `faces stay exactly as they started, nobody turns toward the bush`
- Rubella's mouth is visible or moving → `the laminated card covers her mouth, mouth closed behind it`
- The lace disappears, or a corset appears → `black lace visible at the throat and the wrists, loose unboned high waist, no corset`
- Madelyn's gown comes back sage, green or velvet → `a layered garden gown in warm muted mustard and rust with a green scarf`
- The tote leaves her shoulder, or we see inside it → `the beige skull tote stays on her shoulder, we never see inside the bag`
- The bush slides across open gravel, or the pot lifts → `the pot stays on the gravel at the hedge line, it never lifts, it never crosses the open walk`
- Lillith puts the glasses on, or the line has a hook or a reel → `safety glasses stay pushed up in her hair, cork float only, no hook, no reel`
- Heels wobble → `black heels stay flat and she never slips`
- Petals appear before seg 14, or any other vivid color → `the only vivid color in the scene is the rose-petal burst, and only in that clip`
- Text other than the one tick or the stick diagram comes back garbled → drop the words and composite them

## Reference stills (image only, generate first)

Grey studio, 9:16. Lock these before any garden shot. No video.

**R1 · Rubella**

```
Photoreal full-length costume still, 9:16, plain neutral grey studio, soft even light. Rubella as Hero, a glamorous exhausted woman with long dark hair worn down under a thin gold circlet, blood-red lipstick, expression of patient resignation, lids slightly low, mouth closed, a muted ivory-cream silk damask garden gown with a loose unboned high waist worn over a modern black lace long-sleeve evening dress, the black lace showing at the throat and the wrists, black heels, a glossy clear-laminated cue card held up at mouth height so the mouth is covered. Standing straight, facing camera, card blank. No corset, no logos, no set.
```

**R2 · Lillith**

```
Photoreal full-length costume still, 9:16, plain neutral grey studio, soft even light. Lillith as Ursula, a glamorous woman with long dark hair worn down, flawless never-smudged mascara, a bright conspiratorial half-smile, safety glasses pushed up into her hair and never used, mouth closed, a muted sage linen garden gown with a loose unboned high waist worn over a modern black lace dress, black lace showing at the throat and the cuffs, black heels, a slender tapered wooden fishing pole with a fine horsehair line and a small cork float, no reel, no hook. Standing straight, facing camera. No corset, no logos, no set.
```

**R3 · Madelyn**

```
Photoreal full-length costume still, 9:16, plain neutral grey studio, soft even light. Madelyn as Beatrice, a cheerful woman with hair doing whatever it is doing, a wide genuine fixed grin, mouth closed, a layered, slightly mismatched garden gown in warm muted mustard and rust with a green scarf, an enormous beige canvas tote bag with a large moulded 3D skull on the side hanging from her shoulder. Standing straight, facing camera, one hand resting on the tote strap. The tote is not open. No logos, no set.
```

**R4 · young Rubella**

```
Photoreal full-length costume still, 9:16, plain neutral grey studio, soft even light. young Rubella as Margaret, a young woman with long dark hair in a neat low plait under a white linen cap, the same flat bored face as adult Rubella, mouth closed, a waiting-gentlewoman's muted sage linen bodice over a pale cream pleated skirt, black lace at the collar, no apron. Standing straight, facing camera. No logos, no set.
```

## Timeline

| Seg | Time | Clip | Picture | Sync, inside the clip |
|---|---|---|---|---|
| 00 | 0:00–0:06 | 6 s | Steam clears onto the arbor | clear at 5 s |
| 01 | 0:06–0:16 | 10 s | Margaret walks off at Rubella's pace | first step at 2 s |
| 02 | 0:16–0:26 | 10 s | The diagram on the card | tap at 4 s |
| 03 | 0:26–0:36 | 10 s | Madelyn crouch-sprints and dives | sprint at 3 s, dive at 7 s |
| 04 | 0:36–0:46 | 10 s | The cast; the bush is out | float lands at 4 s |
| 05 | 0:46–0:56 | 10 s | The bush is closer | bush already there on frame 1 |
| 06 | 0:56–1:06 | 10 s | One tick on the card | tick at 4 s |
| 07 | 1:06–1:16 | 10 s | **Drop.** Crash-zoom onto the bush | zoom lands at 4 s |
| 08 | 1:16–1:26 | 10 s | Eyes through the leaves | glints at 3 s |
| 09 | 1:26–1:36 | 10 s | One flat sigh | shoulders drop at 4 s |
| 10 | 1:36–1:46 | 10 s | The bush glides behind them | glide the whole clip |
| 11 | 1:46–1:56 | 10 s | The line comes in hand over hand | cork out of the leaves at 7 s |
| 12 | 1:56–2:06 | 10 s | They leave; the bush stays | card flips at 4 s |
| 13 | 2:06–2:16 | 10 s | She rises out of the bush | rise at 4 s |
| 14 | 2:16–2:26 | 10 s | **Drop.** She sets the bush aside; petals burst | petals at 3 s |
| 15 | 2:26–2:36 | 10 s | The glove comes out of the tote | glove on at 6 s |
| 16 | 2:36–2:51 | 15 s | The stare; a petal settles | petal lands at 8 s; cut to black in the edit |

---

## 00 — Steam · 0:00–0:06

**Job:** the cauldron steam from *Double, Double* rolls off and the garden is underneath it. Arbor side first.
**Clip:** 6 s. No people. **Mouths:** none.

**Image**

```
Photoreal cinematic film still, 16:9. The whole frame is thick white cauldron steam, dense enough to hide the set, with warm late-afternoon sunlight glowing through it from camera-left. No people, no text, no logos.
```

**Video**

```
6-second clip, image to video, locked camera, no cut. The white steam rolls out of frame to the right and reveals a late-16th-century Messina villa garden: the honeysuckle arbor appears first, then the pale-cream gravel walk, boxwood, cypresses, lemon pots and a distant white marble fountain. Warm late-afternoon sun from camera-left, long soft shadows. Fully clear by five seconds. No people. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9. The steam is gone. A late-16th-century Messina villa garden, the honeysuckle arbor filling the left of frame, a straight pale-cream gravel walk, low boxwood, cypresses, lemon trees in terracotta, a distant white marble fountain, pale limestone loggia soft behind. Warm late-afternoon sun from camera-left, long soft shadows. Empty of people. No text, no logos.
```

## 01 — Run thee to the parlour · 0:06–0:16

**Job:** Rubella sends Margaret off. Margaret nods once and walks away at exactly Rubella's unhurried pace. Nobody remarks that they have the same face.
**Clip:** 10 s. **Mouths:** none. The card covers Rubella. Margaret's line is over her shoulder, back to camera.

**Image**

```
Photoreal cinematic film still, 16:9, medium wide, eye level, 35mm. Rubella as Hero, a glamorous exhausted woman with long dark hair worn down under a thin gold circlet, blood-red lipstick, expression of patient resignation, lids slightly low, mouth closed, a muted ivory-cream silk damask garden gown with a loose unboned high waist worn over a modern black lace long-sleeve evening dress, the black lace showing at the throat and the wrists, black heels, a glossy clear-laminated cue card held up at mouth height so the mouth is covered. Beside her, facing her, young Rubella as Margaret, a young woman with long dark hair in a neat low plait under a white linen cap, the same flat bored face as adult Rubella, mouth closed, a waiting-gentlewoman's muted sage linen bodice over a pale cream pleated skirt, black lace at the collar, no apron. They stand on a pale-cream gravel walk. Arched limestone loggia steps behind them. Warm late-afternoon sun from camera-left, long soft shadows, honeysuckle arbor at frame left, lemon pots at frame right. Shallow depth of field. Mouths closed. No corset, no logos, no words on the card.
```

**Video**

```
10-second clip, image to video, static medium wide, no cut. Young Rubella nods once, then walks away toward the limestone loggia at exactly the same unhurried pace as the woman who sent her, speaking over her shoulder with her back to camera. Rubella does not move and does not turn her head. Dust motes drift in the sunbeam from camera-left. Mouths closed, the card stays over Rubella's mouth. Black heels stay flat. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, the same medium wide. Rubella has not moved, card still at her mouth, face unchanged. Young Rubella is several steps toward the loggia, back to camera, same unhurried pace, black lace collar visible. Warm late-afternoon sun from camera-left. No text, no logos.
```

## 02 — The briefing · 0:16–0:26

**Job:** Rubella shows Lillith the plan on the card. The plan is a drawing of a bush.
**Clip:** 10 s. **Mouths:** none.

**Image**

```
Photoreal cinematic film still, 16:9, two-shot, eye level, 40mm. Rubella as Hero, glamorous exhausted woman, long dark hair worn down under a thin gold circlet, blood-red lipstick, patient resignation, mouth closed, ivory-cream silk damask gown loose and unboned over a black lace long-sleeve dress, lace at the throat and wrists, black heels, holding a glossy laminated card out toward Lillith. The card shows a simple top-down stick diagram: a straight walk, an arbor, and one little round bush. No words. Lillith as Ursula, glamorous woman, long dark hair worn down, flawless mascara, conspiratorial half-smile, safety glasses pushed up in her hair, mouth closed, sage linen gown loose and unboned over a black lace dress one stop lighter, lace at the throat and cuffs, black heels, wooden fishing pole with a cork float, no reel, no hook. They stand side by side on the gravel walk. Honeysuckle arbor left, lemon pots right, sun from camera-left, long soft shadows. Shallow depth of field. Nobody looks at the camera. No corset, no logos.
```

**Video**

```
10-second clip, image to video. One camera move: a slow lateral track along the two women. One motion: about four seconds in, Rubella taps the drawn bush on the card once with one finger, without looking up. One effect: the sun from camera-left glints off the laminate. Faces unchanged. Mouths closed. Safety glasses stay in Lillith's hair. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, the same two-shot a little further along the track. Rubella's finger rests on the drawn round bush. Lillith looks at the card, half-smile unchanged, glasses still up. Sun glint on the laminate's edge. No words on the card. No logos.
```

## 03 — Like a lapwing · 0:26–0:36

**Job:** Madelyn crouch-sprints the hedge line and dives into the arbor. The two women in front do not turn.
**Clip:** 10 s. **Mouths:** none.

**Image**

```
Photoreal cinematic film still, 16:9, deep-focus wide, 28mm. In the soft foreground, facing camera and not looking back: Rubella as Hero, exhausted, thin gold circlet, blood-red lipstick, ivory-cream damask gown over black lace, card at mouth height; and Lillith as Ursula, mascara, half-smile, safety glasses pushed up, sage linen gown over black lace, wooden pole with a cork float. Far behind them at the hedge edge, Madelyn as Beatrice, cheerful, hair doing whatever it is doing, wide genuine fixed grin, mouth closed, mustard-and-rust gown with a green scarf, an enormous beige canvas tote with a moulded 3D skull on her shoulder, crouched low as if about to run. A late-16th-century Messina garden, honeysuckle arbor to the left, gravel walk, sun from camera-left. She has not dived yet. Mouths closed. No corset, no logos.
```

**Video**

```
10-second clip, image to video, static deep-focus wide, no cut. About three seconds in, Madelyn crouch-sprints along behind the low hedges from the right toward the honeysuckle arbor, the tote riding her shoulder without her steadying it, grin unchanged. About seven seconds in she dives into the arbor. A puff of gravel dust kicks up behind her heels. Rubella and Lillith do not turn and do not react. Mouths closed. Photoreal, sun from camera-left. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, same wide. Rubella and Lillith still face camera, unchanged. The arbor leaves are still shivering. Madelyn is gone. A little gravel dust hangs in the sun from camera-left. No logos.
```

## 04 — Angling · 0:36–0:46

**Job:** Lillith casts at the arbor. There is no water. The bush has appeared, with the skull showing.
**Clip:** 10 s. **Mouths:** none. Her back is to camera.

**Image**

```
Photoreal cinematic film still, 16:9, over Lillith's shoulder toward the arbor, 50mm. Lillith as Ursula, seen from behind, sage linen gown over black lace, safety glasses in her hair, a slender wooden fishing pole angled back ready to cast, horsehair line, cork float, no reel, no hook. Just outside the arbor mouth, far background: one small waist-high spherical boxwood topiary in a weathered two-handled terracotta pot. A corner of a beige tote and its moulded skull shows through the leaves on the bush's left side. Gravel walk, honeysuckle, sun from camera-left, no water anywhere. Shallow depth of field, the arbor softer than her shoulder. No logos.
```

**Video**

```
10-second clip, image to video. One camera move: a gentle pan that follows the cast. One motion: Lillith casts the pole in one calm arc. One effect: the cork float lands on the gravel at the arbor's edge about four seconds in, and the horsehair line catches one filament of backlight. No water. The bush does not move. The skull stays visible in the leaves. She does not look at it. Mouth closed. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, over her shoulder. The cork float rests on the gravel at the arbor's edge. The line runs from her pole to the float. The topiary sits just outside the arbor, skull corner in the leaves. Sun from camera-left. No water. No logos.
```

## 05 — The quiz · 0:46–0:56

**Job:** Lillith asks the question like a quiz item. The bush is simply closer than it was. It does not move on camera.
**Clip:** 10 s. **Mouths:** none. Three-quarter from behind.

**Image**

```
Photoreal cinematic film still, 16:9, medium wide, three-quarter from behind, 35mm. Rubella and Lillith stand on the gravel walk facing up the garden, gowns over black lace, card at Rubella's mouth, pole in Lillith's hand, safety glasses up, heels flat. In the soft background at the hedge edge, the waist-high boxwood topiary in its two-handled pot is clearly closer than the arbor mouth, about six metres behind them. The beige skull shows through the leaves on the bush's left. Honeysuckle, cypresses, sun from camera-left, long shadows. Mouths closed. Nobody looks at the bush. No corset, no logos.
```

**Video**

```
10-second clip, image to video, locked frame, no cut. Lillith turns her head toward Rubella as if reading a question off a card. A breeze moves the honeysuckle. The bush does not move. Nobody looks at it. Faces otherwise unchanged. Mouths closed. Sun from camera-left. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, same locked frame. Lillith's head is turned toward Rubella. The topiary is still at the hedge, skull corner visible, unmoved. Breeze in the honeysuckle. No logos.
```

## 06 — So says the prince · 0:56–1:06

**Job:** Rubella checks the card and makes one tick. The bush is another metre closer, out of focus.
**Clip:** 10 s. **Mouths:** none.

**Image**

```
Photoreal cinematic film still, 16:9, medium on Rubella, 65mm, shallow depth of field. Rubella as Hero, exhausted, thin gold circlet, blood-red lipstick, ivory-cream damask over black lace, lace at throat and wrists, card held at mouth height, blank side out, mouth covered. Behind her, soft, the topiary is about five metres off at the hedge, skull corner just readable in the blur. Lemon pots, sun from camera-left catching her pearls and the laminate edge. A grease pencil is in her other hand, not yet used. Mouth closed. No corset, no logos, no words.
```

**Video**

```
10-second clip, image to video. One camera move: a slow push in on Rubella. One motion: she lowers the card, makes one short pencil tick on it about four seconds in, and raises the card to her mouth again. One effect: sun glints off the laminate edge. She does not turn around. The bush does not move. Mouth closed behind the card. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, closer on Rubella. The card is back at her mouth. One plain pencil tick is visible on it, and no words. The blurred topiary sits nearer than in the start still. Sun from camera-left. No logos.
```

## 07 — Drop · prouder · 1:06–1:16

**Job:** the frame snaps past the women onto the bush, and the bush goes still. Visible with the sound off.
**Clip:** 10 s. **Drop:** transforms. **Mouths:** none.
**Laugh still works mute:** the picture lunges at a shrub and the shrub freezes.

**Image**

```
Photoreal cinematic film still, 16:9, wide, 24mm. Rubella and Lillith small in the foreground on the gravel walk, gowns over black lace, card up, pole in hand, faces calm, not looking back. Four metres behind them at the hedge: the waist-high boxwood topiary in a two-handled terracotta pot, leaves trembling slightly, a corner of the beige skull tote showing on the bush's left. Cypresses, honeysuckle, fountain far off, warm sun from camera-left, long shadows. Mouths closed. No corset, no logos.
```

**Video**

```
10-second clip, image to video. One camera move: hold the wide for about four seconds, then a hard crash-zoom past the two women that lands filling the frame with the topiary. One motion: the trembling leaves go dead still the instant the zoom arrives. One effect: focus locks sharp on the matte leaves and the moulded skull peeking out. Rubella and Lillith are gone from frame by the end and never turn. Mouths closed. Photoreal, sun from camera-left. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, the topiary filling the frame. Waist-high spherical boxwood in a weathered two-handled terracotta pot, leaves dead still, a corner of a beige tote and a moulded skull sharp on the left side of the leaves. Warm sun from camera-left. No people. No logos.
```

## 08 — Sparkling · 1:16–1:26

**Job:** her eyes, through the leaves. Two small glints. She does not blink.
**Clip:** 10 s. **Mouths:** none. The rest of her face stays hidden.

**Image**

```
Photoreal cinematic film still, 16:9, extreme close-up, 100mm macro. Madelyn's eyes peer through a gap in dark boxwood leaves and pale honeysuckle buds, unblinking, the rest of her face hidden. The eyes are calm. No glints yet. A sliver of beige canvas at the edge of the leaves. Soft garden bokeh, warm sun from camera-left. No text, no logos.
```

**Video**

```
10-second clip, image to video, locked macro, no cut. Her eyes do not move and do not blink. About three seconds in, two tiny crisp four-point glints flash on the eyes, one each, small and brief, not cartoon sparks. Then the eyes are plain again and still. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, the same macro. Eyes still open, unblinking, glints gone. Boxwood and honeysuckle hold the frame. No logos.
```

## 09 — Cover'd fire · 1:26–1:36

**Job:** Lillith demonstrates a sigh. One rise and drop of the shoulders. The face does not join in.
**Clip:** 10 s. **Mouths:** none. The sigh is a sound, added in the edit, not a mouth.

**Image**

```
Photoreal cinematic film still, 16:9, medium two-shot, 50mm. Rubella and Lillith stand beside a potted lemon tree. Ivory-cream damask over black lace, card at Rubella's mouth. Sage linen over black lace, safety glasses up, pole held quiet, Lillith's shoulders level. Two and a half metres behind them at the hedge, the topiary, skull corner in the leaves. Limestone balustrade, sun from camera-left. Mouths closed. Nobody looks at the bush. No corset, no logos.
```

**Video**

```
10-second clip, image to video, static medium, no cut. About four seconds in, Lillith's shoulders rise and drop once, a flat mechanical sigh, and her face does not change. Rubella does not look at her. The bush does not move. One effect: soft sun slides on the silk of Rubella's gown. Mouths closed. Glasses stay up. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, same medium. Lillith's shoulders are level again. Faces identical to the start. The topiary still 2.5 metres back, skull showing. Sun from camera-left. No logos.
```

## 10 — The walk · 1:36–1:46

**Job:** the only time the bush moves on camera. It glides. The pot never lifts.
**Clip:** 10 s. **Mouths:** none. Their backs are to camera.

**Image**

```
Photoreal cinematic film still, 16:9, wide, 28mm, looking down the gravel alley between symmetrical cypresses toward the marble fountain. Rubella and Lillith walk away from camera, gowns over black lace, card still up, pole in hand, heels flat. Two metres behind them, on the hedge line and not on the open gravel, the waist-high topiary in its two-handled pot, skull corner showing, not yet moving. Warm late-afternoon sun from camera-left, long shadows stretching ahead of them. No logos.
```

**Video**

```
10-second clip, image to video. One camera move: a smooth dolly parallel to the walk, matching their pace. One motion: the two women stroll away at a steady walk, and the topiary glides along the hedge line at exactly their pace, two metres behind, without wobbling. One effect: a faint trail of gravel dust behind the pot only. The pot never lifts and never crosses the open walk. They do not look back. Mouths closed. Heels never slip. Photoreal, sun from camera-left. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, further down the same alley. The two women and the topiary keep the same spacing, pot on the gravel at the hedge, a little dust settled behind it. Fountain nearer. Sun from camera-left. No logos.
```

## 11 — She's limed · 1:46–1:56

**Job:** the bush is against her skirt. She draws the line in by hand. Nothing is hooked.
**Clip:** 10 s. **Mouths:** none.

**Image**

```
Photoreal cinematic film still, 16:9, medium two-shot, three-quarter from behind, 50mm. Rubella and Lillith on the walk, gowns over black lace, glasses up, card at Rubella's mouth. The topiary is directly behind them, almost touching Lillith's skirt. The horsehair line runs from the pole into the leaves. Cork float hidden in the bush. Skull corner on the left of the leaves. Sun from camera-left. Mouths closed. Nobody looks down at the pot. No reel, no hook, no corset, no logos.
```

**Video**

```
10-second clip, image to video. One camera move: a slow push in. One motion: Lillith draws the line in hand over hand, calm, and about seven seconds in the cork float comes out of the leaves into her hand. One effect: the line tightens and throws a fine glint. The bush does not get dragged. It stays where it is. Nobody looks at it. Mouths closed. No hook, no reel. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, closer three-quarter. The cork float is in Lillith's hand. The topiary is still almost touching her skirt, skull showing, unmoved. Sun from camera-left. No logos.
```

## 12 — Arrows and traps · 1:56–2:06

**Job:** they walk out. The bush stays exactly where they stood. The card flips to a blank face.
**Clip:** 10 s. **Mouths:** none.
Add "THE END" on the flipped card in the edit if the capitals are wanted. The picture works without them.

**Image**

```
Photoreal cinematic film still, 16:9, medium wide, 35mm, static. Rubella and Lillith are just starting toward the limestone loggia, gowns over black lace, card still showing its blank side at Rubella's mouth, pole in Lillith's hand. Beside a classical stone urn, the topiary stands exactly where the women were, skull corner in the leaves. Sun from camera-left, long shadows. Mouths closed. No words, no logos.
```

**Video**

```
10-second clip, image to video, static camera, no cut. The two women walk out of frame right at an unhurried pace. About four seconds in, Rubella flips the card over her shoulder without looking back. The flipped face is plain cream, no letters. The laminate flashes once in the sun. The topiary stays exactly where it is and does not move. Mouths closed. Photoreal. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, the same static wide, now empty of people. The topiary stands alone by the stone urn, skull corner showing. The loggia is empty. Sun from camera-left. No text, no logos.
```

## 13 — What fire is in mine ears · 2:06–2:16

**Job:** the walk is empty. Then Madelyn stands up out of the bush. The tote comes up with her.
**Clip:** 10 s. **Mouths:** none. Her speech is voice-over.

**Image**

```
Photoreal cinematic film still, 16:9, wide to medium, 35mm. An empty pale-cream gravel walk. In the middle, one waist-high spherical boxwood topiary in a two-handled terracotta pot. No person visible. Honeysuckle arbor left, lemon pots, distant fountain, warm sun from camera-left, long shadows. No text, no logos.
```

**Video**

```
10-second clip, image to video, static camera, no cut. The walk stays empty for about four seconds. Then Madelyn rises straight up out of the topiary: mustard-and-rust gown with a green scarf, hair doing whatever it is doing with leaves and honeysuckle petals caught in it, wide genuine fixed grin, mouth closed, the enormous beige skull tote already on her shoulder. She does not look surprised. Two boxwood leaves drift down and settle on her shoulder. The pot stays upright. Photoreal, sun from camera-left. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, medium. Madelyn stands up out of the topiary, leaves and a honeysuckle petal in her hair, grin fixed, mouth closed, beige skull tote on her shoulder. The pot is upright around her. Sun from camera-left. No logos.
```

## 14 — Drop · adieu · 2:16–2:26

**Job:** she sets the bush aside. Rose petals burst. Her face does not change. This is the only vivid color in the scene.
**Clip:** 10 s. **Drop:** appears. **Mouths:** none.
**Laugh still works mute:** she puts the bush away and the garden throws flowers at her, and she does not notice.

**Image**

```
Photoreal cinematic film still, 16:9, medium close-up, 65mm, locked. Madelyn as Beatrice stands beside the topiary, mustard-and-rust gown and green scarf, leaves in her hair, wide genuine fixed grin, mouth closed, beige skull tote on her shoulder, one hand not yet on the pot. Golden backlight from camera-left. The garden behind her is cream, sage, limestone and evergreen. No petals yet. No logos.
```

**Video**

```
10-second clip, image to video, locked camera, no cut. She lifts the topiary by one handle and sets it upright just out of frame left. The tote stays on her shoulder. About three seconds in, a high-speed burst of crimson Gallica and blush Damask rose petals erupts around her against the golden backlight. Her face does not change and she does not look at the petals. The pot does not spill. Photoreal. No logos. No other vivid color.
```

**Last still**

```
Photoreal cinematic film still, 16:9, same medium close-up. Madelyn unchanged, grin fixed, tote on her shoulder, the bush gone. Crimson and blush rose petals hang in the air around her, backlit from camera-left. No logos.
```

## 15 — Taming my wild heart · 2:26–2:36

**Job:** one thing comes out of the tote. A falconer's glove. She does not look at it. We never see inside the bag.
**Clip:** 10 s. **Mouths:** none.
Short version: hold the last four seconds and cut to black in the edit at 2:36. Do not ask the model to fade out.

**Image**

```
Photoreal cinematic film still, 16:9, medium, 50mm. Madelyn faces camera, mustard-and-rust gown and green scarf, leaves in her hair, wide genuine fixed grin, mouth closed. A few crimson and blush petals still drift. Her right arm is inside the beige skull tote up to the elbow. The bag's opening faces her body, not the lens, so the inside is hidden. The tote hangs from her shoulder. Garden soft behind, sun from camera-left. No logos.
```

**Video**

```
10-second clip, image to video. One camera move: a slow relentless push in. One motion: she draws a plain brown leather falconer's glove out of the tote and pulls it onto her left hand, finished about six seconds in, without looking at it. One effect: the last petals drift past out of focus. The tote stays on her shoulder and we never see inside it. She is already facing camera and her grin does not change. Mouth closed. Photoreal, sun from camera-left. No logos.
```

**Last still**

```
Photoreal cinematic film still, 16:9, closer medium. Madelyn looks into the lens, grin fixed, mouth closed, leaves in her hair, a brown leather falconer's glove on her left hand, the beige skull tote still on her shoulder and closed to camera. A few petals out of focus. Sun from camera-left. No logos.
```

## 16 — Better than reportingly · 2:36–2:51

**Job:** she holds the look. One petal lands and stays. The cut to black is three seconds after the last word, done in the edit, not in the clip.
**Clip:** 15 s. **Mouths:** none. **End reaction:** none.

**Image**

```
Photoreal cinematic film still, 16:9, extreme close-up, 85mm. Madelyn's face fills the frame, looking straight into the lens, wide genuine fixed grin, mouth closed, a honeysuckle petal and a few boxwood leaves still in her hair. The brown leather glove is raised beside her cheek, not touching it. Garden soft behind. Warm sun from camera-left. No text, no logos.
```

**Video**

```
15-second clip, image to video, locked close-up, no cut, no fade. She holds direct eye contact with the lens and does not move. About eight seconds in, one honeysuckle petal drifts down and settles on her cheek and stays. Grin unchanged. Mouth closed. The glove does not move. Photoreal, sun from camera-left. No logos. Leave the black for the edit.
```

**Last still**

```
Photoreal cinematic film still, 16:9, the same extreme close-up. One honeysuckle petal rests on her cheek. She is still looking into the lens, grin fixed, mouth closed, glove beside her face. No logos.
```
