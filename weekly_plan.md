# Weeks on Fire — weekly plan

## Today's focus

**2026-12-09 · Fix First mode.** Main's CI ("CI and Pages") has failed on all 5 pushes since 2026-12-07, so nothing merged since #272 has deployed. Cause: #272 renamed the public header to "Weeks on Fire" and two assertions in `src/components/App.routes.test.tsx` still expect the old brand. Fix is up as **#288** (test-only, 64/64 pass): merge it, confirm a green deploy, then check the live public site shows the new title. After that, resume last week's carried idea (long-form view), which never got a PR.

## Show desk

**Lens (2026-12-09): directing & editing craft** (previous: writing craft).

1. **Cut on the silence, not after it.** *Count the People* (`songs/_drawer/Count_the_People.md`) now ends on "Three" + 4s crickets; *Works Till Morning* has a 2s silence 0:14–0:16; *Fitted* 0:20–0:22. In the edit, the cut into the silence must be on the last sung syllable's attack frame, and the drop-clip must begin on the downbeat, never one Grok clip-boundary later. Where a 10s clip boundary doesn't land on the drop, trim the head of the *next* clip, not the tail of the silence. Write the frame target (mm:ss.ff) into each use map before packeting.
2. **Faces still, world loud: shoot it as locked-off.** In every Grok Imagine prompt for the packet 2026-12-08 songs (Sidewalks, Works Till Morning, Count the People), say "static camera, locked tripod" for any shot whose joke is a deadpan face; save camera movement for the world-transforms clip after the drop. Moving camera on the deadpan clip steals the contrast.
3. **One end reaction, held long enough to read.** Each sketch already specifies exactly one end reaction (Rubella's sip, the nightcap, the blink at 0:29). Hold it ≥1.5s before the cut, and don't cut to black on the reaction itself; cut a beat after. If MiniMax leaves a closing chord, trim it (already noted for Count the People) so the reaction lands on silence.

**Pipeline steering**
- Mon songs: no new kid-silly (drawer has 6+). Release *Wrong Partner* from hold only if Sidewalks was generated; otherwise one non-kid piece. Apply both create-brief rules: title sung, STYLE one comma line.
- Thu review: decide *Fitted*, *Pancake Hat*, *Blueberry Crush* (drafts since 12-07); record which packet 2026-12-01 songs Noah actually generated and promote those into `songs/` (none promoted yet).
- Fire **WoF · Picture ideas create**, appending: "Clip plans for packet 2026-12-08 (Sidewalks, Works Till Morning, Count the People). Every deadpan-face clip: static locked-off camera. Camera moves only after the drop. Mark each drop and each written silence as a frame target (mm:ss.ff) in the use map. Count the People ends on a held 4s still, no motion." The Double, Double clip plan is still unwritten; include it if room.

## Ideas

- Tie long-form segment prompt docs into a first-class "long-form" view rather than forcing a cutaway link. [in progress — 2026-12-02; no PR yet, resume after #288]
- Kid-block host: The Black Cat as the silent viewer across the kid shorts (from the 11-25 Show desk; proposal only).
- Pipeline stream counter on the hub: show the weekly-pipeline items table (draft / queued / hold) as a read-only strip on Overview.
## Backlog

- Merge #288 (main CI red since 12-07 on the brand rename) and confirm the Pages deploy.
- Last week's issue B (routeCoverage after a relative-base build) was never filed; refile it (see 2026-12-09 dispatch).
- Packet 2026-12-01 songs: no evidence yet that any were generated; none promoted to `songs/`.
- Open feature issues #277–#282 (filed 12-09) are unscheduled; triage one at a time after Fix First.

- `routeCoverage.test.ts` "emits HTML for every route-table path" fails locally after a plain `npm run build` (relative base emits only 1 route page), while CI passes only because tests run before the build. This is issue B for this week.
- Egg Xylophone / Eight Arms, Two Mittens / Last Down the Slide / All the Way Down were packeted 2026-12-01; they're waiting on MiniMax generation by Noah.
- `notes/lace-waterfall-lore.md` still absent; the lore stream has been empty for 3+ weeks.
## Done

- 2026-12-09: Rubella/Lillith adult songs exist (*Works Till Morning* reviewed and packeted 12-08; *Fitted* drafted 12-07). Log Drum cut 12-03. Public site rebranded to Weeks on Fire (#272); Blueberry Crush, Triple Rainbow, happy-hardcore songs, kiosk manifests (#267/#268) merged. Packet 2026-12-08 written (Sidewalks, Works Till Morning, Count the People).
- 2026-11-25: per-route HTML for deep links (cdd5c4a), standalone prompt allowlist (4cd1e0a, last week's Fix First), Overview + Finalized views (#191/#192), sequence graph v2 + editor (#210), capture/Record (#209), Errands (#215, undeployed). Packet 2026-11-24 shipped one song (Hic, Up He Goes). The wof-pipeline branch was recreated (#213).
- 2026-11-18: #176 WoF pipeline (rolling) merged; #178 music projects page, #179 Well Fall/Mountain Lion long-form prompts, #180 French cabaret ideas, #181 fire girls idea bank merged.

## Last run

- 2026-12-09 · mode: Fix First · focus: main CI/Pages red since 12-07 (brand-rename test drift); fix PR #288.
- Issue B: "routeCoverage emitted-HTML test fails after a relative-base build" (refile; never opened).
- Lens: directing & editing craft. Next: production pipeline & tooling.
- Next run, check first: #288 merged and deploy green; the long-form view PR; which packet 12-01/12-08 songs were generated and promoted.
