# Sidewalks — Imagine segments

Copy-ready **Grok Imagine** start stills, image-to-video motion text and last stills for the
Lace Waterfall song *Sidewalks* (3:33.9, 92 BPM, 82 bars, 14 segments).
Source, drop map and shot seeds: [`ideas/songs/2026-12-02-sidewalks.md`](../ideas/songs/2026-12-02-sidewalks.md).
MiniMax packet: [`notes/minimax-packets/2026-12-08.md`](../notes/minimax-packets/2026-12-08.md) §1.
Format twin: [`bounce-castle-segments.md`](bounce-castle-segments.md). **Never in the same packet as**
[`ideas/songs/2026-12-02-wrong-partner.md`](../ideas/songs/2026-12-02-wrong-partner.md).
Farm: picture → [#22](https://github.com/ford442/weeks_on_fire/issues/22), songs →
[#18](https://github.com/ford442/weeks_on_fire/issues/18) / [#33](https://github.com/ford442/weeks_on_fire/issues/33).
Never [#42](https://github.com/ford442/weeks_on_fire/issues/42).
`promote?: yes` (song page status stays `promote`). No cutaway JSON yet, so no codegen in this file.

**Laugh (kid words):** *One kid's hopscotch goes through the whole city and back, and everybody in
the city hops on it.*

Picture length = song length. Picture is cut to the MiniMax master once it lands; every time below
comes from the song page's bar grid (1 bar = 2.609 s) and is written mm:ss.hh (hundredths).

## Character blocks (paste verbatim, first, into every prompt that features them)

**RUBELLA:**
`Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face.`

**LILLITH:**
`Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth.`

Canon black lace only (shot seed 1). No coat, no mug, no microphone: Rubella sings and raps with
her hands at her sides. Lillith's bible half-smile is overridden for this video: her mouth is
closed in every frame and her picking hand never stops.

**PIZZA GUY** (segment 08 only; uniform per the rotation table, see *Open*):
`an unhurried man in his late twenties in a clean, correctly worn cable technician's uniform, plain navy work shirt and a navy cap worn straight, a name tag turned edge-on so no letter can be read, dark work trousers with a sharp crease, scuffed black canvas sneakers, perfect upright posture, the straightest vertical line in the frame, professionally neutral face, a plain cardboard equipment box held level at chest height.`

Uniform here is **#3 cable technician** from
[`characters/bible/the-pizza-guy.md`](../characters/bible/the-pizza-guy.md) → Uniform rotation:
not red (the default) and not the night milkman (*Count the People*, same packet), per the packet's
cross-song note. Name it in the slate only. If his last cut appearance turns out to be cable, swap
the first clause for another table row and change nothing else: same shoes, same pace, same face,
box at chest height. Make the same swap in every 08a prompt that pastes him (start still and
motion). Never a costume, never an authority uniform.

**THE CHILD (one-off extra, not cast):** `a small child of about six in a yellow T-shirt, blue shorts and white sneakers, chalk dust on both hands`. No name, no line, no bio. Appears in 01, 02b, 03a and 14 only.

**CITY EXTRAS (one-off, not cast):** a man in a grey suit with a wristwatch (06c), a bike courier in
a plain grey jersey and helmet (07c), commuters in suits, a mail carrier, a woman with shopping bags
and two kids (09, 11). No names, no lines. Mouths closed, faces flat.

## Prompt policy

- Order inside every prompt: **subject → bodies → job → chalk/place → light → lens/grade.**
- Long on purpose where the shot is complex (~800–1,300 characters). Inserts run shorter. If a
  generation comes back mushy, cut **place dressing** first, never the chalk token, the hop, the
  face lock or the light.
- Continuity tokens, repeated verbatim between prompts:
  - **chalk:** `one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable`
  - **suburb:** `a sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step`
  - **bridge:** `a concrete highway bridge with the city skyline beyond`
  - **light:** `bright Saturday-morning suburban sun` (01–05) · `hard bright downtown daylight between tall buildings` (06, 08, 09, 11, 12a) · `cool fluorescent subway light` (07) · `pale marble-lobby daylight from tall windows` (10) · `low warm late-afternoon suburban sun` (13–14; seed 4 says "the end of the day"; 12b carries the first of it under the bridge)
- **The chalk runs suburb → city → suburb as one line.** It never breaks, never forks into two
  lines, and always leads somewhere out of frame.
- **No readable numbers as a joke.** "Square four thousand" is sung, never shown. Numbers are
  smudged in every frame; the squares are the picture.
- **Faces still, world loud** (`weekly_plan.md`): any clip whose joke is a deadpan face says
  `static camera, locked tripod`. Camera moves only in the world-transform clips after a drop
  (05b, 09b, 11a) and nowhere else.
- Every prompt ends: photoreal cinematic, 16:9, no readable text, no logos.
- **Mute all Imagine audio.** Picture is cut to the MiniMax track.

## The physics lock (read before generating anything)

**Every hop lands on a beat.** One beat at 92 BPM is 0.652 s.

| Where | Hops per bar | One hop every | Segments |
|---|---|---|---|
| Suburbs | 2 | 1.30 s (beats 1 and 3) | 01–05, 13 |
| City | 4 | 0.65 s (every beat) | 06–09, 12 (see *Open*) |
| Breakdown | 0 | nobody hops; everyone waits on a square | 10 |
| Drum-and-bass peak | 8 | 0.33 s (every eighth note) | 11 |
| Outro | 0 | the walk is over; one crouch | 14 |

Imagine will not hit the grid by itself. Prompt for "even, rhythmic hops", then retime in the edit
so every landing sits on its beat. Do not prompt slow motion.

**Faces stay flat.** Rubella's face never changes and her heels never slip or wobble on landing.
Lillith never stops playing, whether she is hopping or standing. Nobody smiles, laughs, cheers or looks at the
camera. Nobody looks at the child, the bike or the Pizza Guy.

**The Pizza Guy never hops.** He walks at his usual pace, one step per square, box level.

**Mouths** (song page use map, locked): Rubella's mouth is **on** for the chorus hooks (05a, 09a,
12a, 13b), the city rap (06a, 06b, 07a, 07b) and the spoken breakdown line (10a). Everywhere else
her lips are closed, including the pre-choruses ("Hop / Hop / Two feet / Hop") and the outro
("Home" plays over the crouch). Lillith's mouth is closed in every frame. Extras' mouths are closed.

## Hardeners (reroll triggers)

- A hop floats or lands soft → `quick, even, rhythmic hops, feet leave the ground and land clean on the next square`
- Rubella's heels wobble or her ankle turns → `black heels land clean and flat in the middle of each square, no wobble`
- Any face reacts, smiles or mugs → `faces flat and calm, no smile, nobody looks at the camera`
- Lillith stops playing or holds the guitar like a prop → `picking hand moving on the strings the whole time`
- Numbers come back legible or become the joke → `chalk numbers smudged soft and unreadable`
- The chalk line breaks, forks or turns into paint → repeat the chalk token, `pastel sidewalk chalk, dusty and hand-drawn`
- The Pizza Guy hops, looks around, or the box tips → `he walks, never hops, one step on each square, box level at chest height, eyes forward`
- Rap reads as hype (arm swings, head bobs, swagger) → `arms at her sides, small flat dry mouth shapes, no swagger, no gestures`
- City crowd out of time → `everyone hops in perfect unison on the same beat`
- The camera drifts on a deadpan clip → `static camera, locked tripod`
- The bike courier hops it himself → `the rider stands still beside the bike with both hands off, the bike hops one square on its own`

## Timeline

```
01  0:00.00–0:10.43  Intro            the child chalks the last square, sits on the porch step
02  0:10.43–0:31.30  Verse 1 a        they walk up the sidewalk and stop at square one
03  0:31.30–0:52.17  Verse 1 b        one, two / three, four; then the squares keep going
04  0:52.17–1:02.61  Pre-Chorus       heels on chalk: Hop / Hop / Two feet / Hop
05  1:02.61–1:23.48  Chorus 1 DROP    APPEARS: the chalk races ahead toward the bridge
06  1:23.48–1:44.35  Verse 2 a        HARD CUT downtown; the rap; the man in the suit
07  1:44.35–2:05.22  Verse 2 b        subway stairs, train floor; the bike hops on its own
08  2:05.22–2:15.65  Pre-Chorus       the Pizza Guy walks the back of the shot, no hop
09  2:15.65–2:36.52  Chorus 2 DROP    MULTIPLIES: the whole street hops in rhythm
10  2:36.52–2:41.74  Breakdown        bank lobby stairs: "It's a long hopscotch"
11  2:41.74–3:02.61  Solo (DnB peak)  the plaza: hundreds hop in double-time unison
12  3:02.61–3:13.04  Final Chorus a   back under the bridge, crowds thinning behind
13  3:13.04–3:23.48  Final Chorus b   lawns, sprinklers, the same house: "Back to one"
14  3:23.48–3:33.91  Outro            the chalk stub; one more square (spent once)
```

**Frame targets** (drops and written silences): **1:02.61** chorus 1 drop · **1:23.48** hard cut to
downtown · **2:15.65** chorus 2 drop · **2:36.52** breakdown in (everything stops but a sub hum) ·
**2:41.74** drum-and-bass peak in · **3:02.61** final chorus · **3:23.48** outro (music box alone) ·
**3:33.91** end.

## Generate first (locked order)

1. **03a Square one hops** (shot seed 1) — sets the suburb, the chalk, the lace, the heels and the
   two-per-bar hop that every other clip is judged against. If the heels wobble or a face moves,
   stop the batch.
2. **06a Downtown hard cut** (shot seed 2's place) — the first city frame, the city rap with
   Rubella's mouth on, and the four-per-bar hop. Proves the flat, no-swagger rap read.
3. **11a The plaza** (shot seed 3) — hundreds of people hopping in double-time unison is the
   hardest crowd-physics shot in the song, so find out early.
4. **14a One more square** (shot seed 4) — the one end reaction; it must read small and plain
   before anything else is cut.

Then fill 01, 02, 03b, 04, 05, 06b–c, 07, 08, 09, 10, 11b–c, 12, 13, 14b in order.

---

## 01 — Intro: The Last Square (0:00.00–0:10.43)

**Job:** establish the street, the chalk and the child. The child finishes the last square and
sits down on the porch step with the chalk stub. Nobody else is in frame yet.
**Clip:** 01a 15 s, trim to 10.43 s. Static camera, locked tripod.
**Hops:** none. **Mouths:** none on screen.

### 01a — The last square

**Start still**
```
Photoreal cinematic wide shot, 16:9. A small child of about six in a yellow T-shirt, blue shorts and white sneakers, chalk dust on both hands, kneeling on the sidewalk finishing one chalk square with a short stub of pastel chalk. Running away from the child along the sidewalk: one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step, a low white picket edge, a parked bicycle on the grass, more houses and young maple trees down the block. Bright Saturday-morning suburban sun, crisp short shadows, sprinkler spray glittering. Static camera, locked tripod, eye level from across the sidewalk, 35mm, clean natural grade, crisp chalk dust and grass detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Static camera, locked tripod, continuous single take, no cut. The child finishes the chalk square with two short strokes, stands, walks three steps to the white house and sits down on the porch step, holding the chalk stub in both hands, looking down the street. The sprinklers tick back and forth across the lawns. Nothing else moves. Photoreal, bright Saturday-morning suburban sun.
```

**Last still**
```
Photoreal cinematic wide shot, 16:9, the same locked frame. A small child of about six in a yellow T-shirt, blue shorts and white sneakers, chalk dust on both hands, sitting on the porch step of a white house holding a short stub of chalk. On the sidewalk in front: one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, its first square at the foot of the path. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step. Bright Saturday-morning suburban sun. Static camera, 35mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

---

## 02 — Verse 1 a: Up the Sidewalk (0:10.43–0:31.30)

**Job:** Rubella and Lillith walk up the sidewalk into the locked frame, Lillith playing, and stop
at square one. Neither looks at the child.
**Clips:** 02a 15 s trim 10.43 s (they walk in) · 02b 15 s trim 10.43 s (they stand at square
one). Hard cut on the downbeat at **0:20.87**. Static camera, locked tripod.
**Hops:** none yet. **Mouths:** both closed (verse 1 sings over them).

### 02a — They walk in

**Start still**
```
Photoreal cinematic wide shot, 16:9, from the end of the porch path looking down the sidewalk. Far down the sidewalk, walking toward camera side by side: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. In the foreground, the start of one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step, maple trees, a mailbox on a post. Bright Saturday-morning suburban sun, crisp shadows. Static camera, locked tripod, 50mm, clean natural grade, crisp lace detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The two women walk up the sidewalk toward the camera at an even, unhurried pace, side by side. Lillith plays the hollow-body guitar as she walks, picking hand moving the whole time. Rubella's arms hang at her sides. Faces flat, lips closed, eyes level. A sprinkler ticks across the lawn beside them; they do not look at it. Photoreal, bright Saturday-morning suburban sun.
```

**Last still:** the same frame, the two women now a few steps from the first chalk square, faces flat.

### 02b — Square one

**Start still**
```
Photoreal cinematic medium-wide, 16:9. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. She stands with the toes of both black heels just behind the first square of one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, eyes level down the block, lips closed. Beside her, Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. In the soft background, a small child of about six in a yellow T-shirt, blue shorts and white sneakers, chalk dust on both hands, sitting on the porch step. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step. Bright Saturday-morning suburban sun. Static camera, locked tripod, waist height, 35mm, clean natural grade, crisp lace and chalk detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The two women stand at the first chalk square. Rubella looks down the chalk line once, without moving her head much, then back to front. Lillith keeps playing. Neither looks at the child on the porch step. The sprinklers tick. Faces flat. Photoreal, bright Saturday-morning suburban sun.
```

**Last still:** same as start.

---

## 03 — Verse 1 b: One, Two, Three, Four (0:31.30–0:52.17)

**Job:** "I hopped the one, I hopped the two / My friend hopped three and four / The squares did not
stop at nine / There were more, and more, and more." Rubella hops one, two in heels; Lillith hops
three, four, still playing. Then the squares keep going past ten, down the block.
**Clips:** 03a **shot seed 1**, 10 s trim 7.83 s (bars 12–15) · 03b 15 s trim 13.04 s (bars 15–20,
from **0:39.13**). Static camera, locked tripod, both clips.
**Hops:** two per bar (beats 1 and 3). **Mouths:** both closed. Neither looks at the child.

### 03a — Square one hops (generate first, #1)

**Start still** (shot seed 1, conformed to the blocks)
```
Photoreal cinematic 16:9 wide shot. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step, on a Saturday morning, one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, drawn on the sidewalk outside the white house; a small child of about six in a yellow T-shirt, blue shorts and white sneakers, chalk dust on both hands, sitting on the porch step holding a stub of chalk. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. She stands at square one. Beside her, Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Bright Saturday-morning suburban sun, short crisp shadows, sprinkler spray glittering. Static camera, locked tripod, eye level, 35mm, clean natural grade, crisp lace, chalk dust and grass detail, photoreal cinematic, no readable text other than chalk squares, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous single take. Rubella hops onto square one, then square two, in her black heels, quick, even, rhythmic hops, heels landing clean and flat in the middle of each square, no wobble, arms at her sides, no expression. Then Lillith hops onto square three, then square four, playing the hollow-body guitar the whole time, picking hand never stopping. Both faces flat, lips closed, eyes level. Neither looks at the child on the porch step. Photoreal, bright Saturday-morning suburban sun.
```

**Last still**
```
Photoreal cinematic 16:9 wide shot, the same locked frame. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. She stands on square two, both heels flat in the chalk. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. She stands on square four, playing. One continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable. The child on the porch step of the white house. Bright Saturday-morning suburban sun. 35mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

### 03b — More, and more, and more

**Start still**
```
Photoreal cinematic long-lens shot, 16:9, from behind and a little above the two women, looking straight down the sidewalk. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Both standing on chalk squares, seen from behind. Ahead of them, one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, does not stop: it runs on down the whole block, past mailboxes, driveways and lawns, square after square, shrinking to a thin pastel line at the far end of the street. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step. Bright Saturday-morning suburban sun, crisp shadows. Static camera, locked tripod, 85mm compressing the block, clean natural grade, crisp chalk detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The two women hop away from the camera down the chalk hopscotch, square after square, quick, even, rhythmic hops, about one every second and a bit, Lillith playing the whole time. The chalk squares keep going ahead of them down the whole block and do not end. They do not slow down or look back. Photoreal, bright Saturday-morning suburban sun.
```

**Last still:** the same frame, the two women small and further down the block, still on the chalk, the squares running on past them out of frame.

---

## 04 — Pre-Chorus: Hop / Hop / Two Feet / Hop (0:52.17–1:02.61)

**Job:** a close-up of heels landing on chalk squares, one word per hop: "Hop / Hop / Two feet /
Hop." "Two feet" is a double square: both heels land together.
**Clips:** 04a 6 s trim 5.22 s ("Hop / Hop") · 04b 6 s trim 5.22 s ("Two feet / Hop"). Hard cut on
the downbeat at **0:57.39**. Static camera, locked tripod, ankle height.
**Hops:** two per bar, four per clip; each sung word sits on the first landing of its bar.
**Mouths:** off (no faces in frame).

### 04a — Hop, hop

**Start still**
```
Photoreal cinematic low close-up at ankle height, 16:9. A pair of black heels and the scalloped black lace hem of a long-sleeved evening dress, both heels together on one square of one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable. Pastel chalk dust on the concrete, grass blades at the edge of the sidewalk, the next squares running away out of focus. Bright Saturday-morning suburban sun, sharp small shadows under the heels. Static camera, locked tripod, 50mm, shallow depth of field, clean natural grade, crisp chalk grain and lace detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Static camera, locked tripod, continuous take at ankle height. The black heels hop forward four squares, one hop at a time, four even hops spaced evenly across the clip, landing clean and flat in the middle of each square, the lace hem settling back each time, a small puff of chalk dust on each landing. No wobble. Photoreal, bright Saturday-morning suburban sun.
```

**Last still:** same framing, the heels four squares further along, a faint puff of chalk dust settling.

### 04b — Two feet, hop

**Start still**
```
Photoreal cinematic low close-up at ankle height, 16:9. A pair of black heels under a black lace hem standing on one square of one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable; directly ahead, a double square, two side by side. Bright Saturday-morning suburban sun. Static camera, locked tripod, 50mm, shallow depth of field, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Static camera, locked tripod, continuous take at ankle height. Four even hops spaced evenly across the clip. The black heels jump forward and land apart, one heel in each half of the double square, exactly together, then hop forward together onto the next single square, then onto the next, then onto one more, landing clean each time. No wobble. Chalk dust lifts and settles. Photoreal, bright Saturday-morning suburban sun.
```

**Last still:** same framing, the heels together on the third single square past the double.

---

## 05 — Chorus 1: DROP, APPEARS (1:02.61–1:23.48)

**Job:** **appears** — on the drop, the chalk races ahead of them down the street, past the last
house, toward the highway bridge with the city skyline beyond. They follow, hopping.
**Clips:** 05a 10 s trim 5.22 s (the hook close-up, cut in **on the drop downbeat at 1:02.61**) ·
05b 15 s trim 10.43 s (**drone pull-up**, from 1:07.83; the camera's first move in the video) ·
05c 10 s trim 5.22 s (from 1:18.26). 05a's background carries the drop: the chalk racing away
behind her.
**Hops:** two per bar. **Mouths:** Rubella **on** for "Sidewalks / The part of the street that's
for feet" (05a). Lillith closed.

### 05a — The hook

**Start still**
```
Photoreal cinematic close-up, 16:9. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Head and shoulders, standing on a chalk square on the sidewalk, lips just parted on a word, small flat mouth shape, no expression, eyes level past the lens, never into it, arms at her sides. Behind her, out of focus, one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, streaking away down the street past the last houses, and the edge of a sunburst hollow-body guitar at the frame edge. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step. Bright Saturday-morning suburban sun on her cheek. Static camera, locked tripod, 85mm, shallow depth of field, clean natural grade, crisp lace and lipstick detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Static camera, locked tripod, continuous take. Rubella sings two short lines in small, flat, dry mouth shapes, unhurried, no belting, no expression, eyes level past the lens, arms at her sides. She takes four small even hops from square to square, one about every 1.3 seconds, staying head-and-shoulders in frame, and her face does not change. Behind her, out of focus, new chalk squares draw themselves rapidly down the street, racing away toward the end of the block. Photoreal, bright Saturday-morning suburban sun.
```

**Last still:** same as start, lips closed between words.

### 05b — The chalk races ahead (drone pull-up)

**Start still**
```
Photoreal cinematic aerial drone shot, 16:9, low over the street. Two small figures in black lace hopping on the sidewalk: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Ahead of them, one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, running down the sidewalk past the last house on the street, across a strip of grass, along a road edge toward a concrete highway bridge with the city skyline beyond. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step, rows of rooftops and trees. Bright Saturday-morning suburban sun, long clean shadows. Drone at rooftop height, 24mm, clean natural grade, crisp chalk line, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Smooth drone pull-up and push forward, continuous take. The camera rises above the rooftops. The pastel chalk hopscotch keeps drawing itself ahead along the ground, square after square, racing past the last house, across the grass and along the road toward the concrete highway bridge and the city skyline beyond. The two small figures in black lace follow it, hopping evenly in rhythm, the guitarist playing. They never look up. Photoreal, bright Saturday-morning suburban sun.
```

**Last still**
```
Photoreal cinematic aerial drone shot, 16:9, high. The last suburban houses behind, the pastel chalk hopscotch running in one unbroken line along the road to a concrete highway bridge with the city skyline beyond, two tiny figures in black lace hopping on it, mid-way. Bright Saturday-morning suburban sun. 24mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

### 05c — Toward the bridge

**Start still**
```
Photoreal cinematic medium-wide, 16:9, at hip height on a road-edge sidewalk. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Both hopping toward camera on one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable. Behind the camera position, unseen, the bridge; behind them, the last suburban rooftops and a sprinkler on a far lawn. Bright Saturday-morning suburban sun. Static camera, locked tripod, 35mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The two women hop toward and past the camera, even rhythmic hops, faces flat, lips closed, Lillith playing, and exit frame left. The chalk squares stay behind on the sidewalk. Photoreal, bright Saturday-morning suburban sun.
```

**Last still:** the same frame, empty, the chalk squares running past the lens.

---

## 06 — Verse 2 a: Downtown (1:23.48–1:44.35)

**Job:** **hard cut** on the verse-2 downbeat to full boom-bap and the first downtown shot. The
chalk runs across a crosswalk, up the edge of a fountain, past steaming grates. Rubella raps flat,
hopping toward the lens, eyes past it. On line 4 a man in a suit hops a square, checks his watch,
and hops on.
**Clips:** 06a 15 s trim 10.43 s (**hard cut at 1:23.48**; lines 1–2) · 06b 6 s trim 5.22 s (from
1:33.91; line 3, the fountain edge and the grates) · 06c **shot seed 2**, 10 s trim 5.22 s (from
1:39.13; line 4, the man in the suit). Static camera, locked tripod, all three.
**Hops:** four per bar, every beat. Rubella's hop is how she walks in the city. **Mouths:**
Rubella **on** for the rap (06a, 06b). Lillith closed. Extras closed.

### 06a — Hard cut: the crosswalk (generate first, #2)

**Start still**
```
Photoreal cinematic medium-wide, 16:9, standing at the far curb of a busy downtown crosswalk. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Mid-crosswalk, hopping toward the camera on one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, the squares drawn right across the white zebra stripes; lips parted on a word, eyes level just past the lens, arms at her sides. A step behind her, Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Yellow taxis waiting at the stop line, white steam rising from a street grate, office towers, pedestrians on both curbs not looking. Hard bright downtown daylight between tall buildings, deep shadow bands across the street. Static camera, locked tripod, 35mm, clean natural grade with a little more contrast than the suburbs, crisp lace and asphalt detail, photoreal cinematic, no readable text, no logos, no readable signs.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. Rubella hops toward the lens square by square across the crosswalk on every beat, quick and even, heels landing clean, and raps in small flat dry mouth shapes, unhurried, no swagger, no gestures, arms at her sides, eyes level just past the lens, never into it. Lillith hops behind her, playing the whole time. Steam drifts up from the grate. The taxis wait. Nobody on the curbs looks at them. Photoreal, hard bright downtown daylight.
```

**Last still**
```
Photoreal cinematic medium shot, 16:9, the same locked frame. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Now near the camera on the last chalk square of the crosswalk, lips closed, eyes past the lens. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Behind them the chalk across the zebra stripes, taxis, steam. Hard bright downtown daylight between tall buildings. 35mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

### 06b — The fountain edge

**Start still**
```
Photoreal cinematic medium shot, 16:9. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. She hops along the wide stone rim of a city fountain on one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, the squares drawn along the rim, lips parted on a word, eyes level, arms at her sides. Behind her on the rim, Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Water jets behind them; beyond, the chalk steps down off the rim past a steaming street grate. Hard bright downtown daylight between tall buildings, sparkle on the water. Static camera, locked tripod, 50mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The two women hop along the fountain rim on every beat, even and clean, no wobble, Rubella rapping in small flat dry mouth shapes with no gestures, Lillith playing. They hop down off the rim onto the sidewalk past the steaming grate. The fountain keeps running. Photoreal, hard bright downtown daylight.
```

**Last still:** same frame, the rim empty, chalk squares along it, steam drifting from the grate.

### 06c — The man in the suit (shot seed 2)

**Start still**
```
Photoreal cinematic medium-wide, 16:9. A busy downtown crosswalk with taxis and steam from a grate, one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, running across the zebra stripes; a man in a grey suit with a briefcase mid-hop on one square, face flat, wristwatch on his left wrist. Behind him, hopping: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Office towers, yellow taxis. Hard bright downtown daylight between tall buildings. Static camera, locked tripod, 35mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The man in the grey suit lands on his square, lifts his wrist and checks his watch with no expression, lowers it, and hops on to the next square, then the next, on the beat. The two women hop behind him in the same rhythm, Lillith playing. Everyone keeps the rhythm. Nobody looks at anybody. Photoreal, hard bright downtown daylight.
```

**Last still:** same frame, the man two squares on, briefcase level, the women behind him mid-hop.

---

## 07 — Verse 2 b: Subway, and the Bike (1:44.35–2:05.22)

**Job:** "Down the subway stairs, the chalk went down too / Squares on the platform, squares through
the queue / A bike courier stopped, and his bike did a hop / Square four thousand, and it doesn't
stop." Chalk on the stairs, along the platform and on the floor of a train car. The bike hops a
square on its own. That is the segment's only joke (review 2026-12-03 cut the turnstile).
**Clips:** 07a 10 s trim 5.22 s (stairs) · 07b 6 s trim 5.22 s (from 1:49.57; train-car floor) ·
07c 15 s trim 10.43 s (from 1:54.78; the bike, on the platform). Static camera, locked tripod.
**Hops:** four per bar. **Mouths:** Rubella **on** for the rap where her face reads (07a, 07b).
Lillith closed. The courier closed. "Square four thousand" is never shown.

### 07a — Down the stairs

**Start still**
```
Photoreal cinematic wide shot, 16:9, from the bottom of a tiled subway staircase looking up. One continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, running down the middle of the concrete steps, one square on each step. Halfway down, hopping: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lips parted on a word, eyes level, arms at her sides. A step behind her, Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. A bright rectangle of street daylight at the top of the stairs, commuters walking down the sides. Cool fluorescent subway light below, warm daylight above. Static camera, locked tripod, 28mm, clean natural grade, crisp tile and chalk detail, photoreal cinematic, no readable text, no readable signs, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The two women hop down the subway stairs one chalk square per step, on every beat, heels landing clean, no wobble. Rubella raps in small flat dry mouth shapes with no gestures. Lillith plays the whole way down. Commuters walk past on either side and do not look. Photoreal, cool fluorescent subway light.
```

**Last still:** same frame, the two women at the bottom step, the chalk running on along the platform out of frame.

### 07b — The train-car floor

**Start still**
```
Photoreal cinematic medium shot, 16:9, inside a subway train car, down the centre aisle. One continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, drawn along the car floor between the seats. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Hopping down the aisle toward camera, lips parted on a word, eyes level past the lens, arms at her sides. Behind her, Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Seated commuters on both sides looking at their phones and newspapers, not at them. Steel poles, plastic seats. Cool fluorescent subway light. Static camera, locked tripod, 35mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The two women hop down the train aisle on every beat, even and clean, the car swaying slightly. Rubella raps in small flat dry mouth shapes, no gestures. Lillith plays. No seated commuter looks up. Photoreal, cool fluorescent subway light.
```

**Last still:** same as start, the women two squares closer, lips closed.

### 07c — The bike hops on its own

**Start still**
```
Photoreal cinematic medium-wide, 16:9, on a subway platform. One continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, running along the platform past the yellow edge line. A bike courier in a plain grey jersey and helmet stands beside his bicycle, which rests on a chalk square, the courier's hands off the bars, face flat. In the background, hopping along the chalk: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Tiled walls, a waiting train with its doors open, commuters. Cool fluorescent subway light. Static camera, locked tripod, 35mm, clean natural grade, crisp chalk and steel detail, photoreal cinematic, no readable text, no readable signs, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The courier stands still, hands off the bike. On one beat the riderless bicycle hops forward one chalk square on its own, both wheels leaving the ground together, and lands upright on the next square, then stands still. The courier does not react; he looks ahead. Behind, the two women hop past along the chalk on every beat, Lillith playing, and do not look at the bike. Photoreal, cool fluorescent subway light.
```

**Last still:** same frame, the bike upright one square further on, the courier where he was, the women gone further along the platform.

---

## 08 — Pre-Chorus: The Pizza Guy (2:05.22–2:15.65)

**Job:** **callback.** The Pizza Guy crosses the back of the shot at his usual pace, stepping
exactly square to square on the chalk, **not hopping**, his box level at chest height. He doesn't
look at anyone. Nobody looks at him. In the foreground the two hop on "Hop / Hop / Two feet / Hop."
**Clip:** 08a 15 s trim 10.43 s. Static camera, locked tripod.
**Uniform:** per the rotation table; this pack's default is **#3 cable technician** (slate only).
**Hops:** four per bar for the two; **zero** for him. **Mouths:** all closed.

### 08a — Walk-through

**Start still**
```
Photoreal cinematic wide shot, 16:9, a downtown street corner. One continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, runs along the far sidewalk across the back of the frame, turns at the corner and comes forward along the near sidewalk. In the foreground on the near part of the chalk: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. At the back, entering frame left on the far stretch of chalk: an unhurried man in his late twenties in a clean, correctly worn cable technician's uniform, plain navy work shirt and a navy cap worn straight, a name tag turned edge-on so no letter can be read, dark work trousers with a sharp crease, scuffed black canvas sneakers, perfect upright posture, the straightest vertical line in the frame, professionally neutral face, a plain cardboard equipment box held level at chest height. Office towers, a newsstand with no readable print, a bus shelter. Hard bright downtown daylight between tall buildings. Static camera, locked tripod, 28mm, deep focus, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. In the foreground the two women hop square to square on every beat, even and clean, faces flat, lips closed, Lillith playing. Across the back of the frame the man in the navy cable technician's uniform walks from left to right along the far chalk at his usual unhurried pace, one step exactly on each square, never hopping, the box level at chest height, eyes forward, and exits frame right. He does not look at anyone. Nobody looks at him. Photoreal, hard bright downtown daylight.
```

**Last still:** same frame, the far sidewalk empty, the two women further along the near chalk.

---

## 09 — Chorus 2: DROP, MULTIPLIES (2:15.65–2:36.52)

**Job:** **multiplies** — a street full of commuters all hopping the same hopscotch in rhythm:
suits, a mail carrier, a woman with shopping bags, two kids. Rubella sings the hook.
**Clips:** 09a 6 s trim 5.22 s (hook close-up, **cut in on the drop downbeat at 2:15.65**; the
hopping crowd fills the soft background) · 09b 15 s trim 10.43 s (from 2:20.87; slow crane rise
over the street, world-transform move) · 09c 6 s trim 5.22 s (from 2:31.30; "It doesn't stop").
**Hops:** four per bar, everyone. **Mouths:** Rubella **on** for the hook (09a). Lillith and every
extra closed.

### 09a — The hook, the crowd behind

**Start still**
```
Photoreal cinematic close-up, 16:9. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Head and shoulders on a downtown sidewalk, lips just parted on a word, small flat mouth shape, eyes level past the lens, arms at her sides. Behind her, out of focus, a street full of people hopping on one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable: commuters in suits, a mail carrier, a woman with shopping bags, all in the air at the same moment. Office towers. Hard bright downtown daylight between tall buildings, light on her cheek. Static camera, locked tripod, 85mm, shallow depth of field, clean natural grade, crisp lace and lipstick detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Static camera, locked tripod, continuous take. Rubella sings in small flat dry mouth shapes, no belting, no expression, eyes level past the lens, and hops on the beat without her face changing. Behind her, soft, the whole street hops in perfect unison on every beat. Photoreal, hard bright downtown daylight.
```

**Last still:** same as start, lips closed.

### 09b — The whole street

**Start still**
```
Photoreal cinematic high wide shot, 16:9, above a long downtown street. One continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, running the full length of the sidewalk, and on every square a person mid-hop, all at the same height: commuters in dark suits with briefcases, a mail carrier with a shoulder bag, a woman holding shopping bags, two kids in backpacks, office workers with lanyards. In the middle of the line, two women in black lace: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Taxis and buses stopped in the street. Hard bright downtown daylight between tall buildings, long shadow stripes. Crane camera at second-storey height, 24mm, clean natural grade, crisp detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Slow crane rise, continuous take. Everyone on the chalk line hops together on every beat, up and down in perfect unison, faces flat and calm, mouths closed, nobody smiling, nobody looking at anyone. The guitarist in black lace plays the whole time. As the camera rises, the line of hoppers keeps going down the street and around the corner. Photoreal, hard bright downtown daylight.
```

**Last still:** higher on the same street, every square occupied, all hoppers landed at once.

### 09c — It doesn't stop

**Start still**
```
Photoreal cinematic medium-wide, 16:9, at hip height on the downtown sidewalk, looking along the chalk. In the foreground two kids in backpacks and a woman with shopping bags, mid-hop on one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, faces flat. Behind them: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. More hoppers stretching away. Hard bright downtown daylight between tall buildings. Static camera, locked tripod, 35mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. Everyone hops forward on every beat in unison, kids, the woman with the bags, the two women in black lace, faces flat. The shopping bags swing and settle. Nobody slows down. Photoreal, hard bright downtown daylight.
```

**Last still:** same frame, everyone landed one square further on.

---

## 10 — Breakdown: It's a Long Hopscotch (2:36.52–2:41.74)

**Job:** everything stops but a sub hum. At the top of a bank's lobby stairs, Rubella looks back
down at a crowd of hoppers waiting on their squares and says "It's a long hopscotch."
**Clip:** 10a 6 s trim 5.22 s, cut in **on the breakdown downbeat at 2:36.52**. Static camera,
locked tripod. Where the line sits inside the two bars is wherever the MiniMax take puts it.
**Hops:** none. Everyone waits on a square. **Mouths:** **spoken, not sung.** Rubella on, flat,
dry. Lillith closed. Extras closed.

### 10a — The bank stairs

**Start still**
```
Photoreal cinematic medium-wide, 16:9, from the side at the top of a grand marble staircase in a bank lobby. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. She stands on a chalk square on the top step, turned three-quarters, looking back down the stairs, lips closed, arms at her sides. Beside her, Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Down the stairs and across the marble lobby floor below: one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, and on every square a person standing still, waiting: suits, a mail carrier, a woman with shopping bags, two kids, all faces flat, all looking at nothing. Brass railings, tall windows, a high coffered ceiling. Pale marble-lobby daylight from tall windows. Static camera, locked tripod, 35mm, clean natural grade, crisp marble and lace detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. Nobody hops. Everyone on the stairs and in the lobby stands still on their square, waiting. Rubella, looking down at them, says one short line, flat and dry, small mouth shapes, no expression, then closes her mouth. Lillith's picking hand keeps moving softly on the strings. Nothing else moves. Photoreal, pale marble-lobby daylight.
```

**Last still:** same as start, lips closed.

---

## 11 — Solo: The Plaza (2:41.74–3:02.61)

**Job:** the drum-and-bass peak and the busiest the city gets. Overhead: a huge plaza chalked with
one giant winding hopscotch, hundreds of people hopping it in perfect double-time unison. Lillith
plays the riff in the middle, hopping. Faces calm.
**Clips:** 11a **shot seed 3**, 15 s trim 10.43 s (**cut in on the peak downbeat at 2:41.74**;
overhead, slow descent allowed: world-transform move) · 11b 10 s trim 5.22 s (from 2:52.17; Lillith
in the middle) · 11c 6 s trim 5.22 s (from 2:57.39; Rubella in the crowd).
**Hops:** **eight per bar**, every eighth note (one every 0.33 s). **Mouths:** all closed.

### 11a — The plaza (generate first, #3)

**Start still** (shot seed 3, conformed)
```
Photoreal cinematic overhead shot, 16:9, straight down on a huge city plaza of pale paving stones ringed by office towers. Chalked across the whole plaza, one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, winding back and forth in one giant switchback line, and hundreds of commuters standing on its squares in suits, work clothes and coats, briefcases and bags in hand. Near the centre, two women in black lace: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Hard bright downtown daylight between tall buildings, crisp short shadows on the paving. High overhead drone, wide lens, clean natural grade, crisp chalk and paving detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Overhead drone, slow descent, continuous take. Everyone on the giant chalk hopscotch hops together in fast double-time unison, quick, tiny, perfectly even hops, several a second, a ripple of hopping crossing the plaza along the winding line from one end to the other and back. Every face calm and flat. The guitarist in black lace at the centre plays fast and hops with everyone. Nobody breaks rhythm. Photoreal, hard bright downtown daylight.
```

**Last still:** the same overhead, lower, every hopper landed at once on their square.

### 11b — Lillith in the middle

**Start still**
```
Photoreal cinematic medium shot, 16:9, at chest height in the middle of the plaza. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. She plays a fast riff, fretting hand high on the neck, standing on one chalk square of one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable. Around her, soft, commuters mid-hop at the same height. Hard bright downtown daylight between tall buildings. Static camera, locked tripod, 50mm, shallow depth of field, clean natural grade, crisp mascara and lace detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. Lillith plays a fast riff and hops on the spot in tiny quick double-time hops with the whole crowd, several a second, mascara flawless, mouth closed, face calm, eyes on nothing. Her hands never miss. The crowd around her hops in unison. Photoreal, hard bright downtown daylight.
```

**Last still:** same as start.

### 11c — Rubella in the crowd

**Start still**
```
Photoreal cinematic medium-wide, 16:9, at hip height in the plaza crowd. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. She stands on a chalk square between a man in a dark suit and a mail carrier, all on one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, every face flat. Rows of hoppers behind. Hard bright downtown daylight between tall buildings. Static camera, locked tripod, 35mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Static camera, locked tripod, continuous take. Rubella hops in tiny quick double-time hops with everyone around her, several a second, heels landing clean every time, hair and lace barely moving, face completely unchanged, lips closed, eyes level. Nobody looks at anybody. Photoreal, hard bright downtown daylight.
```

**Last still:** same as start.

---

## 12 — Final Chorus a: Back Under the Bridge (3:02.61–3:13.04)

**Job:** the chalk leads out: back under the bridge, past the mall, the crowds thinning behind them.
**Clips:** 12a 6 s trim 5.22 s (hook close-up, **cut in on the final-chorus downbeat at 3:02.61**) ·
12b 10 s trim 5.22 s (from 3:07.83; under the bridge). Static camera, locked tripod.
**Hops:** four per bar (see *Open*). **Mouths:** Rubella **on** for the hook (12a). Lillith closed.

### 12a — The hook, leaving

**Start still**
```
Photoreal cinematic close-up, 16:9. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Head and shoulders, lips just parted on a word, eyes level past the lens. Behind her, out of focus, the last city block: a few people standing still on their chalk squares of one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, no longer hopping, and the dark underside of a concrete highway bridge. Hard bright downtown daylight between tall buildings, the first warmth in it. Static camera, locked tripod, 85mm, shallow depth of field, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Static camera, locked tripod, continuous take. Rubella sings in small flat dry mouth shapes, no expression, eyes level past the lens, and takes eight small quick hops, one on every beat, about one every 0.65 seconds, staying head-and-shoulders in frame. Behind her, soft, the last city hoppers stop on their squares one by one and stand still. Photoreal, bright downtown daylight.
```

**Last still:** same as start, lips closed.

### 12b — Under the bridge

**Start still**
```
Photoreal cinematic wide shot, 16:9, the city side of a concrete highway bridge with the city skyline beyond, seen from the suburb side looking back. One continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, running out from under the bridge toward camera. Coming out of the shadow under the bridge, hopping: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Far behind them, in the city, a few people standing still on squares. A shopping mall's blank side wall at frame right. Low warm late-afternoon light reaching under the bridge. Static camera, locked tripod, 35mm, clean natural grade, photoreal cinematic, no readable text, no readable signs, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The two women hop out of the bridge's shadow into the light toward camera on every beat, faces flat, Lillith playing, and pass out of frame. Behind them the last people stay standing on their squares. Photoreal, warm late-afternoon light.
```

**Last still:** the same frame, the chalk empty in front of the bridge, a few still figures far back.

---

## 13 — Final Chorus b: Back to One (3:13.04–3:23.48)

**Job:** suburban lawns again, sprinklers. The same street, the same house. Same pace as the start.
"Back to one."
**Clips:** 13a 10 s trim 5.22 s (the same street as 02a) · 13b 6 s trim 5.22 s (from 3:18.26; "Back
to one"). Static camera, locked tripod.
**Hops:** two per bar, the same pace as the start. **Mouths:** Rubella **on** for the hook (13b).
Lillith closed.

### 13a — The same street

**Start still**
```
Photoreal cinematic wide shot, 16:9, the same view as 02a, from the end of the porch path looking down the sidewalk. Far down the sidewalk, hopping toward camera: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. In the foreground, one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step, maple trees, the mailbox on its post. Low warm late-afternoon suburban sun, long soft shadows across the lawns. Static camera, locked tripod, 50mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. The two women hop up the sidewalk toward the camera at the same slow even pace as the start, about one hop every second and a bit, faces flat, Lillith playing. The sprinklers tick. Photoreal, low warm late-afternoon suburban sun.
```

**Last still:** same frame, the two women a few squares from the porch path.

### 13b — Back to one

**Start still**
```
Photoreal cinematic close-up, 16:9. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Head and shoulders, standing on the first square of one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, in front of a white house with a porch step, lips just parted on a word, eyes level past the lens. Soft lawns and a sprinkler behind. Low warm late-afternoon suburban sun on her cheek. Static camera, locked tripod, 85mm, shallow depth of field, clean natural grade, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Static camera, locked tripod, continuous take. Rubella lands on the first square on the beat and sings one short line in small flat dry mouth shapes, then stands still, lips closed, face unchanged. Photoreal, low warm late-afternoon suburban sun.
```

**Last still:** same as start, lips closed.

---

## 14 — Outro: One More Square (3:23.48–3:33.91)

**Job:** the squares end where they began, at the porch. The child holds out the chalk stub, now
tiny. **End reaction, spent once:** Rubella takes it, crouches, and draws one more square. Last
chime. Hold on the new square.
**Clips:** 14a **shot seed 4**, 6 s, use whole (from 3:23.48) · 14b 6 s trim to the end at
**3:33.91** (the hold). Static camera, locked tripod.
**Hops:** none. **Mouths:** closed. "Home" plays over the crouch (the use map has her mouth off
outside the hooks, the rap and the breakdown).

### 14a — The chalk stub (generate first, #4)

**Start still** (shot seed 4, conformed)
```
Photoreal cinematic medium-wide, 16:9. The same suburban porch at the end of the day: a small child of about six in a yellow T-shirt, blue shorts and white sneakers, chalk dust on both hands, standing at the foot of the porch step of a white house, holding out a tiny chalk stub at arm's length. In front of the child, at the last square of one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable: Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. A step behind her, Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. A sunny suburban street of mown lawns and ticking sprinklers outside a white house with a porch step. Low warm late-afternoon suburban sun, long shadows across the sidewalk. Static camera, locked tripod, 35mm, clean natural grade, crisp chalk dust and lace detail, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. Static camera, locked tripod, continuous take. Rubella takes the tiny chalk stub from the child with two fingers, crouches in her lace dress and heels without wobbling, and draws one more square on the sidewalk past the last one, four short even strokes. She stays crouched, face flat. Lillith keeps playing softly behind her. The child watches the square. Photoreal, low warm late-afternoon suburban sun.
```

**Last still**
```
Photoreal cinematic medium-wide, 16:9, same locked frame. Rubella: glamorous exhausted woman, long dark hair worn down, blood-red lipstick, modern long-sleeved black lace evening dress, black heels, flat unbothered face. Crouched on the sidewalk beside one freshly drawn chalk square, the tiny stub in her fingers. Lillith: glamorous woman in a modern black lace dress, long dark hair, flawless never-smudged mascara, safety glasses pushed up into her hair, sunburst hollow-body guitar on a strap, always playing, calm closed mouth. The child at the porch step. One continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable, now one square longer. Low warm late-afternoon suburban sun. 35mm, clean natural grade, photoreal cinematic, no readable text, no logos.
```

### 14b — Hold on the new square

**Start still**
```
Photoreal cinematic close shot, 16:9, looking down at the sidewalk. One freshly drawn pastel chalk square, its lines bright and clean, beside the smudged older squares of one continuous chalk hopscotch of single and double squares in pastel sidewalk chalk, numbers smudged soft and unreadable. At the frame edge, the hem of a black lace dress and the toe of a black heel. A few grains of chalk dust on the concrete. Low warm late-afternoon suburban sun, long soft shadows. Static camera, locked tripod, 50mm, clean natural grade, crisp chalk grain, photoreal cinematic, no readable text, no logos.
```

**Motion**
```
Static camera, locked tripod, continuous take. Nothing moves. The chalk dust settles. The light stays. Photoreal, low warm late-afternoon suburban sun.
```

**Last still:** same as start. Hold through the last chime to 3:33.91. End.

---

## Open (where the repo doesn't settle it)

- **Pizza Guy uniform vs. his last cut appearance.** The rotation rule is "never two consecutive
  appearances in the same uniform." The repo doesn't record which appearance was last cut, and
  recent drafts use red (*Turn the Rope*, *Who Cleans the Vacuum*), navy courier (*Halfway*), brown
  parcel (*Twenty-Four Doors*), dry-cleaning courier (*Throw Your Voice*), night bakery (*Ode to
  Joy*) and night milkman (*Count the People*). Cable technician (#3) appears in none of them except
  the *Pepperoni or Margherita* montage. Check before generating 08a; if needed, swap the uniform in both 08a prompts.
- **Segment 12 hop rate.** The song page sets suburbs at two per bar and the city at four, and the
  walk home runs 3:02.61–3:23.48, but it doesn't say which rate 12 uses. This pack uses four per bar
  in 12 (still on city streets, breakbeat still under it) and two per bar from 13, where the drop
  map says "same pace as the start."
- **Breakdown hands.** The lock says Lillith never stops playing, and the breakdown has no guitar
  in the mix (sub hum only). 10a keeps her picking hand moving softly. If that reads as a second
  joke, still her hand for 10a only.
- **Exact cut points inside the master.** The breakdown line's position inside 2:36.52–2:41.74 and
  the last chime's position inside the outro aren't in the repo. Set them from the MiniMax master.
- **City extras' wardrobe and the child's clothes** are this pack's picks for continuity, not
  canon. To change one, change its block above and the same words in every prompt that pastes it:
  the child in 01a, 02b, 03a and 14a; the extras in 06c, 07c, 09 and 11. Change short mentions too,
  like "the man in the grey suit" in the 06c start still and motion.

---

*Weeks on Fire · Sidewalks · Lace Waterfall · `promote?: yes`. Farm #22 (picture), #18/#33 (song). Never #42.*
