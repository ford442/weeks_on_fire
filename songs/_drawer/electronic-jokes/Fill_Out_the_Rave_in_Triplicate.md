---
id: fill-out-the-rave-in-triplicate
title: Fill Out the Rave in Triplicate
added: 2026-12-15
genre: "Techno & house"
subgenre: "Hardstyle-leaning rave × UK offbeat bass, 150 BPM"
description: "A deadpan rave anthem where the rave has to be filled out in triplicate, the elevator only plays bangers and the drop is a spin cycle. Guide track for MiniMax cover mode, built in Hyphon."
episode: Drawer / not promoted
tags: [drawer, electronic-jokes, rave, hardstyle, 150bpm, hyphon, minimax-cover-guide, rubella, lillith, laundry, silly]
instrumental: false
audioFile: null
---
# Fill Out the Rave in Triplicate — drawer sketch

**Drawer.** `promote?: no`. Folder: [`README.md`](README.md). Not codegen'd, no `songId` bound.

| field | value |
|---|---|
| premise | Rubella brings her laundry to a rave and treats it like paperwork; Lillith turns every wash setting into a crowd chant. The drop is the spin cycle. |
| genre / bpm / key / length | hardstyle-leaning rave × UK offbeat bass / 150 / C minor / ~2:08 (80 bars) |
| who sings | Rubella: deadpan, half-spoken verses and the "Attention please" lines read flat. Lillith: chants the hook and the drops. |
| joke type | the whole subject (a rave run like a laundry room) + wrong scale (floor ninety-nine, fold the building flat) |
| laugh | **She does her laundry at a rave, and on the drop all the washing machines spin at once.** |
| look | the building's laundry room after hours shot like a warehouse rave: strobes through the porthole doors, Rubella in black lace folding a towel in time, Lillith on top of a dryer |
| neighbor | [`Laundry_Is_a_Building.md`](Laundry_Is_a_Building.md) (same day, same Hyphon lane, D minor, 77 s: this one runs 2:08 in C minor and its drop is the spin cycle, not the building) · [`Holding_a_Position_Jump.md`](Holding_a_Position_Jump.md) (the elevator lane) · [`../Theres_a_Cloud_in_the_Dryer.md`](../Theres_a_Cloud_in_the_Dryer.md) (same room, never same packet) |

## Video first (owner lock) — OPEN

No picture is named for this sketch: the request came genre-first, as a guide track for
MiniMax cover mode. `docs/song-method.md` puts the video first, so the video is **the
owner's to name**. Items 2 and 3 of the method (diegetic sound, the MiniMax pass) are not
filled in here either.

Candidate plate, not decided: the building's laundry room, which is "a neutral zone until the
music starts." If the owner picks it, this is the bar grid the guide track already has
(150 BPM, 1 bar = 1.6 s):

| time | bars | section | picture idea (proposal only) |
|---|---|---|---|
| 0:00–0:06.4 | 1–4 | Intro, spoken | dark laundry room, the intercom speaks, kick comes in on bar 3 |
| 0:06.4–0:19.2 | 5–12 | Verse 1 | Rubella walks in with the basket, mouths on |
| 0:19.2–0:25.6 | 13–16 | Build | snare roll; every porthole light blinks faster |
| 0:25.6–0:38.4 | 17–24 | Chorus | Lillith on the dryer, mouths on |
| 0:38.4–0:51.2 | 25–32 | **Drop 1** | **multiplies:** every washer starts its spin cycle at once, on the downbeat |
| 0:51.2–0:57.6 | 33–36 | Bridge, kick out | one spoken line; everyone freezes mid-fold |
| 0:57.6–1:10.4 | 37–44 | Verse 2 + Build | the lobby fog rolls in under the door |
| 1:10.4–1:23.2 | 45–52 | Chorus | as before |
| 1:23.2–1:36.0 | 53–60 | **Drop 2** | **transforms:** the folded shirts flap like a crowd's hands in the air |
| 1:36.0–1:48.8 | 61–68 | Final Chorus | full room |
| 1:48.8–2:01.6 | 69–76 | **Final Drop** | the dryers spin so fast the room spins with them |
| 2:01.6–2:08.0 | 77–80 | Outro, kick out | one end reaction: Rubella hands Lillith one folded hat. Mouths off on the last spoken line |

Breaks for picture sound: the bridge (0:51.2) and the last two bars have no kick.

## Guide track (Hyphon AISongData v1.1)

[`Fill_Out_the_Rave_in_Triplicate.hyphon.json`](Fill_Out_the_Rave_in_Triplicate.hyphon.json)
sits beside this file. Load it in the Hyphon DAW (`ford442/web_sequencer`) with **Import AI
Song**. It is the musical skeleton for MiniMax **cover mode**.

- 150 BPM, swing 52, 32 steps per pattern (2 bars), C minor, 40 song rows = 80 bars.
- `synthA` = `303-saw` lead that follows the vocal contour, with slides and accents.
- `bass2` = `303-sqr` rolling offbeat bass with slides and accents.
- Drums: four-on-the-floor kick, claps on 2 and 4, offbeat open hats, snare rolls in the builds,
  a heavier kick pattern in the drops; kick out in the bridge and the last row.
- Automation on both 303s in every melodic pattern: `filterCutoff` sweeps (open into each drop),
  `filterResonance` and `decay`.
- Sampler vocal guide, 8 banks with `ttsText`, one line each: the hook, the drop chant, the
  three verse couplets, the two chorus answer lines, and the "Attention please" line. Long notes play
  whole phrases where the vocal sits; the builds and drops use one- and two-step chops.
- To hear the vocal guide: open the Sampler panel and press **VOCALS** (renders every bank with
  a phrase and mutes Synth B), or **GEN** for one bank.
- Checked with the repo's JSON schema and with Hyphon's own `validateAISongData` and
  `convertAISong(data, { strict: true })`: valid, no warnings. Not yet rendered with
  `ai-song:render`.

STYLE:

Sincere ultra-upbeat modern rave, 150 BPM locked, C minor, 4/4, about two minutes eight, no tempo drift. Hardstyle-leaning distorted kick four to the floor, claps on two and four, offbeat open hats, snare rolls into every drop. Two acid 303s: a squelchy saw lead that copies the vocal melody, and a rolling square-wave bass on the offbeats, filters sweeping wide open into each drop and closing in the breaks. Lead one: dry, slightly raspy, completely deadpan, half-spoken, unimpressed. Lead two: bright, delighted, chanting the hooks and drops like a crowd leader. A flat public-address voice says the intro, bridge and outro lines. The bridge drops the kick for one spoken line, then everything slams back. Crowd-chant energy, huge and silly, played completely straight. Use the Rubella voice for lead one and the Lillith voice for lead two.

LYRICS:

[Intro]
Attention please
The rave is closed for inventory

[Verse 1]
Took the elevator up to floor ninety-nine
It only plays bangers and it won't wait in line
Brought my laundry in a basket and a form in a pen
Signed it in triplicate, then signed it again

[Build]
Fill, fill, fill, fill
Fill-fill-fill-fill-fill-fill-fill
Fill out the rave!

[Chorus]
Fill out the rave in triplicate!
Fold your shirts, fold the building flat
Fill out the rave in triplicate!
Inventory says we have one hat

[Drop]
Spin cycle! Tumble dry low!
Spin, spin, spin, spin!
Spin cycle! Tumble dry low!
Spin, spin, spin, spin!

[Bridge]
Attention please
The rave is closed for inventory

[Verse 2]
The lobby has a fog machine, the fog is wearing lace
The lace has got a permit to be in this place

[Build]
Fill, fill, fill, fill
Fill-fill-fill-fill-fill-fill-fill
Fill out the rave!

[Chorus]
Fill out the rave in triplicate!
Fold your shirts, fold the building flat
Fill out the rave in triplicate!
Inventory says we have one hat

[Drop]
Spin cycle! Tumble dry low!
Spin, spin, spin, spin!
Spin cycle! Tumble dry low!
Spin, spin, spin, spin!

[Final Chorus]
Fill out the rave in triplicate!
Fold your shirts, fold the building flat
Fill out the rave in triplicate!
Inventory says we have one hat

[Final Drop]
Spin cycle! Tumble dry low!
Spin, spin, spin, spin!
Spin cycle! Tumble dry low!
Spin, spin, spin, spin!

[Outro]
Fill out the rave in triplicate!
Attention please
The rave is closed for inventory

NOTES:

**Callbacks spent, as references (picture only, lyrics unchanged):**
- **Contraband detergent** stands in Rubella's basket like a trophy the whole song. Never used.
- **Phyllis as an intercom voice** says every "Attention please" line. Never a face.
- **INDOOR WEATHER:** a complaint form with that box ticked is taped to the lobby door when the
  fog rolls in (verse 2). Background only.

**Forms and inventory are words, not the punch.** The house brief keeps paperwork and inventory
out of the picture's punch. Here they live in the lyric only; the picture's drops are the
washers (multiplies) and the shirts (transforms).

**Elevator lock:** the elevator "only plays bangers" means music in the car. It does not sing
back and says floor numbers only. "Floor ninety-nine" is a wrong-scale lyric; it does not count
the building's floors and does not touch the thirteenth floor.

**Do-not:** no real detergent or appliance brand. No new canon.
