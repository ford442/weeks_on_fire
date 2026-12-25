# Weeks on Fire — weekly plan

## Today's focus

**2026-12-23 · Fix First mode.** Pages still has not deployed since 2026-12-06 (`83fc1d1`): 17 days, three weeks of merges invisible. Last week's four blockers are cleared (allowlist, route-table, zinc-400 contrast #342, chunk budgets), but main went red again on two new ones, both arriving with the 12-20 merges (dependabot #340 bumped typescript-eslint and jsdom; #339 Lightbox v2):

1. `lint` (CI fails here): 3 errors. `scripts/content-index/index.ts:3` import-x/order (empty line in import group); `src/sequences/graph/graph.test.ts:595` and `:704` no-unnecessary-type-assertion. All `--fix`-able.
2. `test`: `src/components/Lightbox.test.tsx:141` "zooms with a double tap, pinch and keys" expects `scale(2)`, gets `scale(1)`, plus an unhandled `NotFoundError: No active pointer with the given id (2)` (jsdom pointer-capture on the second pinch pointer).

`npm run build:check` and `codegen:check` pass locally. `report-failure` still fails ("Open or update Pages failure issue"), so again nobody was paged. Fix all three in one PR, then make `build` a required check so red PRs stop merging.

## Show desk

**Lens (2026-12-23): promotion & audience** (previous: production pipeline & tooling).

1. **Nothing to promote until Pages deploys, so promote from the one generated song.** The ledger has exactly one `generated` item: *The Magical Mystery of Girl Kissin' Girls*, with `prompts/magical-mystery-social-broll.md` already written for social cuts. Cut one 15s vertical from it, clip-first, ending on the 'It was medical' breakdown. Hold posting until Noah rules which cure kiss is canon (Cold Mouth vs. this song); the clip must not settle it by accident.
2. **Lace Waterfall needs a front door before a cadence.** `notes/lace-waterfall-lore.md` has never existed (6 weeks empty), so there is no bio, album or track list to point a SoundCloud page at. Fire Lore create this week (text below) and use its SoundCloud bio as the first post's caption.
3. **One clip a week, every week, from what exists.** Cadence target: one 10–15s clip each Saturday, picked from the Finalized view (`/show/finalized`) once it is live. Each post links the matching `/listen/<id>` page (per-route HTML exists, so links unfurl with OG tags). No clip without a live listen page behind it that plays: the song needs a linked take (`audioFile` set), not "Audio coming soon". *Magical Mystery* has `audioFile: null` today, so it waits on its take being linked too.

**Pipeline steering**
- Thu 12-24 review: promote zero songs. 26 queued, 1 generated. Only job: record which queued songs Noah actually generated (ask in the digest), and cut anything queued 4+ weeks that has no clip plan.
- Mon 12-28 songs: one sketch, non-kid, built on a video with prompts already in `prompts/`. Skip the week entirely if queued is still above 20.
- Tue 12-29 packet: two songs maximum, both from `reviewed`.
- Fire **WoF · Lore create** now, appending: "Three items only, all proposals: (1) Lace Waterfall SoundCloud bio under 60 words; (2) one past Lace Waterfall album with a track list drawn only from songs already in `songs/`; (3) a one-paragraph ruling request to Noah on which cure kiss is canon (Cold Mouth or Magical Mystery), stating both options. Create notes/lace-waterfall-lore.md."
- Do not fire Picture ideas create this week.

## Ideas

- Tie long-form segment prompt docs into a first-class "long-form" view rather than forcing a cutaway link. [in progress — 2026-12-02; filed as #262, no PR yet, resume once main deploys]
- Kid-block host: The Black Cat as the silent viewer across the kid shorts (from the 11-25 Show desk; proposal only).
- Pipeline stream counter on the hub: show the weekly-pipeline items table (draft / queued / hold) as a read-only strip on Overview.

## Backlog

- **Deploy blockers** in Today's focus (lint, Lightbox test, report-failure). After deploy: Lighthouse and `test:perf` have not run green on main since 12-06.
- Make `build` a required check (PRs #339/#340 merged on red or into red).
- Dependabot groups land with no lint/test gate; check its PRs pass before merging.
- `index-*.js` is at 344 of 360 KB (96%); next entry-chunk addition breaks it.
- Song return path: 26 queued, 1 generated. Issue "Land a generated song in one command" drafted 12-16, never filed. Re-issued as B on 12-23.
- `hose-chase` frame fixture local mismatch on older Chromium; watch in CI.
- `routeCoverage.test.ts` relative-base build issue (drafted 12-02, 12-09; never filed).
- `notes/lace-waterfall-lore.md` absent, 6th week.
- Open: #350 (song pages, clean, mergeable), #351 rolling pipeline (unstable because main is red). Features #277 (now landed as #339: close it), #282, #316 unscheduled.

## Done

- 2026-12-23: last week's four blockers cleared: standalone-prompt allowlist, route-table, zinc-400 contrast (#342), chunk budgets (`build:check` green). Lightbox v2 + blur-up + view transitions (#339, issue #277), notes index pass (#338), Much Ado 3.1 gulling run and bible matches (#341/#344/#345), six idea-songs (#346/#347), songs create 12-21 (#348), Best Dog I Ever Had sketch (#349), packet 2026-12-22. Still not live.
- 2026-12-16: #288 brand-test fix merged (12-09). #278 axe sweep (#314), #279 public player (#317), #280 catalog health (#321), #281 runtime performance (#307) merged; #223, #224 and #266 closed. Merged does not mean live: nothing since 12-06 has deployed. Much Ado 3.1 shooting script (#305), Sidewalks segment pack (#318), five new sequences (#325), packet 2026-12-15 (nine songs).
- 2026-12-09: Rubella/Lillith adult songs exist (*Works Till Morning* reviewed and packeted 12-08; *Fitted* drafted 12-07). Log Drum cut 12-03. Public site rebranded to Weeks on Fire (#272); Blueberry Crush, Triple Rainbow, happy-hardcore songs, kiosk manifests (#267/#268) merged. Packet 2026-12-08 written (Sidewalks, Works Till Morning, Count the People).
- 2026-11-25: per-route HTML for deep links (cdd5c4a), standalone prompt allowlist (4cd1e0a, last week's Fix First), Overview + Finalized views (#191/#192), sequence graph v2 + editor (#210), capture/Record (#209), Errands (#215, undeployed). Packet 2026-11-24 shipped one song (Hic, Up He Goes). The wof-pipeline branch was recreated (#213).
- 2026-11-18: #176 WoF pipeline (rolling) merged; #178 music projects page, #179 Well Fall/Mountain Lion long-form prompts, #180 French cabaret ideas, #181 fire girls idea bank merged.


## Last run

- 2026-12-23 · mode: Fix First · focus: still no Pages deploy since 12-06; new blockers are 3 lint errors and one Lightbox test (from #339/#340), plus the broken report-failure job.
- Issue B: "Land a generated song in one command: take file to songs/ to ledger row" (re-issued; never filed last week).
- Lens: promotion & audience. Next: cast & characters.
- Next run, check first: a deploy newer than 12-06; whether `build` is a required check; whether B was filed; whether lace-waterfall-lore.md exists; the cure-kiss ruling.
