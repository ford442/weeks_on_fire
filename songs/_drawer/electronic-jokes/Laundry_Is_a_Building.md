---
id: laundry-is-a-building
title: Laundry Is a Building
added: 2026-12-15
genre: "Techno & house"
subgenre: "Hardstyle-leaning rave × UK garage, 150 BPM"
description: "A deadpan rave anthem insisting that laundry is a building. Forms, lace, an elevator and a full inventory are involved. Guide track for MiniMax cover mode, built in Hyphon."
episode: Drawer / not promoted
tags: [drawer, joke-anthem, rave, hardstyle, uk-garage, 150bpm, hyphon, minimax-cover-guide, laundry, elevator, lace, forms]
instrumental: false
audioFile: null
---
# Laundry Is a Building — drawer sketch

**Drawer.** Not in `songs/` proper, not codegen'd, no `songId` bound.

## Video first (owner lock) — OPEN

No picture is named for this sketch. `docs/song-method.md` puts the video first, so the
video use map (target length, pattern, breaks, mouths on/off) is **not written**. It is the
owner's to name, or to pick a plate. Until then the length below is the guide track's own:
48 bars at 150 BPM, about 77 seconds.

## Guide track (Hyphon AISongData v1.1)

`Laundry_Is_a_Building.hyphon.json` sits beside this file. Load it in the Hyphon DAW's AI
Song modal (`ford442/web_sequencer`). It is the musical skeleton for MiniMax **cover mode**.

- 150 BPM, swing 56, 16 steps per bar, D minor / phrygian, 48 bars.
- `synthA` = `303-saw` lead. It follows the vocal contour of the hook (`Laun-dry-is-a-build-ing`
  is `D F A A C A` on steps 0, 3, 6, 8, 10, 12).
- `bass2` = `303-sqr` rolling offbeat bass (steps 2, 6, 10, 14) with slides and accents.
- Drums: four-on-the-floor kick, snare on 2 and 4, offbeat open hats, 16th closed hats in the drops.
  Builds drop the last kick and roll the snare.
- Filters move: pattern-local `filterCutoff` sweeps on both 303s, plus song-wide
  `filterResonance` and `decay` lanes on both.
- Sampler vocal guide (TTS is generated later in the Sampler):
  bank 0 = `Laundry is a building` (hook), bank 1 = `Inventory` (chant), bank 2 = `Fill out form seven` (verse tag).

Form: Intro 4 · Verse 1 8 · Build 4 · Drop 8 · Verse 2 8 · Bridge/Build 4 · Final drop 8 · Outro 4.

STYLE:

Ultra-upbeat modern rave: hardstyle-leaning four-on-the-floor kick with a UK garage skip in the verses, 150 BPM locked, D minor, 4/4, about one minute seventeen, no tempo drift. Bright acid 303 lead in saw and a rolling square-wave 303 bass on the offbeats, both with filters sweeping open into every drop. Big claps on two and four, bouncy shuffled hats, open hat on every offbeat in the drops. Riser and snare roll into each drop, then a hard stop for one beat. One deadpan lead voice, dry and flat, delivering every absurd line as plain fact. A chopped vocal stab of the word inventory answers the hook. Festival-ready, bright and slightly unhinged. No dark techno, no industrial, no key change.

LYRICS:

[Intro]
Attention
This building is laundry

[Verse 1]
Fill out form seven
Fill out form seven again
Count the lace
Count the lace
The elevator folds
It folds on Tuesdays
Nothing is missing
Everything is lace

[Build]
Sort it
Sort it
Press the button
Floor nine is a sock
Floor nine is a sock

[Chorus / Drop]
Laundry is a building
Inventory
Laundry is a building
Inventory
Take the elevator to the lace
Laundry is a building
Inventory
Please fold the stairs

[Verse 2]
Fill out form eight
It is form seven in a hat
Count the lace
Count the lace
Lobby is a towel
The towel has a lobby
Nothing is missing
Everything is lace

[Bridge]
(spoken, dry)
Please remain on the floor
The floor is also laundry
Sort it
Sort it
Press the button
Everybody in the building

[Final Drop]
Laundry is a building
Inventory
Laundry is a building
Inventory
Take the elevator to the lace
Laundry is a building
Inventory
Please fold the stairs

[Outro]
Laundry is a building
Laundry is a building
Inventory
Laundry is a building
