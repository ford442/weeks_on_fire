# Well Fall — Locked Segment Prompts (long-form)

Sights: [`ideas/well-fall-locked.md`](../ideas/well-fall-locked.md) · Treatment: [`ideas/well-fall.md`](../ideas/well-fall.md) · Short prompts: [`well-fall-segments.md`](well-fall-segments.md)
Song: [`songs/Well_Fall.md`](../songs/Well_Fall.md) (~90s instrumental metal, no vocal).

**Mute all Imagine audio. Stack every clip on the Well Fall instrumental.**
Order inside each prompt (Monster Mash): subject → sight → job (the fall) → shaft → light → lens/grade.
Each **last still** is the next segment's **start still**. Feed it as the image ref.

## Continuity lock (already inside every prompt below)

> POV free fall down a circular wet brick and fieldstone well shaft; camera never stops falling, speed stays high; one moving system is the fall; photoreal, crushed blacks, 2.39:1 anamorphic; no text, no titles, no HUD, no lyrics, no band, no one looks at camera.

Worlds stay out: no marble magnets, mountain lion, Glam bottle, Riley Annex, Daisy bicycle, night-lot, Christina house. Farm references only #22 / songs #18, #33.

## Hardening pass (2026-11-28)

*wof-writer. Prompt text only; no sight, slot or time changed. A, B, D and H (the generate-first four) are rewritten below. C, E, F and G keep their prompts and get corrected clip lengths.*

**What changed and why**
- **Clip lengths.** Imagine makes 6, 10 or 15 s clips; it cannot make a 12 s one. A and B generate at 10 s and are used whole. C–H generate at **15 s and trim to 12**. At 144 BPM a bar is 1.667 s, so 12 s is 7.2 bars: on the ear pass, snap each C–H cut to the nearest bar line (11.67 s = 7 bars) and take the slack out of H.
- **A's start still is the locked image** `images/well-fall/wf-a-lip.jpg`. It is dusk, not late afternoon. An old rope hangs into the shaft, and a pale disk shows far below on black. The old A prompt said "no rope" and "late afternoon", which fought the picture we're feeding in. The prompt below matches the image, and you only need it for a regen.
- **The disk below never gets closer.** The pale disk in A's still is the bottom that never arrives. The rewritten A, B and D prompts hold it the same size. G's last still already turns it blue, and H opens it into sky. C, E and F don't mention it; if a take starts growing it, add "the small pale disk far below, unchanged" to that prompt. It's one continuity object from the first frame to the last, so the cadence never lands and neither do we.
- **Us-falling camera, written into every motion.** The camera is us. Every motion prompt now says what the camera does (straight down and accelerating, or tipping over at the lip), what the subject does, and **one** effect. The negatives below forbid the three ways Imagine cheats a fall: hovering, gliding to look around, and landing.
- **H's end frame** no longer carries the chain-still sentence about "the lens dead centre of the shaft" and the moss in the mortar. We're out of the shaft by then. The sentence contradicted the frame.

**Us-falling lock (paste into every motion prompt, after the continuity lock)**
```
The camera is us, in free fall, from the moment we go until the last frame of the clip: it points straight down the shaft, it never slows, never hovers, never floats, never glides sideways to look around, never stops and never lands. No hands, no feet, no body in frame. Speed reads from brick streaking past the lens.
```

**Negatives (append to every take, stills and motion)**
```
no hovering, no floating, no drifting, no slow motion, no slowing down, no pause, no landing, no impact, no splash, no ground, no floor, no bottom reached, no water surface reached, no hands, no feet, no body, no people, no faces, no band, no instruments, no text, no titles, no HUD, no watermark, no logos
```

## Clip plan

| Slot | Time | Generate | Use | Start still | Camera · subject · one effect |
|---|---|---|---|---|---|
| **A** | 0:00–0:10 | 10s | whole | **locked `wf-a-lip.jpg`** | stand, then tip over and drop · drip, rope · none (the fall itself) |
| **B** | 0:10–0:20 | 10s | whole | A last | straight-down plunge · pipe junction · water travels up |
| C | 0:20–0:32 | 15s | trim to 12 | B last | straight-down plunge · escalator climbs · none |
| **D** | 0:32–0:44 | 15s | trim to 12 | C last | straight-down plunge · shaft opens and clamps · the cathedral |
| E | 0:44–0:56 | 15s | trim to 12 | D last | straight-down plunge · table falls slower · none |
| F | 0:56–1:08 | 15s | trim to 12 | E last | straight-down plunge · rain hangs · drops burst on lens |
| G | 1:08–1:20 | 15s | trim to 12 | F last | straight-down plunge · candle rings · flames go out ring by ring |
| **H** | 1:20–1:32 | 15s | trim to 12, cut still falling | G last | straight-down plunge · shaft ends · open sky below |

## Generate-first order

1. **A** motion from the locked still. The still exists, so generate the clip. → 2. **B** (riff-in drop) → 3. **D** (cathedral, spectacle) → 4. **H** (sky) → then C, E, F, G to bridge the chain.

**Reroll if:** the camera slows, stops, rises, turns to look at a wall, or tilts off straight-down for more than a beat; any hand, foot, shoe or body appears; the disk below grows before G; anything lands or splashes; any text or logo appears.

---

## A — Lip of the Well (0:00–0:10) · clean harmonics + drip · **10s, used whole**

**Start still** = `images/well-fall/wf-a-lip.jpg` (**locked**; feed the file, don't regenerate). Regen-only prompt that matches it:
```
An old round well on bare dirt in dry California hills at dusk, a waist-high ring of worn red brick laid over rough tan fieldstone, the mouth a wide black circle filling the lower middle of the frame. The job of the frame: this is the last level ground before the fall. We stand at the near lip looking down into it at a steep angle, the near bricks close enough to touch and soft at the bottom edge of frame. One old frayed rope hangs from the far inner rim straight down into the dark. Far below, dead centre of the black, one small pale moon-white disk glows: the only thing visible at the bottom, too far away to judge. Bleached golden grass and dry weeds around the ring, rolling tan hills and a few dark oaks behind, a peach-and-lilac dusk sky with no clouds. Low dusk light on the rim, the inside of the mouth falling to crushed black within two courses. Photoreal cinematic still, 24mm anamorphic, 2.39:1, slight edge vignette, gentle halation, film grain. Continuity lock: circular wet brick and fieldstone well, crushed blacks, no text, no titles, no HUD, no band, no people, no bucket.
```

**Motion (10s, used whole)**
```
Ten-second photoreal POV shot starting from the given still of an old brick and fieldstone well at dusk. Camera: from 0 to 3 seconds the camera stands at the near lip at eye height, looking down into the ring with the small weight of a person standing still, not floating, not drifting; at 3 seconds it tips forward over the near bricks and drops into the mouth, and from then on it points straight down the shaft and falls, accelerating, for the rest of the clip. Subject: at about 1.5 seconds one drop of water leaves an inner brick and falls into the dark ahead of us; once we are inside, the old frayed rope hanging from the rim streaks upward past the lens beside us, and at about 8 seconds its frayed end whips past and there is nothing below it. The circular masonry becomes a tunnel of wet red brick and fieldstone rushing upward in a spiral blur; the dusk mouth above shrinks to a coin. The small pale disk far below stays exactly the same size for the whole clip and never gets any closer. No hands, no feet, no body, no cut, no slow motion. Light goes from low dusk on the rim to cold blue-lilac spill from the mouth. Photoreal cinematic, 2.39:1 anamorphic, crushed blacks, film grain. Continuity lock: POV fall in a circular wet brick shaft, no text, no titles, no HUD, no band, no people. Audio muted.
```
Paste the us-falling lock and the negatives after it. **Reroll if** the camera floats out over the mouth instead of tipping in, a bucket appears, or the rope follows us down instead of ending.

**Last still → B start**
```
POV straight down a circular wet brick and fieldstone well shaft in mid free fall, courses of dark red brick and grey stone streaking past in a motion-blurred spiral toward a black vanishing point. The fall is fast and has just begun; the brick nearest the lens is sharp with beads of water and green moss in the mortar, the rest smeared by speed. At the top edge of frame, the frayed end of an old rope is disappearing upward. Dead centre far below, one small pale disk glows in the black, no bigger than it was at the lip. Just above it, at the edge of the dark, the first hint of cast-iron pipes crossing the shaft. Cold blue-lilac dusk light spills down from the shrinking mouth above and dies a few metres below us. Photoreal cinematic still, anamorphic 2.39:1, crushed blacks, faint oval bokeh, film grain. Job of the frame: a chain still that hands the fall to the next segment, so the lens sits dead centre of the shaft and speed reads in the streaked brick. Wet mortar, green moss and rust stains run down the masonry. Continuity lock: POV fall, camera never stops falling, no text, no titles, no HUD, no band, no people.
```

---

## B — Pipe Chandelier (0:10–0:20) · riff in, the drop · **10s, used whole**

**Start still** = A last still.

**Motion (10s, used whole)**
```
Ten-second photoreal POV free fall straight down a circular wet brick well shaft, starting from the given still. The drop lands on the first frame: the first rusted pipe flange flashes past the lens within half a second, and the fall is at full speed from frame one. Camera: pointing straight down the centre of the shaft the whole time, falling hard, no roll, no swerve, no slowing. Subject: a junction of six old cast-iron pipes crossing the shaft at different angles, every joint cracked and leaking, dozens of thin streams hanging through the shaft like a chandelier; between 4 and 6 seconds we plunge straight through the middle of the junction, rusted flanges and bolts passing within a foot, then the pipes are gone above us and it is wet brick again. One effect: because we fall faster than the water, every stream and droplet travels upward past the lens, spray beading on the glass and shearing off upward. The small pale disk far below stays the same size. Shaft: wet red brick and fieldstone, rust streaks below each pipe. Light: cold blue light from the shrinking mouth above catches each stream as a silver thread, then the dark swallows them. Photoreal cinematic, 2.39:1 anamorphic, crushed blacks, film grain, sharp highlights on water. Continuity lock: no text, no titles, no HUD, no band, no people. Audio muted.
```
Paste the us-falling lock and the negatives after it. **Reroll if** the water falls down past us (that means we've slowed), the camera stops at the junction to look around, or the pipes read as a ceiling we land on.

**Last still → C start**
```
POV looking down a circular wet brick well shaft in fast free fall, just below a junction of leaking cast-iron pipes. Above and around the lens, silver threads of water stream upward past us because we are falling faster than they drip; a few droplets frozen on the lens edge. Rusted pipe flanges are disappearing upward at the top of frame. Below, the round brick tunnel continues, the small pale disk still tiny at the dead centre of the dark, and on one side of the curve the first metal edge of a long empty escalator begins to emerge from the dark, set into the wall. Light: thin blue light from far above, catching wet brick and water. Photoreal cinematic still, 2.39:1 anamorphic, crushed blacks, motion blur on the brick, film grain. Job of the frame: a chain still that hands the fall to the next segment, so the lens sits dead centre of the shaft and speed reads in the streaked brick. Wet mortar, green moss and rust stains run down the masonry. Continuity lock: POV fall, camera never stops, no text, no titles, no HUD, no band, no people.
```

---

## C — Empty Escalator (0:20–0:32) · descending cycle 1 · **15s, trim to 12**

**Start still** = B last still.

**Motion (15s, trim to 12)**
```
Fifteen-second photoreal POV free fall down a circular wet brick well shaft. Subject: a long, empty, working escalator built straight into the curved brick wall, running vertically up the shaft. Sight: its grooved steel steps and black rubber handrail climb steadily upward while we plunge downward beside it, so the steps race past the lens twice as fast; the escalator's comb plates and side panels are scuffed and wet, a faint mechanical shimmer, no signs, no people, nothing to read. The escalator runs for most of the shot, then simply ends in brick and the wall is masonry again. Job: the fall never slows, constant high speed, no cut. Shaft: wet red brick and fieldstone curving around us. Light: cool fluorescent glow from beneath the escalator steps spilling onto the brick, mixing with the faint daylight coin above. Photoreal cinematic, 2.39:1 anamorphic, crushed blacks, film grain. Continuity lock: no text, no titles, no HUD, no band. Audio muted.
```

**Last still → D start**
```
POV looking down a circular wet brick well shaft in fast free fall. At the top of frame the bottom end of an empty escalator vanishes upward into the brick, a last spill of cool fluorescent light on wet mortar. Below us the walls begin to flare outward: the courses of brick bend away from the lens and the round shaft opens toward a much larger dark space, the far wall beyond reach of the light. Motion blur on the near brick, a cold blue coin of daylight far above. Photoreal cinematic still, 2.39:1 anamorphic, crushed blacks, film grain, soft depth haze in the widening void. Job of the frame: a chain still that hands the fall to the next segment, so the lens sits dead centre of the shaft and speed reads in the streaked brick. Wet mortar, green moss and rust stains run down the masonry. Continuity lock: POV fall, camera never stops falling, no text, no titles, no HUD, no band, no people.
```

---

## D — Cathedral of Brick (0:32–0:44) · descending cycle 2 · **spectacle** · **15s, trim to 12**

**Start still** = C last still.

**Motion (15s, trim to 12)**
```
Fifteen-second photoreal POV free fall straight down the centre of a well shaft, starting from the given still. Camera: pointing straight down the whole time and falling at exactly the speed it was already falling; it does not slow, glide, hover, turn or tilt up to look at the space. Subject: from 0 to 2 seconds the narrow wet brick shaft streaks past; at 2 seconds the walls flare away and the shaft becomes a vast underground cathedral built entirely of wet red brick, with ribbed vaults, tall brick columns and arched galleries ringing the walls, all circular around our path. One effect: from 2 to 8 seconds the walls are enormously far away, but the fall does not change: the nearest columns streak upward past us at the same rate the brick did, the far galleries crawl upward with slow parallax, water sheets down the columns, and the far side is lost in mist before we can read it; from 8 to 10 seconds the space funnels back and the brick clamps tight around us; from 10 to 15 seconds it is a normal narrow well again, streaking past. The small pale disk stays tiny at the dead centre of the dark below the whole time. Shaft: wet brick and fieldstone, moss in the mortar, mist hanging in the volume. Light: one shaft of grey-blue light from the tiny mouth far above cuts through the mist and catches the wet vault ribs. Photoreal cinematic, 2.39:1 anamorphic, crushed blacks, volumetric haze, film grain. Continuity lock: no text, no titles, no HUD, no band, no people. Audio muted.
```
Paste the us-falling lock and the negatives after it. Trim to 12 (0.0–12.0, or 7 bars, 11.67). **Reroll if** the camera slows in the open space (the classic float), drifts toward a column, looks up at the vault, or the cathedral grows a floor below us.

**Last still → E start**
```
POV looking down a narrow circular wet brick well shaft in fast free fall, just after the shaft has closed back from a huge brick cathedral; the last arches and vault ribs recede upward at the top edge of frame in grey mist. Below, the tight round tunnel of wet brick and fieldstone runs on, and in the dark ahead, slightly below centre, the pale rectangle of a small white tablecloth catches the light: something falling below us, slower than we are. Behind it, dead centre, the small pale disk, no bigger than before. A cold blue coin of light far above. Photoreal cinematic still, 2.39:1 anamorphic, crushed blacks, motion blur on near brick, film grain. Job of the frame: a chain still that hands the fall to the next segment, so the lens sits dead centre of the shaft and speed reads in the streaked brick. Wet mortar, green moss and rust stains run down the masonry. Continuity lock: POV fall, camera never stops falling, no text, no titles, no HUD, no band, no people.
```

---

## E — Table for One (0:44–0:56) · descending cycle 3 · **15s, trim to 12**

**Start still** = D last still.

**Motion (15s, trim to 12)**
```
Fifteen-second photoreal POV free fall down a circular wet brick well shaft. Subject: a small wooden dining table set for one, white tablecloth, one plate, one fork and knife, one glass of water, one wooden chair pushed in, falling down the shaft upright and calm. Sight: the table is falling slower than we are, so we gain on it, draw level with it — the tablecloth hem fluttering upward, the water in the glass trembling but not spilling, the cutlery lifting a few millimetres off the plate — and then we pass it and it drops away above us. Nobody sits at it. Job: the fall stays fast and steady, no slow motion, no cut. Shaft: wet red brick and fieldstone, close and round. Light: soft warm spill as if from a dining lamp that is not there, lighting only the table, against the cold blue coin of daylight far above. Photoreal cinematic, 2.39:1 anamorphic, crushed blacks, film grain. Continuity lock: no text, no titles, no HUD, no band, no people. Audio muted.
```

**Last still → F start**
```
POV looking down a circular wet brick well shaft in fast free fall, a small empty dining table set for one now just above us, receding upward, its white tablecloth hem lifting, one glass of water catching warm light. Below us the brick is darker and wetter; the first slow raindrops appear in the air of the shaft, suspended like glass beads, falling slower than we are. Cold blue daylight coin far above. Photoreal cinematic still, 2.39:1 anamorphic, crushed blacks, motion blur on near brick, sharp beads of water, film grain. Job of the frame: a chain still that hands the fall to the next segment, so the lens sits dead centre of the shaft and speed reads in the streaked brick. Wet mortar, green moss and rust stains run down the masonry. Continuity lock: POV fall, camera never stops falling, no text, no titles, no HUD, no band, no people.
```

---

## F — Slow Rain (0:56–1:08) · descending cycle 4 · **15s, trim to 12**

**Start still** = E last still.

**Motion (15s, trim to 12)**
```
Fifteen-second photoreal POV free fall down a circular wet brick well shaft. Subject: rain falling inside the shaft, thousands of clear drops filling the whole diameter. Sight: the rain falls slower than we do, so the drops appear to hang almost still and then rush upward past the lens as we overtake them; we punch through them continuously, droplets bursting on the lens and streaking off, the brick walls streaming with sheets of water. No storm cloud, no source, just rain in a well. Job: the fall is fast and constant, speed visible in the drops, no pause, no cut. Shaft: wet red brick and fieldstone, glistening, puddles in the mortar lines running down the wall. Light: cold silver-blue light from the tiny mouth above refracting through every drop, tiny specular points in the dark. Photoreal cinematic, 2.39:1 anamorphic, crushed blacks, film grain, crisp water highlights. Continuity lock: no text, no titles, no HUD, no band, no people. Audio muted.
```

**Last still → G start**
```
POV looking down a circular wet brick well shaft in fast free fall, the last slow raindrops hanging around the lens and streaming upward, water sheeting down the brick. Below us a ring of small arched candle niches is cut into the wall at regular intervals around the curve, each holding a lit white candle stub, flames standing upright, warm points of light leading down into the dark. Cold blue coin of daylight far above, much smaller now. Photoreal cinematic still, 2.39:1 anamorphic, crushed blacks, motion blur on near brick, film grain. Job of the frame: a chain still that hands the fall to the next segment, so the lens sits dead centre of the shaft and speed reads in the streaked brick. Wet mortar, green moss and rust stains run down the masonry. Continuity lock: POV fall, camera never stops falling, no text, no titles, no HUD, no band, no people.
```

---

## G — Candles Out (1:08–1:20) · descending cycle 5 · **15s, trim to 12**

**Start still** = F last still.

**Motion (15s, trim to 12)**
```
Fifteen-second photoreal POV free fall down a circular wet brick well shaft. Subject: rings of small arched candle niches set into the brick, one ring after another descending the shaft, each niche holding a lit white candle stub. Sight: as we fall past each ring, the wind of our fall blows every flame out at once — a ring of warm lights, then a ring of thin smoke trails pulled upward, then the next ring below. The shaft gets darker with every ring until only a few distant flames remain at the vanishing point, then those go too. Job: the fall stays fast, no slowing, no cut. Shaft: wet red brick and fieldstone, wax drips on the niche sills, smoke curling past the lens. Light: warm candlelight dying ring by ring, leaving only the tiny cold coin of daylight above and a faint edge on the wet brick. Photoreal cinematic, 2.39:1 anamorphic, crushed blacks, film grain. Continuity lock: no text, no titles, no HUD, no band, no people. Audio muted.
```

**Last still → H start**
```
POV looking down a circular wet brick well shaft in fast free fall, nearly total darkness; thin grey smoke trails from extinguished candle niches streaming upward past the lens, the wet brick visible only as a faint rim of reflected light. Far above, the well mouth is a tiny cold coin of daylight. Far below, at the exact centre of the black vanishing point, a small pale circle of blue is beginning to appear — daylight, at the bottom. Photoreal cinematic still, 2.39:1 anamorphic, crushed blacks, film grain, deep shadow. Job of the frame: a chain still that hands the fall to the next segment, so the lens sits dead centre of the shaft and speed reads in the streaked brick. Wet mortar, green moss and rust stains run down the masonry. Continuity lock: POV fall, camera never stops falling, no text, no titles, no HUD, no band, no people.
```

---

## H — The Bottom Is a Sky (1:20–1:32) · cadence that never lands · **15s, trim to 12**

**Start still** = G last still. The blue circle in it is the pale disk from A's still. It's the first time it has grown.

**Motion (15s, trim to 12, cut while still falling)**
```
Fifteen-second photoreal POV free fall straight down a dark well shaft, starting from the given still. Camera: pointing straight down the whole time, falling at full speed, never slowing, never stopping, and still falling on the last frame. Subject: from 0 to 5 seconds the pale blue circle at the end of the dark brick shaft grows fast, the wet brick and fieldstone walls brightening with daylight coming up from below, water on the brick glittering. One effect: at about 5 seconds we drop out of the bottom of the shaft into open air; the round brick mouth passes the lens and falls away above us, and below is only endless bright blue sky, no ground, no sea, no horizon line, nothing to land on. From 5 to 15 seconds we keep falling at the same high speed into the sky; thin wisps of high cloud rush upward past the lens to prove we are still falling; nothing below us gets any closer. No impact, no stop, no landing, no slow motion, no parachute, no body, no hands. Light: the cold dark shaft flips to full clean daylight, a sun flare off the wet brick rim. Photoreal cinematic, 2.39:1 anamorphic, crushed blacks in the shaft giving way to bright sky, film grain. Continuity lock: no text, no titles, no HUD, no band, no people. Audio muted.
```
Paste the us-falling lock and the negatives after it. Trim to 12 so the cut lands on the riff's missed tonic; the clip keeps falling past the cut. **Reroll if** a ground plane, sea, horizon or cloud deck appears below, the fall turns into a hover or glide in the sky, or we tumble and the camera points up for more than a beat.

**Last still (end frame; the last frame of the cutaway, not a chain still)**
```
POV in free fall in open daylight sky, looking straight down into endless pale blue with a few thin wisps of high cloud streaking upward past the lens, and no ground, no sea, no horizon below, nothing to land on. At the top edge of frame, the round underside of the well's brick and fieldstone shaft recedes upward like a dark hole in the sky, its wet rim glittering with water and lit by sun, one last droplet trailing up from it. Job of the frame: the cut. We are still falling, nothing below has come any closer, and nothing has landed. Bright clean daylight, soft sun flare off the brick rim. Photoreal cinematic still, 2.39:1 anamorphic, crushed blacks only inside the receding shaft, bright clean sky, film grain. Continuity lock: POV fall, camera never stops falling, no text, no titles, no HUD, no band, no people.
```

**Looking-up twin (optional insert, any slot):** replace "looking down" with "looking straight up at the well mouth as a bright coin shrinking above us, [sight] streaming past on the walls" — keep everything else identical.
