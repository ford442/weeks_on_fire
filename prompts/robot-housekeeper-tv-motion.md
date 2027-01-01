# Robot Housekeeper: the worn TV, Imagine stills and clips

Copy-ready **Grok Imagine** prompts for the end of *The Crate*: Rubella says "put the TV on," and Selvi wears it. Four clips, about 58 seconds. Source scene, lines and locks: [`ideas/robot-housekeeper.md`](../ideas/robot-housekeeper.md), Scene 1, clips 10 to 13. Picture [#22](https://github.com/ford442/weeks_on_fire/issues/22), never #42. Nothing generated yet. `promote?: no`.

`laugh:` *She says "put the TV on," so the robot puts it on her head like a hat.* · `drop:` **transforms**, first frame of clip 11 · `end reaction:` the kettle screams, nobody gets up, one sneaker taps.

Not a cutaway, so the filename does not end in `-segments.md` and `xai-batch.py` will not run it. Every fence is complete: paste one at a time, no brackets to fill.

## The test

**Make still 11 first, about four tries.** If a woman with a television for a head looks like a person you'd like to meet, carry on. If she looks frightening or like a costume party, stop and fix the still before paying for any video.

| Order | Make | You are checking |
|---|---|---|
| 1 | Still 11 | The set sits on her shoulders. No neck, hair or chin showing. Friendly posture. |
| 2 | Still 13 start, then 13 last | Same television, same sari. The lean is funny with the sound off. |
| 3 | Clip 13 | The best joke in the shortest test. |
| 4 | Clips 11 and 12 | She can act with no face: hands, tilt, arm. |
| 5 | Still and clip 10 | The setup. Easy, so it waits. |

Keep the best still 11 and attach it as the reference image for both 13 stills.

## Locks

- **Her face is never seen.** These prompts leave out her eyes, bun and screwdriver on purpose; naming them puts a face on the screen.
- **The screen is always on and always faces front.** Skaters, or static, nothing else.
- **Arm:** her own left arm, which is **frame right** when she faces us. Straight up, palm flat.
- **Couch, front-on:** Rubella frame left, Selvi center, Lillith frame right.
- **Nobody laughs, gasps or explains.** No smashing, no glass, no smoke. The kettle is the only loud thing in the room.
- Rubella's mug and the extinguisher are out of these four clips. Nobody mentions either.

## If the skating won't behave

Image-to-video often melts a small picture inside a picture. In that case, replace the skater sentence in the still with `the screen is a flat, evenly lit, solid bright green`, generate the clip, and key the skating in afterwards. Selvi wears mustard, but the couch is green: mask to the screen first, then key. Make the skating once with the plate prompt at the end and reuse it for all three clips.

---

## Clip 10. All of it · 15s → 15

**Start still**

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Close shot, eye level, locked camera. Rubella, a glamorous, exhausted woman with long dark hair worn down, blood-red lipstick, a modern black lace long-sleeve evening dress with a plain dark work coat over it, empty hands, sunk deep into a worn green velvet couch, head resting back, eyes closed, lips together, more comfortable than she has been in years. Warm gold lamp light from frame left. Behind her, soft and out of focus, a tidy old apartment and a steel kettle on a lit gas stove. She is alone in the frame. No readable text, no logos, no television in view.
```

**Video** (15s)

```text
15 seconds. Locked camera, one continuous close shot. Only Rubella is ever in frame. Her head stays back and her eyes stay closed until the very end.
0-3s: eyes closed, she says, dry and sleepy: "And put the TV on."
3-5s: silence. She does not move.
5-6s: a warm, precise woman's voice off screen: "All of it?"
6-8s: eyes still closed, Rubella says: "All of it."
8-9s: the voice off screen: "Certainly."
9-14s: she rests, perfectly content, while off screen something heavy is dragged across floorboards and two small screws drop into a saucer, one after the other.
14-15s: her eyes open. Nothing else on her face changes. Hold.
Sound: quiet room, gas flame, the dragging, two small clinks. No music.
```

Cut on the eyes opening. Hard cut, no dissolve.

---

## Clip 11. It's a little snug · 15s → 14

**Start still** (also the test still)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Medium-wide shot, eye level, locked camera. Setting: a small old city apartment living room in the evening, immaculately tidy, worn green velvet couch, brass floor lamp glowing gold at frame left, kitchen alcove with a gas stove and a steel kettle in the background at frame right, one tall dark window, warm practical light. In the center, standing upright and facing the camera, hands folded politely in front of her: Selvi, a humanoid robot housekeeper with matte warm-brown ceramic hands and hairline bronze finger joints, a crisp mustard handloom cotton sari with a deep indigo border worn ankle-length, an indigo work shirt with rolled sleeves, a charcoal waistcoat with many small pockets, spotless white canvas sneakers. She is wearing a big old wooden-cased television over her whole head like a helmet, the case resting on her shoulders, her head and hair completely hidden inside it, the glowing glass screen facing forward exactly where her face would be; the screen shows black-and-white footage of people in winter coats ice skating on a pond. In the foreground at frame right, Rubella, a glamorous, exhausted woman with long dark hair worn down, blood-red lipstick, a modern black lace long-sleeve evening dress with a plain dark work coat over it, empty hands, seated on the couch in profile, looking up at her, completely calm. Standing at frame left by the lamp, Lillith, a glamorous woman with long dark hair worn down, flawless mascara, a modern black lace dress one stop lighter than Rubella's, clear safety glasses pushed up into her hair, a coil of speaker wire over one shoulder, with a small approving half-smile. On the floorboards by the wall, a clean pale rectangle where the television used to stand. No readable text, no logos, no channel name, no extra people, no broken glass, no smoke, no cables, no face visible on or through the television except the tiny skaters.
```

**Video** (15s)

```text
15 seconds. Locked camera, one continuous shot. The television stays on her head and the skaters keep skating on its screen the whole time. Selvi has no visible mouth; her voice comes from inside the television, warm and slightly boxy.
0-4s: nobody speaks. Nobody moves. Only the tiny skaters move.
4-6s: Selvi adjusts the television a quarter of an inch with both hands, like a hat, and says: "It's a little snug."
6-7s: Lillith says, sincerely: "It suits you."
7-10s: Selvi tilts the television slightly toward her: "Thank you. What am I showing?"
10-12s: Rubella says flatly: "Ice skating."
12-14s: Selvi, hopeful, hands clasped: "Am I good?"
14-15s: hold.
Sound: faint scrape of skates from the television, gas flame. No music, no laughter.
```

The four silent seconds are the joke. If the clip starts talking early, freeze the first frame and lengthen it.

---

## Clip 12. Left arm up · 15s → 15

**Start still:** the last frame of clip 11.

**Video** (15s)

```text
15 seconds. Locked camera, same shot continues. Selvi's voice comes from inside the television, warm and slightly boxy.
0-3s: on the television screen, a skater in a bowler hat falls over and slides into six others, who all go down. In the room, nobody moves.
3-4s: Rubella says: "No."
4-6s: Selvi, thrilled, rising onto the toes of her sneakers: "Really?"
6-8s: the television picture turns to grey static.
8-9s: Rubella says, without moving: "Left arm up."
9-11s: Selvi raises one arm, the arm at frame right, straight up, palm flat. The instant it is straight, the picture snaps back, perfectly sharp.
11-13s: silence. All three hold still.
13-15s: Rubella says, quietly impressed: "It's never been that good."
Sound: skates, one soft pile-up, static hiss that cuts off cleanly. No music.
```

**Last still** (only if the arm drifts)

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Medium-wide shot, eye level, locked camera. Setting: a small old city apartment living room in the evening, immaculately tidy, worn green velvet couch, brass floor lamp glowing gold at frame left, kitchen alcove with a gas stove and a steel kettle in the background at frame right, one tall dark window, warm practical light. In the center, standing and facing the camera, one arm raised straight up at frame right with the palm flat, the other hand at her side: Selvi, a humanoid robot housekeeper with matte warm-brown ceramic hands and hairline bronze finger joints, a crisp mustard handloom cotton sari with a deep indigo border worn ankle-length, an indigo work shirt with rolled sleeves, a charcoal waistcoat with many small pockets, spotless white canvas sneakers. She is wearing a big old wooden-cased television over her whole head like a helmet, the case resting on her shoulders, her head and hair completely hidden inside it, the glowing glass screen facing forward exactly where her face would be; the screen shows black-and-white footage of people in winter coats ice skating on a pond, perfectly sharp. In the foreground at frame right, Rubella, a glamorous, exhausted woman with long dark hair worn down, blood-red lipstick, a modern black lace long-sleeve evening dress with a plain dark work coat over it, empty hands, seated on the couch in profile, looking up at her, calm and faintly impressed. Standing at frame left, Lillith, a glamorous woman with long dark hair worn down, flawless mascara, a modern black lace dress one stop lighter than Rubella's, clear safety glasses pushed up into her hair, a coil of speaker wire over one shoulder. No readable text, no logos, no channel name, no extra people, no broken glass, no smoke, no cables, no face visible on or through the television except the tiny skaters.
```

---

## Clip 13. Leave it on · 15s → 15

**Start still**

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Wide shot straight on to the couch, eye level, locked camera, feet visible. Setting: a small old city apartment living room in the evening, immaculately tidy, worn green velvet couch, brass floor lamp glowing gold at frame left, kitchen alcove with a gas stove and a steel kettle in the background at frame right, one tall dark window, warm practical light. Three women in a row on the green velvet couch. In the middle, facing the camera, one arm raised straight up at frame right with the palm flat: Selvi, a humanoid robot housekeeper with matte warm-brown ceramic hands and hairline bronze finger joints, a crisp mustard handloom cotton sari with a deep indigo border worn ankle-length, an indigo work shirt with rolled sleeves, a charcoal waistcoat with many small pockets, spotless white canvas sneakers. She is wearing a big old wooden-cased television over her whole head like a helmet, the case resting on her shoulders, her head and hair completely hidden inside it, the glowing glass screen facing forward exactly where her face would be; the screen shows black-and-white footage of people in winter coats ice skating on a pond. At frame left, Rubella, a glamorous, exhausted woman with long dark hair worn down, blood-red lipstick, a modern black lace long-sleeve evening dress with a plain dark work coat over it, empty hands. At frame right, Lillith, a glamorous woman with long dark hair worn down, flawless mascara, a modern black lace dress one stop lighter than Rubella's, clear safety glasses pushed up into her hair, a coil of speaker wire over one shoulder. Rubella and Lillith sit upright on either side of her, facing straight ahead like people watching television, unable to see the screen, faces calm. A steel kettle steams on the stove in the background. No readable text, no logos, no channel name, no extra people, no broken glass, no smoke, no cables, no face visible on or through the television except the tiny skaters.
```

**Video** (15s)

```text
15 seconds. Locked camera, one continuous wide shot. Selvi in the middle keeps one arm straight up and faces front the whole time. Her voice comes from inside the television, warm and slightly boxy.
0-3s: all three sit facing straight ahead. Nothing happens.
3-6s: Rubella and Lillith, at the same slow speed, lean forward and around from both sides until they are looking into the screen from the front. Their faces stay calm. They settle there, lit by the picture.
6-8s: Selvi, politely: "Shall I take it off?"
8-10s: Rubella, eyes on the screen: "Leave it on."
10-13s: the kettle on the stove behind them boils and whistles loudly. Nobody looks at it. Nobody gets up.
13-15s: one of Selvi's white sneakers starts tapping gently in time with the skaters. Hold.
Sound: faint skates, then the kettle whistle, rising. No music.
```

**Last still**

```text
Photoreal cinematic, 16:9, 35mm, fine grain, deadpan comedy played completely straight. Wide shot straight on to the couch, eye level, locked camera, feet visible. Setting: a small old city apartment living room in the evening, immaculately tidy, worn green velvet couch, brass floor lamp glowing gold at frame left, kitchen alcove with a gas stove and a steel kettle in the background at frame right, one tall dark window, warm practical light. Three women in a row on the green velvet couch. In the middle, facing the camera, one arm raised straight up at frame right with the palm flat: Selvi, a humanoid robot housekeeper with matte warm-brown ceramic hands and hairline bronze finger joints, a crisp mustard handloom cotton sari with a deep indigo border worn ankle-length, an indigo work shirt with rolled sleeves, a charcoal waistcoat with many small pockets, spotless white canvas sneakers. She is wearing a big old wooden-cased television over her whole head like a helmet, the case resting on her shoulders, her head and hair completely hidden inside it, the glowing glass screen facing forward exactly where her face would be; the screen shows black-and-white footage of people in winter coats ice skating on a pond. At frame left, Rubella, a glamorous, exhausted woman with long dark hair worn down, blood-red lipstick, a modern black lace long-sleeve evening dress with a plain dark work coat over it, empty hands. At frame right, Lillith, a glamorous woman with long dark hair worn down, flawless mascara, a modern black lace dress one stop lighter than Rubella's, clear safety glasses pushed up into her hair, a coil of speaker wire over one shoulder. Rubella and Lillith lean far forward and around from both sides, looking into the front of the screen from inches away, black-and-white light flickering on their calm faces. A steel kettle steams on the stove in the background. No readable text, no logos, no channel name, no extra people, no broken glass, no smoke, no cables, no face visible on or through the television except the tiny skaters.
```

---

## The skating plate · 15s, loop or trim

Only if you need to key the screen. Crop to 4:3.

**Start still**

```text
Black-and-white 1950s newsreel footage, 4:3, soft grain, slightly faded. A frozen country pond, a dozen ordinary people in winter coats and scarves ice skating in a loose circle. In front, a stout man in a bowler hat skating with great confidence. Bare trees behind. Wide locked shot. No text, no logos.
```

**Video** (15s)

```text
15 seconds. Locked camera, black-and-white newsreel, slight flicker.
0-10s: everyone skates in a gentle circle. The man in the bowler hat glides past with his hands behind his back.
10-13s: he falls over and slides into six other skaters, who all sit down on the ice in a row, unhurt.
13-15s: his hat keeps going without him.
No sound needed.
```

Use 0 to 10s under clips 11 and 13, and start from 10s for the top of clip 12.

## Sound and voices

- Keep the clip audio as a guide. If the voices change from clip to clip, record all the lines in one pass and lay them over. Selvi's mouth is never visible, so her lines need no lip-sync.
- Selvi, inside the set: cut the lows and the highs, add a very short wooden room echo. Warm, exact, a little amused. No robot effect, and no put-on accent.
- Rubella's lip-sync matters in clip 10 (close), and much less in the wides.

## Pass or redo

- **Pass:** you can tell she's pleased, with no face.
- **Redo:** a face or hair shows on the screen or under the case, the set floats off her shoulders, the couch order swaps, anyone grins at the camera, or the arm comes down.
