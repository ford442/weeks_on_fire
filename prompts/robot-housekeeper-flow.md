# Robot Housekeeper: *The Crate*, Google Flow pack

Paste-ready **Google Flow** prompts for all of Scene 1 (2:48, 13 clips): Selvi arrives, tidies, and wears the television. Script and locks: [`ideas/robot-housekeeper.md`](../ideas/robot-housekeeper.md). The Grok version of clips 10 to 13 stays in [`robot-housekeeper-tv-motion.md`](robot-housekeeper-tv-motion.md). Picture [#22](https://github.com/ford442/weeks_on_fire/issues/22), never #42. `promote?: no`. Nothing here has been generated yet.

**Before you spend credits:** the scene file still asks for a Tamil reader to check the name, the sari drape and the voice casting. The sari and voice are fixed in steps 1 and 2 below, so that is the moment to ask.

## Flow settings

From Google's Flow help pages, read 2027-01-01. Check the prompt box, since costs change.

| Setting | Use |
|---|---|
| Model | **Omni Flash 1.2**. It takes 3 to 15s clips and named voices. Veo 3.1 Lite stops at 8s. |
| Mode | **Video → Ingredients**, every clip. Voices give an error in Frames mode. |
| Shape | 16:9, on the web |
| Drafts | 360p, 2 outputs |
| Finals | Upscale the 360p take you chose (1080p, or 4K on Ultra). Running the prompt again at 720p gives you a different performance. |

| One take of all 13 clips | Credits |
|---|---|
| 360p | 226 |
| 720p | 678 |
| Upscale 360p to 1080p | 48 |
| Upscale 360p to 4K | 890 |

Images cost no credits; they have a daily limit. Flow's help does not say how many ingredients one video can take. If it refuses, drop the room first: it is already in the board.

**Every `@Name` must be a real link.** After pasting, retype each `@` and pick the asset from the menu, or it may be read as plain text. Use the asset names below exactly.

## Order of work

1. Make the voices, the characters and the room (next three sections).
2. Make **Board11** and run **clip 13, then clip 11**. This is the test. If a woman with a television for a head isn't someone you'd like to meet, fix Board11 before going on.
   - **If you already have a good clip 11** (owner has one, 2027-01-01), keep it and make clips 12 and 13 only. Check that it holds four silent seconds and that Rubella, seated, says "Ice skating." Use its still as the `SelviTV` reference, never Selvi's close-up or full-body stills. If it was made outside Flow, remake it here or re-record the lines across all three clips so the voices match.
   - **This test is the gate.** Nothing else is made until clips 11 to 13 land.
3. Clip 10, and clip 12 if it isn't done.
4. Clips 1 to 9, in order. Clips 2, 7, 9 and 12 start from the clip before, so choose that take first.

**Chaining:** save the last clean frame of the chosen take as an image and name it as shown (`Last01`, `Last06` and so on). Cut on the trim point, not on the frame after it.

## 1. Voices

Add → Voices → Create New Voice. Pick the nearest base voice, then paste the performance note and the sample line. Use the same voice for a character in every clip.

| Voice | Performance | Sample dialogue |
|---|---|---|
| Selvi | A woman of about fifty. Warm, exact, a little amused, unhurried. The manners of a very good surgeon. Natural speech, no robot effect, no put-on accent. | There were eleven homes. The other ten were clean. |
| Rubella | A woman in her thirties. Dry, low, slightly raspy, tired. Flat delivery, quiet, never pushes a joke. | That's the fourth time I've met this sock. |
| Lillith | A woman in her thirties. Bright, conspiratorial, a little too close to the microphone. Gets quieter when she is excited. | She said I did fine. |
| PizzaGuy | A man in his late twenties. Neutral, polite, even. The fourth stop of a normal shift. | Extra napkins are in the bag. |

## 2. Characters

Characters → New Character. Generate the picture, attach the voice, and name it exactly as the heading. Don't use `characters/image_001.webp` or `image_002.jpg`: each has both women in it, and Flow needs one person per character.

### Selvi

```text
Full-length character reference photo, standing, facing camera, plain light grey studio background, soft even light, photoreal. One person only. Selvi, an original humanoid robot in the form of a composed woman of about fifty, matte warm-brown ceramic skin with hairline bronze seams at the jaw, wrists and finger joints, calm dark eyes with one thin amber ring, plain black hair in a low neat bun held by a small brass screwdriver, a crisp mustard handloom cotton sari with a deep indigo border worn ankle-length, over an indigo work shirt with rolled sleeves, a charcoal waistcoat with many small pockets, spotless white canvas sneakers. Upright, unhurried, pleasantly attentive, hands folded. No apron, no uniform, no visible wires, no headset, no sunglasses, no text. Her face is original and resembles no real performer.
```

### SelviTV

Make it from the finished Selvi: add `@Selvi` for the clothes and hands. Attach the **Selvi** voice. From clip 11 on, use only this character. Adding `@Selvi` as well would put her face on the screen.

```text
Full-length character reference photo, standing, facing camera, plain light grey studio background, soft even light, photoreal. One person only. The same clothes, hands and build as @Selvi: matte warm-brown ceramic hands with hairline bronze finger joints, a crisp mustard handloom cotton sari with a deep indigo border worn ankle-length, over an indigo work shirt with rolled sleeves, a charcoal waistcoat with many small pockets, spotless white canvas sneakers. She is wearing a big old wooden-cased television over her whole head like a helmet, the case resting on her shoulders, her head, hair and neck completely hidden inside it. The glowing glass screen faces forward exactly where her face would be and shows black-and-white footage of people in winter coats ice skating on a pond. Hands folded politely. Friendly, upright posture. No human or robot face anywhere, no cables, no text.
```

### Rubella

```text
Full-length character reference photo, standing, facing camera, plain light grey studio background, soft even light, photoreal. One person only. Rubella, a glamorous, exhausted woman in her thirties with long dark hair worn down and unstyled, blood-red lipstick, a modern black lace long-sleeve evening dress with a plain dark work coat over it, empty hands, an expression of patient resignation. No corset, no century costume, no text.
```

### Lillith

```text
Full-length character reference photo, standing, facing camera, plain light grey studio background, soft even light, photoreal. One person only. Lillith, a glamorous woman in her thirties with long dark hair worn down, flawless mascara, a bright, conspiratorial half-smile, a modern black lace dress slightly lighter than true black, clear safety glasses pushed up into her hair, a coil of speaker wire over one shoulder, a soldering iron in a hip pocket, empty hands, no coat. No corset, no century costume, no text. Her face is clearly different from @Rubella.
```

### PizzaGuy

```text
Full-length character reference photo, standing, facing camera, plain light grey studio background, soft even light, photoreal. One person only. A delivery man in his late twenties in a plain, clean, unbranded brown parcel uniform, scuffed black canvas sneakers, perfect upright posture, half-lidded calm eyes, a professionally neutral face, a plastic name tag turned edge-on so it can't be read, a cheap smartphone held at chest height. No logos, no text, no hat.
```

Rubella and Lillith are both dark-haired women in black lace. The **work coat** and the **safety glasses** are how you, and the model, tell them apart. Reroll any shot where those swap.

## 3. Room and prop

### SixC

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Empty room, no people. A small old city apartment in the evening, living room and kitchen in one, eye level, wide. A worn green velvet couch at frame right, seen from the side. A brass floor lamp at frame left. Against the back wall, a big old wooden-cased television standing on the floorboards, switched off. At the back right, a kitchen alcove with a gas stove and a steel kettle. One tall dark window with a curtain. Warm practical light, tidy. No readable text, no logos.
```

### Crate

```text
Product reference photo, plain light grey background, soft even light, photoreal. One plain wooden shipping crate, taller than a door, standing upright, clean pale planks, the front panel hinged like a door and closed. Completely unmarked: no text, no stamps, no labels, no arrows.
```

## Locks

- **One voice per line.** If the wrong woman speaks, reroll; don't fix it in the edit.
- **Angle A** (clips 1, 2, 8, 9, 11, 12): Lillith frame left, Rubella on the couch frame right. **Couch, front-on** (clip 13): Rubella left, Selvi center, Lillith right.
- **Selvi with the set on:** no face, hair or chin. The screen is always on and faces front.
- **Her left arm** is frame right when she faces us.
- No smashing, no broken glass, no smoke. Nobody mentions the extinguisher, and it is gone after clip 8. No markings on the crate. The Pizza Guy fixes nothing.

## 4. The clips

Each clip has a **board** (make it as an image, save it under that name) or a **last frame**. Add the listed ingredients, set the length, and paste.

### Clip 1. Both directions · at 0:00 · set 15s, trim to 14s

**Ingredients:** Board01, Lillith, Rubella

**Board01** (image)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. @SixC, same layout, now a mess: wide shot, eye level. @Rubella sits on the green couch at frame right, one palm flat over the top of a plain mug, a full red fire extinguisher on the floor by her shoe. @Lillith stands at frame left beside a vacuum cleaner with a leaf blower taped to its far end, her hair blowing straight back, delighted. Socks, shirts and pillowcases frozen in mid-flight across the room at head height. Rubella is calm. No readable text, no logos, no extra people.
```

**Video**

```text
Open on the exact composition of @Board01. Locked camera, one continuous shot. Laundry is sucked into one hose and blown out of the other, crossing the room in a steady loop at head height. @Lillith's hair stays blown straight back.
0-2s: @Lillith, thrilled: "It's picking up!"
2-3s: @Rubella, flat: "It's putting down."
3-5s: @Lillith: "That's the second half!"
5-7s: the curtain rod falls off the wall behind them. Nobody looks.
7-9s: a sock hits @Rubella's shoulder. She brushes it off with two fingers, once.
9-11s: @Rubella: "That's the fourth time I've met this sock."
11-12s: @Lillith: "It's just early."
12-14s: @Rubella: "We need a housekeeper."
14-15s: hold.
Sound: vacuum and leaf blower, low enough to hear every word; the rod clattering. No music, no laughter, no subtitles.
```

### Clip 2. The interview · at 0:14 · set 10s, trim to 10s

**Ingredients:** Last01, Lillith, Rubella

**Video**

```text
Start from @Last01, framed a little tighter on the two women. Locked camera, one continuous shot. Laundry keeps flying past. @Lillith's hair stays blown straight back.
0-1s: @Lillith: "I hired one."
1-2s: @Rubella: "When?"
2-5s: @Lillith: "Tuesday. We had a two-hour interview."
5-7s: @Rubella: "How did she do?"
7-9s: @Lillith, pleased: "She said I did fine."
9-10s: hold on @Rubella. Nothing changes on her face.
Sound: vacuum and leaf blower, low. No music, no laughter, no subtitles.
```

Lay three ordinary knocks over the last second in the edit.

### Clip 3. Order for Lilleth · at 0:24 · set 15s, trim to 14s

**Ingredients:** Board03, PizzaGuy, Lillith, Crate

**Board03** (image)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Medium shot from inside an apartment, looking out through an open front door into a dim old corridor. @PizzaGuy stands on the threshold, perfectly upright, phone at chest height in one hand, a small brown paper bag in the other. Beside him in the corridor stands @Crate, taller than the doorframe, its closed front facing us. @Lillith's shoulder and blown-back hair at the left edge of frame. A white bedsheet flies past his shoulder into the corridor. He does not notice. No readable text, no logos, no extra people.
```

**Video**

```text
Open on the exact composition of @Board03. Locked camera, one continuous shot. @PizzaGuy never flinches, hurries or looks at the laundry.
0-2s: @PizzaGuy looks at his phone. A bedsheet flies out past his ear and away down the corridor.
2-5s: @PizzaGuy, reading: "Order for... Lill-eth?"
5-6s: @Lillith, bright: "That's me!"
6-9s: @PizzaGuy hangs the paper bag on the top corner of the crate.
9-11s: @PizzaGuy: "Extra napkins are in the bag."
11-15s: he turns and walks away down the corridor at an ordinary pace. A pillowcase overtakes him. He does not look at it.
Sound: leaf blower from inside the apartment, cloth flapping, even footsteps. No music, no laughter, no subtitles.
```

The misspelling is heard, never seen. The 23% on his phone can't be read at this size; add a two-second phone insert only if you want it.

### Clip 4. The plug · at 0:38 · set 10s, trim to 9s

**Ingredients:** Board04, Lillith, Rubella

**Board04** (image)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Medium-wide shot from the corridor, looking in through an open apartment doorway at @SixC. @Lillith stands just inside the door at frame left, hair blown sideways, holding a small brown paper bag. @Rubella stands at frame right beside a wall socket, one hand on a plug, a plain mug in the other hand. Socks, shirts and pillowcases frozen in mid-flight behind them. One plain wooden edge of a tall crate at the extreme left of frame. No readable text, no logos, no extra people.
```

**Video**

```text
Open on the exact composition of @Board04. Locked camera, one continuous shot.
0-2s: @Rubella pulls the plug. The machine stops. Everything in the air lands at once, in a single thump. @Lillith's hair falls straight.
2-3s: silence.
3-5s: @Rubella, looking at the crate just off camera: "That won't fit through the door."
5-7s: @Lillith, cheerful: "I'll get the crowbar."
7-9s: three polite knocks on wood, from off camera. Both women turn their heads toward it.
9-10s: hold.
Sound: the motor dying, one soft thump of cloth, then a very quiet corridor. No music, no laughter, no subtitles.
```

Lillith has taken the bag off the crate here. Otherwise it would be folded up in clip 5.

### Clip 5. It's been open since Tuesday · at 0:47 · set 13s, trim to 12s

**Ingredients:** Board05, Selvi, Crate

**Board05** (image)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Wide shot, eye level, in a dim old apartment corridor with warm wall lights. @Crate stands upright in the center of frame, its front panel closed and facing us, far taller than a person. Nobody in frame. No readable text, no logos, no extra people.
```

**Video**

```text
Open on the exact composition of @Board05. Locked camera, one continuous shot. Only the crate at first.
0-5s: the crate does not move. The voice of @Selvi comes from inside it, muffled by wood, perfectly pleasant: "It's open. It's been open since Tuesday. I was waiting to be asked."
5-7s: the front swings open like an ordinary door and @Selvi steps out, composed.
7-12s: she turns, folds the whole crate in half, then in half, then in half, then in half, as easily as a tablecloth, until it is a neat wooden square the size of a tea tray.
12-13s: she tucks it under one arm.
Sound: a hinge, four soft wooden claps. No music, no laughter, no subtitles.
```

Hardest clip before the TV. If four folds melt, run 7-12s as its own 5s clip, or cut to her hands for the last fold.

### Clip 6. Lively · at 0:59 · set 15s, trim to 14s

**Ingredients:** Board06, Selvi, Lillith, Rubella

**Board06** (image)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Medium three-shot at an open apartment front door, eye level. @Selvi stands in the doorway at center, a flat wooden square the size of a tea tray under one arm. @Lillith at frame left, delighted, holding a small brown paper bag. @Rubella at frame right with a plain mug, unconvinced. Laundry lies all over the floor of the room. Warm lamp light. No readable text, no logos, no extra people.
```

**Video**

```text
Open on the exact composition of @Board06. Locked camera, one continuous shot. Brisk, natural conversation.
0-4s: @Selvi: "Good evening. I'm Selvi. Lillith, you said 'a bit of tidying.'"
4-6s: @Lillith: "I said it was lively."
6-8s: @Selvi, turning kindly to @Rubella: "And you're the roommate who won't like this."
8-11s: @Rubella: "Rubella. What are we paying you?"
11-12s: @Lillith, quickly: "Don't worry about it."
12-15s: @Selvi: "She was very brave about it."
Sound: quiet room. No music, no laughter, no subtitles.
```

The most words of any clip, about 40. If lines get clipped, split it after "lively."

### Clip 7. Eleven homes · at 1:13 · set 10s, trim to 9s

**Ingredients:** Last06, Selvi, Rubella

**Video**

```text
Start from @Last06, framed closer on @Selvi, with @Rubella's shoulder at the right edge of frame. Locked camera, one continuous shot.
0-4s: @Selvi: "I finish at nine. After nine I'm a woman in a chair."
4-5s: @Rubella: "Why us?"
5-6s: @Selvi looks past them at the room, with real affection.
6-9s: @Selvi: "There were eleven homes. The other ten were clean."
9-10s: hold.
Sound: quiet room. No music, no laughter, no subtitles.
```

### Clip 8. One lap · at 1:22 · set 15s, trim to 13s

**Ingredients:** Board08, Selvi, Rubella, Lillith

**Board08** (image)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. @SixC, same layout, wide shot, eye level, covered in fallen laundry: socks, shirts and sheets over the floor, couch and lamp, the curtain rod down. @Rubella sits on the green couch at frame right with a plain mug, a red fire extinguisher by her shoe. @Lillith stands at frame left. @Selvi stands beside the couch, empty-handed, about to walk. No readable text, no logos, no extra people.
```

**Video**

```text
Open on the exact composition of @Board08. Locked camera, one continuous shot.
0-8s: @Selvi strolls once around the room, unhurried, never bending down. Just behind her, as she passes, the room is already tidy, like a wipe following her: curtain rod up, curtains straight, floor clear, all the laundry in one square stack. @Rubella and @Lillith turn their heads to follow her.
8-9s: she arrives back at @Rubella and hands her two socks, paired.
9-11s: @Rubella: "This one's been missing since March."
11-14s: @Selvi: "It was inside the other one."
14-15s: hold.
Sound: soft footsteps, small cloth sounds. No music, no laughter, no subtitles.
```

If the wipe fails, make a tidy copy of Board08 and run 0-8s in Frames mode, messy to tidy. There are no lines in that part. Then run the socks as a separate 7s clip.

### Clip 9. The kettle, the lights · at 1:35 · set 15s, trim to 14s

**Ingredients:** Last08, Selvi, Lillith, Rubella

**Video**

```text
Start from @Last08. Locked camera, one continuous shot. The room stays immaculate. The big wooden television stands by the back wall, switched off.
0-2s: @Lillith leans in to look at the seam behind @Selvi's ear. @Rubella, from the couch, takes her elbow and draws her back.
2-4s: @Rubella: "Could you put the kettle on?"
4-5s: @Selvi: "Certainly."
5-8s: @Selvi puts the steel kettle on the gas stove. A blue flame lights.
8-9s: @Lillith: "Could you put the lights on?"
9-10s: @Selvi: "Certainly."
10-12s: she clicks on the brass floor lamp. Gold light fills the room.
12-15s: @Rubella sets her mug on the floor, sinks into the couch and closes her eyes, empty-handed.
Sound: gas catching, one lamp click. No music, no laughter, no subtitles.
```

The kettle and the lamp must both go right. That's what makes the television funny.

### Clip 10. All of it · at 1:49 · set 15s, trim to 15s

**Ingredients:** Board10, Rubella (attach the Selvi voice, not the Selvi character)

**Board10** (image)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Close shot, eye level. @Rubella alone in frame, sunk deep into the worn green velvet couch, head resting back, eyes closed, lips together, empty hands, more comfortable than she has been in years. Warm gold lamp light from frame left. Behind her, soft and out of focus, a tidy old apartment and a steel kettle on a lit gas stove. No television in view. No readable text, no logos, no extra people.
```

**Video**

```text
Open on the exact composition of @Board10. Locked camera, one continuous close shot. Only @Rubella is ever in frame. Her eyes stay closed until the very end.
0-3s: @Rubella, dry and sleepy: "And put the TV on."
3-5s: silence. She does not move.
5-6s: off screen, in @Voice: Selvi: "All of it?"
6-8s: @Rubella, eyes still closed: "All of it."
8-9s: off screen, in @Voice: Selvi: "Certainly."
9-14s: she rests, content, while off screen something heavy is dragged across floorboards and two small screws drop into a saucer, one after the other.
14-15s: her eyes open. Nothing else on her face changes. Hold.
Sound: gas flame, the dragging, two small clinks. No music, no laughter, no subtitles.
```

Hard cut on the eyes opening.

### Clip 11. It's a little snug · at 2:04 · set 15s, trim to 14s

**Ingredients:** Board11, SelviTV, Rubella, Lillith

**Board11** (image)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Medium-wide shot, eye level. @SixC, same layout, immaculate, brass lamp glowing gold at frame left, steel kettle on the lit stove at back right. The television is gone from the back wall, leaving a clean pale rectangle on the floorboards. @SelviTV stands upright in the center facing camera, hands folded, the wooden television over her whole head and resting on her shoulders, its screen showing black-and-white skaters on a pond. @Rubella, empty-handed, sits on the green couch at frame right in profile, looking up at her, completely calm. @Lillith stands at frame left by the lamp with a small approving half-smile. Only one television in the room. No face on or through the screen except the tiny skaters. No cables, no broken glass, no smoke. No readable text, no logos, no extra people.
```

**Video**

```text
Open on the exact composition of @Board11. Locked camera, one continuous shot. The television stays on @SelviTV's head and the skaters keep skating on its screen. She has no visible mouth; her voice comes from inside the television, slightly boxy.
0-4s: nobody speaks. Nobody moves. Only the tiny skaters move.
4-6s: @SelviTV adjusts the television a quarter of an inch with both hands, like a hat: "It's a little snug."
6-7s: @Lillith, sincerely: "It suits you."
7-10s: @SelviTV tilts the television slightly toward her: "Thank you. What am I showing?"
10-12s: @Rubella, flat: "Ice skating."
12-14s: @SelviTV, hopeful, hands clasped: "Am I good?"
14-15s: hold.
Sound: faint scrape of skates from the television, gas flame. No music, no laughter, no subtitles.
```

The four silent seconds are the joke. If someone talks early, freeze the first frame and lengthen it.

### Clip 12. Left arm up · at 2:18 · set 15s, trim to 15s

**Ingredients:** Last11, SelviTV, Rubella, Lillith

**Video**

```text
Start from @Last11, same shot. Locked camera, one continuous shot. @SelviTV's voice comes from inside the television, slightly boxy.
0-3s: on the television screen, a skater in a bowler hat falls over and slides into six others, who all go down. In the room, nobody moves.
3-4s: @Rubella: "No."
4-6s: @SelviTV, thrilled, rising onto the toes of her sneakers: "Really?"
6-8s: the television picture turns to grey static.
8-9s: @Rubella, without moving: "Left arm up."
9-11s: @SelviTV raises one arm, the arm at frame right, straight up, palm flat. The instant it is straight, the picture snaps back, perfectly sharp.
11-13s: silence. All three hold still.
13-15s: @Rubella, quietly impressed: "It's never been that good."
Sound: skates, one soft pile-up, static hiss that cuts off cleanly. No music, no laughter, no subtitles.
```

### Clip 13. Leave it on · at 2:33 · set 15s, trim to 15s

**Ingredients:** Board13, SelviTV, Rubella, Lillith

**Board13** (image)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Wide shot straight on to the worn green velvet couch, eye level, feet visible, in the same apartment as @Board11, immaculate, brass lamp glowing at frame left, a steel kettle on the stove behind at frame right. Three women in a row on the couch: @Rubella at frame left, empty-handed; @SelviTV in the middle facing camera, one arm raised straight up at frame right, palm flat, the television over her whole head, its screen showing black-and-white skaters; @Lillith at frame right. Rubella and Lillith sit upright facing straight ahead, unable to see the screen, calm. Only one television. No face on or through the screen except the tiny skaters. No cables. No readable text, no logos, no extra people.
```

**Video**

```text
Open on the exact composition of @Board13. Locked camera, one continuous wide shot. @SelviTV in the middle keeps one arm straight up and faces front the whole time. Her voice comes from inside the television, slightly boxy.
0-3s: all three sit facing straight ahead. Nothing happens.
3-6s: @Rubella and @Lillith, at the same slow speed, lean forward and around from both sides until they are looking into the screen from the front. They settle there, calm, lit by the picture.
6-8s: @SelviTV, politely: "Shall I take it off?"
8-10s: @Rubella, eyes on the screen: "Leave it on."
10-13s: the kettle on the stove behind them boils and whistles loudly. Nobody looks at it. Nobody gets up.
13-15s: one of @SelviTV's white sneakers starts tapping gently in time with the skaters. Hold.
Sound: faint skates, then the kettle whistle, rising. No music, no laughter, no subtitles.
```

---

## If it goes wrong

| Problem | Fix |
|---|---|
| A face appears on the screen | Check that `@Selvi` isn't an ingredient. Then remake SelviTV, not the clip. |
| The skaters melt | Ask for `a flat, evenly lit, solid bright green screen` in the board **and** the clip, then key in the skating plate from [the Grok pack](robot-housekeeper-tv-motion.md#the-skating-plate--15s-loop-or-trim). Mask to the screen first, because the couch is green too. |
| The wrong person speaks | Put only the speakers in the ingredients, or split the clip between lines. |
| One small thing is wrong in a good take | Edit the video instead of rerolling: `Keep everything the same. Only change ...` You get three turns per video, and it costs the same per second. |
| A clip ends too soon | Extend adds 3 to 10s. Extended clips can't use the insert, remove or camera edits. |

**Selvi inside the set:** if her voice isn't boxy enough, cut the lows and highs and add a very short wooden room echo in the edit. Her mouth is hidden, so her lines can be replaced freely.

## Changed from the clip plan

- Selvi's "It's open" line moves from clip 4 to clip 5. Clip 4 had about 25 words plus the plug, the drop and the knocks in 9 seconds. Clip 5 grows to 12s and the scene to 2:48.
- Lillith takes the paper bag off the crate between clips 3 and 4.
- Dialogue is otherwise word for word. "Lill-eth" is a pronunciation spelling of the script's *Lilleth*.

## Pass or redo

- **Pass:** you can tell she's pleased, with no face.
- **Redo:** hair or a chin under the case, a second television, the coat and the safety glasses on the wrong women, anyone grinning at camera, or the arm coming down.

## Sources

Google Flow Help: [models and features](https://support.google.com/flow/answer/16352836?hl=en) · [create videos](https://support.google.com/flow/answer/16353334?hl=en) · [edit and extend](https://support.google.com/flow/answer/16935718?hl=en) · [characters](https://support.google.com/flow/answer/16935308?hl=en) · [credits](https://support.google.com/flow/answer/16526234?hl=en) · [image limits](https://support.google.com/flow/answer/16729550?hl=en)
