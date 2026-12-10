---
id: pancake-hat-song
title: Pancake Hat
added: 2026-12-07
genre: 1950s kids'-TV ragtime piano with jug band
description: "A calm bear chef flips a pancake and it sticks to the ceiling. Then another. Then the pan. He waits. They all come down on the cat."
episode: Drawer / cartoon song (not promoted)
tags: [drawer, kid-silly, cartoon, animals, bear, cat, breakfast, falls, rule-of-three]
instrumental: false
audioFile: null
---
# Pancake Hat — drawer sketch

**Drawer.** `promote?: no`. Not in `songs/` proper, not codegen'd, no `songId` bound.
Register: **kid-silly**. (The Show desk said no kid-silly this week; this pass's brief required one.
It sits on an existing seed instead of adding a premise, and is short.)

## Video first

**Sits on:** `content/cartoons/pancake-hat.json` ("Pancake Hat", cartoon seed, status `sketched`,
~6–8s, early-1990s TV cel style). No song exists for it (grepped `songs/`, `songs/_drawer/`,
`ideas/`, `notes/` for `pancake-hat` / "pancake"; `ideas/silly-packet-farm.md` `pancake-moon` is a
different joke: one pancake orbits a lamp and lands back in the pan). Stretched to a 20-second,
two-clip edit.

**Deliberate variation from the seed:** the bear chef is **calm**, not grinning: he flips like a
job and waits with the pan at his side. The seed's one pancake becomes rule of three with a wrong
third: pancake, pancake, then **the frying pan itself** sticks to the ceiling. The cat stays flat.

`laugh:` The pancakes stick to the ceiling, then the pan does too, and everything falls on the cat like a hat.
`drop:` **Falls.** At 0:10.0 pancake, pancake and pan drop one after another onto the cat: two
pancakes stack into a beret, the pan lands on top like a lid, butter pat on the pan, syrup down
one ear.
`end reaction:` the cat licks one drip of syrup off its nose at 0:18.5. Spent once. The bear does not react.
`do-not:` let the bear grin, cheer or look up in surprise; let the cat flinch, hiss or run; let
anything break, burn or miss the cat; add a fourth thing; put words on screen; let anyone look
at camera.
`promote?:` no.

## Video use map

- **Target length:** 20.0s. 120 BPM in 4/4, one bar = 2.0s, 10 bars. Song length = picture length.
- **Clips (Grok Imagine, chained, used whole):** Clip A **10s** (0:00–0:10): flip one sticks
  (0:02), flip two sticks (0:04), on flip three the whole pan leaves his paw and sticks (0:06);
  the bear stands with an empty paw and waits. Clip B **10s** (0:10–0:20): pancake falls (0:10.0),
  pancake falls (0:11.0), pan falls (0:12.0), all onto the cat; hold; lick at 0:18.5. Chain: the
  last frame of A (two pancakes and a pan on the ceiling, bear waiting, cat on the counter below)
  is the start still of B.
- **Pattern:** each flip is beat one of a bar with a slide-whistle up; each landing in B is a
  washboard hit.
- **Breaks:** (1) **written silence 0:07.0–0:10.0, unscored**: everyone waits, only a faint drip;
  (2) full band on the first fall at 0:10.0; (3) song ends 0:16.0; **0:16.0–0:20.0 unscored**,
  kitchen hum, lick at 0:18.5, cut.
- **Mouths:** **off.** Off-screen singer: one plain, cheerful-flat male voice, like a cooking
  show host who is not excited.
- **Diegetic sound:** pan sizzle, the soft *thup* of each thing sticking, the drip, the *clang*
  of the pan landing (soft, not painful).

## Start still (clip A)

Use the seed's `grokImaginePrompt` with three changes: replace "grinning hugely holding an empty
frying pan" with "calm, flat expression, holding a frying pan with a golden pancake in it level at
chest height"; replace the cat "wearing a golden pancake perfectly on its head like a beret, a
square pat of butter on top, maple syrup slowly dripping down over one ear, the cat staring flatly
at the camera" with "sitting upright on the counter below the ceiling, bare head, staring flatly
at the stove"; remove "a flour cloud in the air".
Clip A motion: "The calm bear chef flips the pancake; it flies up and sticks flat to the ceiling.
He pours and flips a second; it sticks beside the first. On the third flip the whole frying pan
leaves his paw and sticks to the ceiling too. He lowers his empty paw and waits, calm. The cat
does not move." Clip B motion: "One pancake drops from the ceiling onto the cat's head, then the
second on top of it, then the frying pan lands on top like a lid. A pat of butter slides onto the
pan; syrup drips down one ear. The cat stays flat, then licks one drip off its nose."

## Drop map (picture time = song time)

| time | picture | sound |
|---|---|---|
| 0:00–0:02 | Bear, pan, pancake, flat cat. | Ragtime piano intro. |
| 0:02–0:07 | Pancake sticks. Pancake sticks. Pan sticks. | Verse 1; slide whistle per flip. |
| 0:07–0:10 | Bear waits, empty paw. Cat waits. | **Silence.** One drip. |
| 0:10.0 | **DROP. Falls.** Pancake, pancake, pan onto the cat. | Jug band, washboard hit per landing. |
| 0:10–0:16 | Butter, syrup. The hat is complete. | Chorus: title sung. |
| 0:16–0:20 | Hold. **Lick at 0:18.5.** | **Silence.** Cut. |

## Callbacks spent

1. **Nothing happening, extremely well (written silences)** — 3.0s timed wait before the drop,
   unscored; plus the 4.0s tail.
2. **Bag at chest height** (portable form) — the pan with its pancake held level at chest height
   in the start pose, uncommented.

Two callbacks only, on purpose (a 20s short; Eight Arms was held for three).

STYLE:

Cheerful 1950s kids-TV ragtime piano with a small jug band, 4/4 at 120 BPM, about sixteen seconds of music then four seconds of silence, bouncy stride piano, kazoo, washboard, jug bass, a slide whistle going up on each flip, a bar and a half of total silence before the drop, then the full jug band jumps in, simple happy cartoon energy, one plain male lead vocal, cheerful but flat and unexcited like a calm cooking-show host, no belting, no choir, no ad-libs, no spoken lines, ends on one sung word with no final chord and no fade

LYRICS:

[Intro]

[Verse 1]
Flip it up
Flip it up
Flip it up

[Chorus]
Pancake hat
Pancake hat
Two and a lid
Pancake hat

NOTES:

- Hook = title, sung in the first (only) chorus, three times. Title rule ✔.
- The verse is three identical lines on the three flips; the picture supplies the wrong third
  (the pan), the song does not mention it.
- MiniMax-clean: sung words plus [Intro] [Verse 1] [Chorus] only. Trim any closing chord at the
  end of the last "hat".
- STYLE is one comma line, about 560 characters.
- Kid block: ends on a reveal like *Egg Xylophone*; run it before *Count the People*, which ends one short.

Farm: songs → #18/#33, picture pairing → #22, never #42
