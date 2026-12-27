# Uplifting trance — five female-vocal songs

*Packet overview and farm notes. Text only. 2026-12-27. `promote?: no` (hold) on all five.*

**Kind:** song packet, player shelf. Not a cutaway bed unless one is assigned later.
**Songs:** [`songs/_drawer/uplifting-trance/`](../songs/_drawer/uplifting-trance/README.md) (drawer, not codegen'd)
**Farm:** [#18](https://github.com/ford442/weeks_on_fire/issues/18) · [#33](https://github.com/ford442/weeks_on_fire/issues/33)
**Do not dump on #42.**

Five sincere trance songs. No joke, no structural flaw, no cast, no picture. They are filed in
the drawer because `promote?: no` means the drawer here: nothing in `songs/`, nothing in
`content/`, nothing on Suggestions.

---

## Genre lock (owner, 2026-12-27)

- 90s/early-2000s uplifting trance
- 138–142 BPM
- Female vocal (emotional, soaring, anthemic)
- Rolling four-on-the-floor, deep sidechained bass, bright supersaw leads, long builds, big drops
- Instrumental beds with clear vocal chorus sections
- Clean sequenced production

Also locked for this packet:

- One uncredited session soprano per track. Not Rubella (she never belts), not Lillith. No male
  voice, no rap, no MC, no crowd.
- Worlds do not mix. No building, no Pizza Guy, no EyeWash, no named cast in any lyric.
- No copyrighted lyrics. No real trance record, artist or label is named or quoted.
- Songs only. No picture prompts, no stills.

## Track list (suggested shelf order)

| # | Title | BPM | Key | Length | One line | `promote?` |
|---|---|---|---|---|---|---|
| 1 | [This Way the Light Stays On](../songs/_drawer/uplifting-trance/This_Way_the_Light_Stays_On.md) | 140 | A minor → C major | ~4:07 | The opener. Classic shape, piano breakdown, chorus held back until the breakdown. | no (hold) |
| 2 | [Hold the Frequency](../songs/_drawer/uplifting-trance/Hold_the_Frequency.md) | 139 | G minor | ~4:09 | Hypnotic. A pluck arpeggio is the hook; breathy long notes; nylon guitar breakdown. | no (hold) |
| 3 | [The Drop Is Already Ours](../songs/_drawer/uplifting-trance/The_Drop_Is_Already_Ours.md) | 142 | D minor | ~3:50 | The peak. Belted hook, chord-stab lead, a bar of silence before the last drop. | no (hold) |
| 4 | [Over the Build](../songs/_drawer/uplifting-trance/Over_the_Build.md) | 141 | B minor → D major | ~4:19 | Strings in the lead, an early breakdown, one thirty-two-bar build. | no (hold) |
| 5 | [Soft Return](../songs/_drawer/uplifting-trance/Soft_Return.md) | 138 | E♭ major | ~3:43 | The come-down and closer. Filtered lead, glass bells, half voice. Still 138. | no (hold) |

Total about 20 minutes. The five differ on purpose in key, tempo, lead sound, breakdown
instrument, vocal delivery and form, so a listener can tell them apart with the titles hidden.

## Generate first

1. **This Way the Light Stays On.** It is the plainest statement of the genre lock. If MiniMax
   gets this one right (tempo held, a real breakdown, the chorus belted over the lead), the
   STYLE vocabulary is proven for the other four.
2. **Hold the Frequency.** It is the furthest from the first: no big lead until late, a
   breathy held vocal, chorus before drop. If both come back sounding distinct, the packet
   works as five songs and not one song five times.

Hold *Soft Return* for last. It is judged against the other four, so it needs them to exist.

## Farm notes

- Songs farm on issues **#18** (song pipeline) and **#33** (pitch template). Comment drafts:
  [`../notes/issue-18-33-uplifting-trance-comments.md`](../notes/issue-18-33-uplifting-trance-comments.md).
- **Never #42.** That is the Episode 4 hub.
- **No picture note** (the #22 kind), because there is no picture.
- Each `STYLE:` is one paragraph under MiniMax's 2,000-character style limit (1,724–1,810
  characters). Each lyric is under 800 characters against a 3,500 limit.
- Lyric tags follow `kimi_minimax_guide.md`: `[Break]` for the breakdown and `[Build Up]` for
  the build, because that guide has no `[Breakdown]` or `[Build]` and warns that unlisted tags
  may be sung. The request named `[Breakdown]`; if the owner wants that spelling, it is a
  find-and-replace across five files, best tried on one render first.
- Long forms are a risk: bar counts are in each STYLE, but MiniMax may shorten a 32-bar build
  or a 24-bar breakdown. Check lengths on the first two renders before generating the rest.

## Song method (flagged, not re-decided)

`docs/song-method.md` is an owner lock: the video concept comes first, and a drawer sketch
names its video. For this packet the owner asked for songs with no video. Each card says so
("No picture assigned (owner request 2026-12-27): player-shelf track") and gives only the parts
of the use map that make sense without a picture: length, where the voice is, and where an
editor could get in and out if a track is later assigned as a bed. No video was invented. The
open gaps in `docs/song-method.md` (items 2 and 3) are still open.

## Neighbours

*Build It Back* is the nearest (uplifting trance, 138, E major, a picture song with a quick
unbelted voice). Then *Look Both Ways* (134 dream trance, piano), *Twenty Fireplaces* (138
Christmas dream trance), *Twilight Time* (150 rave / eurodance), *One Noodle* (180 freeform),
Nova's [`night-side.md`](night-side.md) (instrumental, 120–132) and the joke lane in
`songs/_drawer/electronic-jokes/` (which has its own trance anthem, *Nobody Move*). Each card's
NOTES say why it is not those.

## What promotion would need (later, owner's call)

1. A render the owner likes. Nothing here has been generated.
2. A taxonomy genre. Checked 2026-12-27: `content/taxonomy.json` has **no** "Uplifting Trance"
   and **no** "Trance" in `genres`. The existing trance songs use `genre: "Techno & house"`
   with the detail in `subgenre` (*Build It Back*, *Look Both Ways*, *Twenty Fireplaces*);
   *Twilight Time* uses `"Dance & disco"`. On promotion the frontmatter would become
   `genre: "Techno & house"` + `subgenre: "Uplifting vocal trance"`, unless the owner adds a
   genre. Taxonomy was not edited.
3. An `episode` value from the taxonomy in place of `Drawer / not promoted`, and a `status`.
4. Move the file to `songs/`, add the mp3 if there is one, then `npm run codegen` and
   `npm run codegen:check`, and commit the regenerated files.
5. If a track is ever assigned to a picture, it goes back through `docs/song-method.md` with
   that video named.

---

*Boarded 2026-12-27. Drawer. Hold.*
