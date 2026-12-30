# Weeks on Fire — weekly plan

## Today's focus

**2026-12-30 · Fix First mode.** The site is healthy; the song pipeline is jammed. The ledger has 44 `queued` songs and one `generated`, and no take is linked to any of them. Images and lore have never had an item. `scripts/land-song.py` (#390) is the way out, but it refuses 20 of the 44 because they still live in `songs/_drawer/` (12) or `ideas/songs/` (8).

1. Let a drawer or `ideas/songs/` song land: add a promote step in front of `land-song.py`.
2. Check the five unresolved CodeRabbit threads on #390 (two marked major, both about frontmatter edits) and fix the ones that still reproduce.
3. Restore the 12-24 review results that PR #355 overwrote in `notes/weekly-pipeline.md` (*Hide and Seek* went from `cut` back to `draft`; five other rows lost their review notes). Source: `git show 151ba13:notes/weekly-pipeline.md`.
4. Add a ledger check, so a merge cannot move a status backwards unnoticed, plus a queue-age report.

Checked on `922f4cf`: `build`, `codegen:check`, `lint`, `test` (1,099 passed) and `build:check` all pass, and that commit deployed on 12-29.

## Show desk

**Lens (2026-12-30): cast & characters** (previous: promotion & audience).

1. **Shoot *Madame Odette Is at Lunch* as a 15-clip short first, not all 51.** Clips 01, 23–28, 30, 31, 37–40, 49, 50 from the Project's prompt pack: about 107s of needed screen time and 14 start stills instead of 32. It keeps the four fast customers, Carol, "Eat at one," the umbrellas and "Oh. It's warm." Mr. Tully, Saskia and Tom wait for the long cut. Clip 41 stays out because its line is about Tully's boat. Release it standalone: `docs/season-arc.md` allows one wordy episode a season and that is *The Long Way Up*. Carol stays a one-scene guest until the short exists; no bible sheet yet.
2. **Give the Pizza Guy a face and his credits.** He is the character who "belongs to every cluster", yet no cutaway lists him in `characterIds`, so his profile has no cutaway appearances, and he has no portrait. Generate the portrait prompt already in `characters/bible/the-pizza-guy.md` first, then Justine, Madelyn and Jackalyn. Seven of the 13 catalog characters have no portrait. The credits are this week's whole-stack task.
3. **Next new scene: Qing Rao and Madelyn, *Four Hypotheses*.** `relationship-map.md` calls the pair "underused and the best pairing in the ensemble"; Qing Rao has no cutaway credits. Three clips, 15 + 10 + 6s: Madelyn tells the skull's invented life story; Qing Rao, both hands on the skull, starts to correct it and does not; Madelyn notices. Proposal only. It is "once" material, so write it well or leave it. No new guest characters until this pair has a scene: the six 12-28 talk scenes already add 16 people with no sheets.

**Pipeline steering**
- **Thu 12-31 review: drain the queue, promote nothing.** Keep four `queued`: *Old Flame*, *Fitted*, *Four Seconds Early*, *Hic, Up He Goes* (each 15–32s with named clips). Move every other `queued` row with no known take to `draft` and add "parked 2026-12-31" to its notes. Skip parked rows in later reviews unless Noah names one. *Secret Santa* and *Three Hundred and Sixty-Four* missed 12-25: park them until next December. Do not change any row Noah says he has generated.
- **Mon 01-04 songs:** no new song. If the queue is at four, write one sketch for the *Madame Odette* short only if Noah asks for music; the scene is written for rain and the globe's hum.
- **Tue 01-05 packet:** nothing new. Re-issue the four kept songs as one page, in the order above.
- **Fire WoF · Lore create**, appending: "Three items only, all proposals: (1) a one-paragraph ruling request to Noah: *Cold Mouth* and *Magical Mystery* both claim the building pair's one kiss; state both options and what each costs. (2) Lace Waterfall SoundCloud bio, under 60 words. (3) one past Lace Waterfall album with a track list drawn only from songs already in songs/. Create notes/lace-waterfall-lore.md and add one ledger row per item. No new characters."
- **Do not fire Picture ideas create.** 57 of 69 cutaways are already `ready-to-generate`.

## Ideas

- Tie long-form segment prompt docs into a first-class "long-form" view rather than forcing a cutaway link. [in progress — 2026-12-02; #262, no PR. Main deploys again, so phase 1 is this week's issue B, 2026-12-30]
- Kid-block host: The Black Cat as the silent viewer across the kid shorts (from the 11-25 Show desk; proposal only).
- Pipeline stream counter on the hub: show the weekly-pipeline items table (draft / queued / hold) as a read-only strip on Overview.

## Backlog

- **Queue jam** in Today's focus: 44 queued, 1 generated, 20 of 44 cannot be landed.
- *Magical Mystery* is `generated` but has no take linked, so `/listen/magical-mystery-of-girl-kissin-girls` says "Audio coming soon". Land it with `scripts/land-song.py`. It blocks the first weekly clip.
- **Owner:** require the `build` check on `main` (still unprotected on 12-30).
- **Owner:** close #385 (Pages failure; main has deployed since). #235 (generate four November songs) is overtaken by the queue plan.
- Public home has no video on it: a comedy series a visitor cannot watch. Needs one hosted clip or the YouTube link for Episode 5.
- Episode 5 on the hub is still "candidate: The Long Way Up". If the full Episode 5 on YouTube is a different episode, `content/episodes.json` needs a ruling. Episode 2 has no title and shows as "Episode 2: Episode 2" in the pre-load page text.
- LCP on `/` was 3,000–3,015 ms in CI against a 3,000 ms budget. It now only warns (#389). The LCP element is the first Featured still in `src/public/PublicPages.tsx`.
- WebGL catalog map dropped 257 of 600 frames on one CI runner (#389); cause unknown.
- `index-*.js` is at 344 of 360 KB (96%); the songs chunk is at 90%.
- #390 left five review threads unresolved.
- Hyphon and electronic-joke sketches, the six 12-28 talk scenes and the 12-28 idea packets have no ledger rows.
- `notes/lace-waterfall-lore.md` still absent.
- Open and unscheduled: #380 (3D quality tiers), #382 (clip cutter), #261 (take ledger), #222, #233, #234.

## Done

- 2026-12-30: last week's Fix First closed: `main` is green and deploying again (#383, #389), and `report-failure` works (it opened #385). Last week's issue B landed as #390 (`scripts/land-song.py`, closes #381). The rolling pipeline PR #387 merged after one day. Also merged: Jackalyn and Strand on Characters (#364), Googly Eyes promoted (#373), about 20 joke, conundrum and Lace Waterfall songs, *Leave the Wedge* (#361), Much Ado 3.1 detail pass (#362), Episode 06 dialog suggestions (#371), idea packets (#384, #386), six talk scenes (#388), packet 2026-12-29 (*Old Flame*).
- 2026-12-23: last week's four blockers cleared: standalone-prompt allowlist, route-table, zinc-400 contrast (#342), chunk budgets (`build:check` green). Lightbox v2 + blur-up + view transitions (#339, issue #277), notes index pass (#338), Much Ado 3.1 gulling run and bible matches (#341/#344/#345), six idea-songs (#346/#347), songs create 12-21 (#348), Best Dog I Ever Had sketch (#349), packet 2026-12-22. Still not live.
- 2026-12-16: #288 brand-test fix merged (12-09). #278 axe sweep (#314), #279 public player (#317), #280 catalog health (#321), #281 runtime performance (#307) merged; #223, #224 and #266 closed. Merged does not mean live: nothing since 12-06 has deployed. Much Ado 3.1 shooting script (#305), Sidewalks segment pack (#318), five new sequences (#325), packet 2026-12-15 (nine songs).
- 2026-12-09: Rubella/Lillith adult songs exist (*Works Till Morning* reviewed and packeted 12-08; *Fitted* drafted 12-07). Log Drum cut 12-03. Public site rebranded to Weeks on Fire (#272); Blueberry Crush, Triple Rainbow, happy-hardcore songs, kiosk manifests (#267/#268) merged. Packet 2026-12-08 written (Sidewalks, Works Till Morning, Count the People).
- 2026-11-25: per-route HTML for deep links (cdd5c4a), standalone prompt allowlist (4cd1e0a, last week's Fix First), Overview + Finalized views (#191/#192), sequence graph v2 + editor (#210), capture/Record (#209), Errands (#215, undeployed). Packet 2026-11-24 shipped one song (Hic, Up He Goes). The wof-pipeline branch was recreated (#213).
- 2026-11-18: #176 WoF pipeline (rolling) merged; #178 music projects page, #179 Well Fall/Mountain Lion long-form prompts, #180 French cabaret ideas, #181 fire girls idea bank merged.


## Last run

- 2026-12-30 · mode: Fix First · focus: the song queue is jammed (44 queued, 1 generated; 20 cannot be landed by `land-song.py`). Site and checks are healthy.
- Issue B: "Long-form view, phase 1: read the six standalone prompt docs on the hub" (first slice of #262).
- Lens: cast & characters. Next: writing craft.
- Next run, check first: queued count (target four); any linked take; whether the Thu 12-31 review parked the rest; whether *Magical Mystery* plays; the 15-clip *Madame Odette* short; the cure-kiss ruling.
- Not checked this run: past chats (no tool for them here) and the live site itself (page fetch was not approved). The same commit was built and browsed locally instead.
