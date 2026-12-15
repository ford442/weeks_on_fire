---
stream: songs
status: draft
created: 2026-12-12
reviewed:
generated:
links: [ideas/songs/hyphon/2026-12-12-lost-sock-rave.aisong.json, songs/_drawer/electronic-jokes/README.md]
notes: "Hyphon guide-track song for MiniMax cover mode: lyrics plus an AISongData v1.1 file (ford442/web_sequencer). Ultra-upbeat 150 BPM hardstyle-leaning rave; every sock the dryer ever ate is at a rave on the other side of the dryer door. Rubella sings it flat; Lillith answers the bridge. No new canon; dryer is unnumbered (not forty-seven). Validated against docs/schemas/ai-song.schema.json (0 errors); not yet run through pnpm run ai-song:render."
---

# Lost Sock Rave — Hyphon guide song

- **Premise:** every sock the dryer ever ate is at a rave on the other side of the dryer door.
- **Laugh (kid words):** *The socks the dryer eats aren't lost, they're at a rave.*
- **Sound:** 150 BPM, A minor (Am–F–C–G), hardstyle-leaning rave: four-on-the-floor kick, offbeat rolling 303 bass, 16th hats, open hats on the offbeats, offbeat chord stabs, snare-roll builds that gap on the last beat.
- **Voices:** Rubella sings everything flat over the loudest music in the building. Bridge: Rubella "I want my sock back." / Lillith "It's busy."
- **Length:** 96 bars = 48 measures of 32 steps = 2:33.6. One lyric line per bar.

## Lyrics

```
[Intro]
Load it up

[Verse]
Two socks in
One sock out
Every Thursday
No doubt
Check the drum
Check the lint
Not a thread
Not a hint

[Build]
Spin, spin, spin, spin
Where do they go
Spin, spin, spin, spin
Where do they go

[Drop]
Lost sock rave
Lost sock rave
One of each
Lost sock rave
Lost sock rave
Lost sock rave
One of each
Lost sock rave
Lost sock rave
Lost sock rave
One of each
Lost sock rave
Lost sock rave
Lost sock rave
One of each
Lost sock rave

[Verse]
Down the drain? No
In the hall? No
Through the dryer door
To a disco floor
Odd socks dancing
Stripes and dots
Lace ones too
All the lost ones

[Build]
Spin, spin, spin, spin
Where do they go
Spin, spin, spin, spin
Where do they go

[Drop]
Lost sock rave
Lost sock rave
One of each
Lost sock rave
Lost sock rave
Lost sock rave
One of each
Lost sock rave
Lost sock rave
Lost sock rave
One of each
Lost sock rave
Lost sock rave
Lost sock rave
One of each
Lost sock rave

[Bridge]
I want my sock back
It's busy

[Build]
Spin, spin, spin, spin
Where do they go
Spin, spin, spin, spin
Where do they go

[Drop]
Lost sock rave
Lost sock rave
One of each
Lost sock rave
Lost sock rave
Lost sock rave
One of each
Lost sock rave
Lost sock rave
Lost sock rave
One of each
Lost sock rave
Lost sock rave
Lost sock rave
One of each
Lost sock rave

[Outro]
Load it up
```

## Section map (bars, 1 bar = 1.6 s)

| Bars | Section | What plays |
|---|---|---|
| 1–8 | Intro | 303 lead riff with the filter opening; kick from bar 5; "Load it up" at bar 7 |
| 9–16 | Verse | lead follows the vocal; offbeat 303-sqr bass; kick, snare, offbeat hats |
| 17–20 | Build | "Spin…" on the lead; bass and snare roll up; cutoffs sweep open; the last beat drops out |
| 21–36 | Drop | hook on the lead; rolling accented bass with slides; macro-chords stabs; 16th hats, open hats |
| 37–44 | Verse 2 | as verse 1 |
| 45–48 | Build | |
| 49–64 | Drop | |
| 65–72 | Bridge | no kick; long low notes; the two spoken lines |
| 73–76 | Build | |
| 77–92 | Final drop | hook louder, open hats busier |
| 93–96 | Outro | riff, "Load it up", one last kick |

## JSON

[`2026-12-12-lost-sock-rave.aisong.json`](2026-12-12-lost-sock-rave.aisong.json) — AISongData v1.1, `stepCount` 32, 56 patterns (21 lead, 12 bass, 8 vocal), 48 song rows.

- **synthA** `303-saw`: the lead, note for note on the vocal melody (A3–A4), plus an accented riff with slides in the intro and outro.
- **bass2** `303-sqr`: offbeat bass. Rolling 16ths with accents and slides in the drops; an 8th-note roll with rising velocity in the builds.
- **synthB** `macro-chords`: offbeat stabs in the drops.
- **Drums:** kick, snare, closedHat, openHat.
- **Automation:** in each section, synthA's and bass2's filterCutoff move with the section (opening in the intro and builds, pumping in the drops, closing in the outro). synthA's filterResonance and decay, bass2's decay and bass2's filterResonance repeat every measure.

## Vocal guide: the TTS banks

| Bank | ttsText | Fires on | Note, length |
|---|---|---|---|
| 0 | Load it up | bar 7, bar 95 | C4, 1 bar |
| 1 | the whole of verse 1 | bar 9 | A3, 8 bars (stretch) |
| 2 | the whole of verse 2 | bar 37 | A3, 8 bars (stretch) |
| 3 | Spin, spin, spin, spin. Where do they go? | the first and third bar of every build | E4, 2 bars |
| 4 | Lost sock rave | bars 1, 2 and 4 of every drop phrase | A3, 12 steps |
| 5 | One of each | bar 3 of every drop phrase | D4, 12 steps |
| 6 | I want my sock back. | bridge bar 3 (Rubella: low, flat) | A3, 1 bar |
| 7 | It's busy. | bridge bar 5 (Lillith: bright, flat) | C4, 8 steps |

Every bank is in `mode: "stretch"`, so the TTS take is time-stretched to the note's length and starts exactly on its step.

## After import

1. Import the JSON in the **AI Song** modal.
2. In the **Sampler**, generate TTS on banks 0–7 (each bank already carries its text). Use one low, flat voice for 0–6 and a brighter one for 7.
3. Play it through. If the long verse takes (banks 1 and 2) sound too slowed, regenerate them faster, or split each verse into two banks and move the second hit to bar 13 / bar 41.
4. Render the mix and give it to MiniMax cover mode with the lyrics above.

Farm: songs → #18/#33, picture pairing → #22, never #42
