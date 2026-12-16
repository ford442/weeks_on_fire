# Weeks on Fire — weekly plan

## Today's focus

**2026-12-16 · Fix First mode.** The live site has not deployed since 2026-12-06 (`83fc1d1`), so 10 days of merges are invisible, including the public player and every song added since. #288 merged on 12-09 but did not turn main green; four separate blockers remain:

1. `codegen:check`: `prompts/short-packet-farm-2-segments.md` is not in `content/standalone-prompts.json` (#325).
2. `test`: `route-table.test.ts` expects a page for `/show/health/`, which `routeCoverage.test.ts` exempts on purpose (#321).
3. Bundle check: the `sequences-*.js` chunk is 240.1 KB against a 200 KB limit. This is the step that failed on every completed main run from 12-10 to 12-15.
4. Not yet reached in CI: axe colour contrast on the Listen pages, `text-zinc-500` at `src/public/TrackPlayer.tsx:269` (137 of the first 146 routes fail; `text-zinc-400` passed 86 of 86 sampled routes).

Nobody was told because the `report-failure` job fails too: it runs `gh` with no checkout and no `GH_REPO`. Fix that in the same PR.

## Show desk

**Lens (2026-12-16): production pipeline & tooling** (previous: directing & editing craft).

1. **Generate three, not twenty-four.** The ledger has 24 songs `queued` and 0 `generated` after five packets. This week's list is *Fitted*, *Secret Santa* and *Three Hundred and Sixty-Four*, in that order. *Fitted* comes first because it is a whole short in three 10s clips used uncut; the other two expire on 12-25. Everything else in packet 2026-12-15 waits.
2. **Cut Secret Santa as a 28.5s short, not a 3:19 video.** It has three shot seeds and nine days. Use drop-map rows 4, 5 and 10: pre-chorus 0:40.7–0:48.8 (the queue from above), first half of chorus 1, 0:48.8–1:05.1 (unwrap, a mug; unwrap, a mug), then jump on the downbeat to the breakdown, 2:18.3–2:22.4 ("I have a mug."). Clips: 10s trimmed to 8.1, two 10s trimmed to 8.1 each, 6s trimmed to 4.1. End on her line; no bauble, since that is the long version's end reaction.
3. **Check the cut with stills before paying for clips.** Write an assembly manifest (`docs/cutaway-assembly.md`, "An assembly manifest") for *Fitted* with three stills at 0:00, 0:10 and 0:20 and run `scripts/assemble-cutaway.py`. If the 0:20.00 silence and the 0:22.00 drop do not read against stills, fix the plan. Note the drop falls 2s inside clip C, so clip C's motion prompt must hold still for two seconds before the sheet moves.

**Pipeline steering**
- Thu 12-17 review: promote at most one song. Two are already `reviewed` (*There's a Cloud in the Dryer*, *Pancake Hat*) and 17 drafts are waiting; cut or hold hard. Do not promote more Christmas material. Digest: report `queued` age, not only counts.
- Mon 12-21 songs: one sketch only, non-kid, non-Christmas, and it must sit on a video that already has prompts in `prompts/` or `content/cutaways/`.
- Tue 12-22 packet: three songs at most.
- Fire **WoF · Picture ideas create** today, appending: "Two jobs only. (1) Fitted: paste-ready start stills and motion for clips A, B, C exactly as mapped in `songs/_drawer/Fitted.md`; locked tripod; clip C holds still for its first 2.0s, then the sheet folds her. (2) Secret Santa short, 28.5s, from drop-map rows 4, 5 and 10 of `ideas/songs/2026-12-10-secret-santa.md`: one 10s queue clip, two 10s unwrap clips, one 6s clip for 'I have a mug'. Same mug in every box. No new ideas, no other songs."
- Fire **WoF · Lore create** on Friday 12-18 (the lore stream has never had an item), appending: "Three items only: one past Lace Waterfall Christmas album whose track list uses Secret Santa and Three Hundred and Sixty-Four, one SoundCloud bio under 60 words, one kid-friendly running-gag candidate. Propose only."

## Ideas

- Tie long-form segment prompt docs into a first-class "long-form" view rather than forcing a cutaway link. [in progress — 2026-12-02; filed as #262, no PR yet, resume once main deploys]
- Kid-block host: The Black Cat as the silent viewer across the kid shorts (from the 11-25 Show desk; proposal only).
- Pipeline stream counter on the hub: show the weekly-pipeline items table (draft / queued / hold) as a read-only strip on Overview.

## Backlog

- **Deploy blockers** listed in Today's focus. After they clear, Lighthouse and `test:perf` also have to pass; neither has run on main since 12-06.
- `hose-chase` frame fixture fails locally (max 15, limit 8, at 0s) on an older Chromium than CI uses. Watch it in CI before touching the fixture.
- Open PR #326 (Sidewalks hop counts) is red only because main is; update it after the fix lands.
- Main has no working red-build alert and PRs merge while red (#321, #324, #325). Consider making the `build` check required.
- Move sequence graphs out of the JS bundle into `public/catalog/sequences/<id>.json` (part of #260). `siteSearch` is next in line at 173 of 200 KB.
- Song return path: 24 queued, 0 generated, and no one-step way to record a take. Issue B for 2026-12-16.
- `routeCoverage.test.ts` "emits HTML for every route-table path" after a relative-base build (plain `npm run build` emits 1 route page). Drafted as issue B on 12-02 and 12-09, never filed.
- Packets 2026-11-24 to 2026-12-15: no record of which songs Noah generated.
- `notes/lace-waterfall-lore.md` still absent.
- Feature issues #277 and #282 are unscheduled. #316 (brain tensors) needs an owner call on scope.

## Done

- 2026-12-16: #288 brand-test fix merged (12-09). #278 axe sweep (#314), #279 public player (#317), #280 catalog health (#321), #281 runtime performance (#307) merged; #223, #224 and #266 closed. Merged does not mean live: nothing since 12-06 has deployed. Much Ado 3.1 shooting script (#305), Sidewalks segment pack (#318), five new sequences (#325), packet 2026-12-15 (nine songs).
- 2026-12-09: Rubella/Lillith adult songs exist (*Works Till Morning* reviewed and packeted 12-08; *Fitted* drafted 12-07). Log Drum cut 12-03. Public site rebranded to Weeks on Fire (#272); Blueberry Crush, Triple Rainbow, happy-hardcore songs, kiosk manifests (#267/#268) merged. Packet 2026-12-08 written (Sidewalks, Works Till Morning, Count the People).
- 2026-11-25: per-route HTML for deep links (cdd5c4a), standalone prompt allowlist (4cd1e0a, last week's Fix First), Overview + Finalized views (#191/#192), sequence graph v2 + editor (#210), capture/Record (#209), Errands (#215, undeployed). Packet 2026-11-24 shipped one song (Hic, Up He Goes). The wof-pipeline branch was recreated (#213).
- 2026-11-18: #176 WoF pipeline (rolling) merged; #178 music projects page, #179 Well Fall/Mountain Lion long-form prompts, #180 French cabaret ideas, #181 fire girls idea bank merged.

## Last run

- 2026-12-16 · mode: Fix First · focus: Pages has not deployed since 12-06; four blockers plus a broken alert job.
- Issue B: "Land a generated song in one command: take file to songs/ to ledger row".
- Lens: production pipeline & tooling. Next: promotion & audience.
- Next run, check first: a green main run and a deploy newer than 12-06; whether Fitted, Secret Santa and 364 were generated; whether issue B was filed; #262.
