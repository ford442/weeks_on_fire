# Weeks on Fire — weekly plan

## Today's focus

**2026-12-02 · User Idea mode.** Owner idea: "Tie long-form segment prompt docs into a first-class "long-form" view rather than forcing a cutaway link." `content/standalone-prompts.json` is now a growing allowlist of long-form docs with nowhere to show on the hub, and this week added another long piece (`ideas/double-double-macbeth.md`, 1:30, nine 10s segments, `links: [standalone]`). Build is green, deploy green, last week's Fix First (#245 pin, #246 route check) landed, so there's nothing to fix first.

## Show desk

**Lens (2026-12-02): writing craft** (previous: cast & characters).

1. **Double, Double (`ideas/double-double-macbeth.md`)**: the joke only works if the cauldron escalates and the faces don't, so the writing has to put the escalation in the picture beats and not in the lines. Write each of the nine segments with one escalation step only (steam, then glow, then overflow, then eruption), and keep segment 9 for the anticlimax: a single measured pinch after the pot has blown. Both drops land on "Double, double", so the 0:20 drop needs a smaller payoff than the 1:00 drop, or the second one has nothing left to top.
2. **Title-not-sung keeps coming back.** It hit 2 of 3 drafts on 11-19, and the 11-26 review had to clear it again with a writer pass. Add one line to the Monday create brief: the title is sung in the first chorus, or the draft goes in as `hold`. Check *Sidewalks* and *Wrong Partner* (`ideas/songs/2026-12-02-*.md`) against it Thursday before they go anywhere near a packet.
3. **The kid block needs a comic shape, not just more shorts.** Packet 2026-12-01 holds four songs, three of them kid-silly (*Last Down the Slide*, *Egg Xylophone*, *Eight Arms, Two Mittens*). Every one ends on a single pop or reveal. Next pass, write one short where the payoff is *withheld* (the expected pop never comes, and the cut lands on the silence). *Count the People* (`songs/_drawer/Count_the_People.md`) is the natural candidate, because the sheep counting people can simply stop at a number short.

**Pipeline steering**
- Mon songs: one non-kid song for Rubella/Lillith, video first (carried over: still not written). No kid-silly this week; there are 5+ in the drawer and ideas/songs.
- Thu review: decide *Works Till Morning* and *Count the People* (drafts since 11-30), title-check *Sidewalks* / *Wrong Partner*, and release *Log Drum* from hold or cut it.
- Fire **WoF · Picture ideas create**, appending: "Clip plan for ideas/double-double-macbeth.md: nine 10s Grok Imagine segments, one escalation step per segment, faces locked flat, Madelin's grin unchanged, segment 9 is the anticlimax pinch. Use the Rubella and Lillith imagine refs merged in #254/#256."

## Ideas

- Tie long-form segment prompt docs into a first-class "long-form" view rather than forcing a cutaway link. [in progress — 2026-12-02]
- Kid-block host: The Black Cat as the silent viewer across the kid shorts (from the 11-25 Show desk; proposal only).
- Pipeline stream counter on the hub: show the weekly-pipeline items table (draft / queued / hold) as a read-only strip on Overview.
## Backlog

- `routeCoverage.test.ts` "emits HTML for every route-table path" fails locally after a plain `npm run build` (relative base emits only 1 route page), while CI passes only because tests run before the build. This is issue B for this week.
- Egg Xylophone / Eight Arms, Two Mittens / Last Down the Slide / All the Way Down were packeted 2026-12-01; they're waiting on MiniMax generation by Noah.
- Log Drum held since 11-26.
- No Rubella/Lillith adult song written yet (asked for 11-25).
- `notes/lace-waterfall-lore.md` still absent; the lore stream has been empty for 3+ weeks.



- 2026-11-25: per-route HTML for deep links (cdd5c4a), standalone prompt allowlist (4cd1e0a, last week's Fix First), Overview + Finalized views (#191/#192), sequence graph v2 + editor (#210), capture/Record (#209), Errands (#215, undeployed). Packet 2026-11-24 shipped one song (Hic, Up He Goes). The wof-pipeline branch was recreated (#213).
- 2026-11-18: #176 WoF pipeline (rolling) merged; #178 music projects page, #179 Well Fall/Mountain Lion long-form prompts, #180 French cabaret ideas, #181 fire girls idea bank merged.

## Last run

- 2026-12-02 · mode: User Idea · focus: first-class long-form view for standalone prompt docs.
- Issue B: "routeCoverage emitted-HTML test fails after a relative-base build".
- Lens: writing craft. Next: directing & editing craft.
- Next run, check first: whether the long-form PR opened/merged, whether packet 2026-12-01 songs were generated and promoted to songs/, and whether a Rubella/Lillith adult song finally exists.
