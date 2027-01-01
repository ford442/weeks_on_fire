# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**weeks_of_fire** is a short-film series (Minimax Music cutaways + Grok Imagine / xAI visuals) plus an open production hub.

The runnable app is **weeks-on-fire-gallery**: React 19 + TypeScript + Vite + Tailwind CSS v4. Root `index.html` loads `/src/main.tsx`. It is **not** a static review page — use `npm run dev`, not `python3 -m http.server`.

Live hub: https://ford442.github.io/weeks_on_fire

### Key Principles

- Respect the artistic vision (`grok.md`)
- Keep the clone lightweight: prefer external media links; do not add large binaries without approval
- Author catalog data in `content/` and `songs/`, then codegen — never hand-edit `src/data/generated/` or `public/catalog/` (songs and cutaways: bundled summaries + per-record JSON fetched by detail views; see `content/README.md`)
- Before any writing or joke pass, read `notes/callback-bank.md` and pull at least three callbacks.
- Songs start from a video, not from a genre: read `docs/song-method.md` (owner lock) before writing any song, sketch or pitch.
- Native code is gated and optional: no `native/` today. Issue #94 allowed a C++/WASM geometry kernel only if the TS kernel took ≥ 25% of frame CPU; it measured 0.3–4.7% (`docs/perf/engine-v2-profile.md`). If `native/` is ever added, the hub still builds without it (no emsdk in `npm run build`).
- Writing and joke passes go to the **`wof-writer`** subagent (`.claude/agents/wof-writer.md`): reading order, comedy rules, locks, and where each kind of output is filed.

## Hub views

Overview (`/show`, the default: logline, synopsis, episode list, cast and crew cards, What's new), Finalized (`/show/finalized`: every Approved/Final song, image and video), Visual Archive (`/show/archive`), Video (`/show/video`), Timeline, Songs, Scenes (`/show/scenes`, `/show/scenes/:id`), Suggestions (the EyeWash schedule), Cartoons, 3D Sequences, Characters (`/show/characters/:id`), Episodes, Crew (`/show/crew`), Map (`/show/map`). Search (`/show/search?q=…`, also the header overlay on `/` or Ctrl/⌘-K) is not a tab.

**Catalog graph.** Records link by id: cutaway `characterIds` / `episodeId` / `promotedFromCartoonId` / `sequenceInsertIds`, cartoon `promotedToCutawayId`, sequence `relatedCutawayIds` / `characterIds`, scene board `characterIds`, song `episodeId` (see `content/README.md` → Linking records). Codegen fails on an unknown or one-sided link and emits `src/data/generated/catalog-graph.ts` (the "Appears in" strips) and `search-index.ts` (titles, tags, summaries, cast — no lyrics or prompts; MiniSearch, lazy-loaded). Promoting a cartoon means setting the link on both files. Add `characterIds` only for cast on screen in that record.

**Catalog map.** `/show/map` draws the catalog graph: discs coloured by kind, ringed by status, sized by links; unlinked records wait on the outer "bench". The layout is computed in codegen (`scripts/content-index/catalog-map.ts` → `src/data/generated/catalog-map.ts`, deterministic, checked by `codegen:check`); the canvas is WebGL instanced with a Canvas 2D fallback on `canvasStage`. Filters, the `added`-date scrubber, search and the selection live in the query string; `?view=list` is the required text alternative. See `docs/catalog-map.md`.

**EyeWash schedule.** Suggestions (`/show/suggestions`) is the Channel 12½ program guide: ordered time slots grouped into the station's blocks (idents, cutaways, gags, ad breaks with fake sponsors), a "now playing" card, and an Unscheduled bin for cutaways with no slot yet. `content/schedule.json` holds only ids and times (it arranges cutaways, never holds one); codegen fails on an unknown cutaway or sponsor id, slots out of broadcast order, or a repeat not marked `rerun`, and emits `src/data/generated/schedule.ts` (see `content/README.md` → Adding to the schedule). "Now playing" is a pure function of the viewer's clock, or of `?at=HH:MM` (no backend). `?view=list` is the flat catalog; the kind / status / search filters (`?kind=`, `?status=`, `?q=`) work in both. `/show/suggestions/:id` opens that cutaway's prompt board (a bottom sheet on phones). The CRT look is an off-by-default toggle, never applied under `prefers-reduced-motion`. **Diegesis lock (`docs/season-arc.md`):** the series never airs an episode of itself on the station until a finale, so do not slot an episode.

**One home per idea.** Cutaway, gag and scene _ideas_ live only in `content/cutaways/` and show on Suggestions; the Visual Archive is stills only (lanes: scene, test, character) and links into Suggestions rather than keeping its own suggestion cards. Do not add an archive record for a cutaway shot — put the still on the cutaway segment (`segmentStills`).

**Stills and the lightbox.** `<Still>` (`src/components/Still.tsx`) renders codegen's AVIF / WebP `srcset`, intrinsic size and a blur-up ThumbHash (`picture.placeholder`, computed in `scripts/content-index/still-placeholders.ts` for every tracked raster outside `public/`; never hand-edited), lazy by default. The archive / Finalized lightbox (`Lightbox.tsx`) steps with ←/→ or swipe, zooms by pinch, double tap, Ctrl-wheel or +/−/0, traps focus, preloads neighbours, and is deep-linkable as `?still=<id>` (`useStillParam`). Grid → lightbox and list → detail (Cartoons, Characters) run in a view transition (`src/lib/viewTransition.ts`), skipped without the API or under `prefers-reduced-motion`.

Scenes (`/show/scenes`, `/show/scenes/:id`) are worked-up scenes with their own page (`content/scenes/<id>.json`: pitch, prompt locks, sequence, keyframe board, finished videos). Every scene renders through one template (`src/components/SceneDetail.tsx`); a new scene is a JSON file, not a component. Daisy Bell is the first. (Old `/show/daisy-bell` links redirect.)

Video (`/show/video`) collects every video-shaped record that has a take — scene videos, committed Timeline clips, archive clips (`mediaType: video`) and cutaways past `ready-to-generate` — with the shared status badge. It is derived (`src/lib/videos.ts`); there is no video catalog to edit. Finalized's Video section is the same list narrowed to Approved/Final.

Cartoons (`/show/cartoons`, `/show/cartoons/:id`) is the agent parking lot for short cartoon seeds
(`content/cartoons/<id>.json` — premise, still, optional prompt). No song id. Promote winners to
Suggestions.

3D Sequences (`/show/sequences`, `/show/sequences/:id`) plays procedural WebGL video sequences
(`content/sequences/<id>.json`, 10s–10min). Unreal, photoreal, cartoon, or mixed. Every film is a
JSON scene graph, `<id>.graph.json` (graph v2: expressions, vars, hierarchy, instances, treadmill
repeats, squash / wobble, fields, emitters, hoses, vignette and ghosts; guide in
`content/README.md` → Authoring a 3D sequence). Author films as graphs, not TypeScript; the
custom-factory map in `src/sequences/scenes/index.ts` is an empty escape hatch. The graph editor
(`/show/sequences/:id/edit`, desktop) previews drafts live, lints with codegen's checks, retimes
keyframes and forks films; drafts stay in localStorage and leave by Copy / Download. The player
draws in an `OffscreenCanvas` render worker (`src/sequences/worker/`) and falls back in-thread;
`?renderer=main` forces in-thread, `?stats` overlays frame stats. See `docs/sequence-engine.md`.

**Capture (Record take).** The sequence player and the cutaway preview on a Suggestions board each
have **Record**: one full pass to a WebM take (MediaRecorder, no library; capture code is a lazy
chunk). The cutaway preview runs on a `PlaybackGraph` (`src/lib/playbackGraph.ts`: one clock for
song, stills and canvas, registered with the media coordinator). Takes are `blob:` URLs held by the
tab only: the Timeline editor can attach one to a scene for the session, but saved edits, Export
JSON and the clip_stacker export never carry a `blob:` URL — host the file and paste the link. Never
commit takes. See `docs/capture.md`; `scripts/assemble-cutaway.py` stays the quality path.

**Character personalities.** `content/personalities/<character-id>.json` holds each character's neuro-persona/1 descriptor (prompt fragments, lobe biases, neuromodulator levels, dynamics, seed), shared with ford442/brain_viz and ford442/the_jokesters. The Zod schema in `src/neuroPersona/schema.ts` is the single source; codegen emits `public/schemas/neuro-persona-1.schema.json` and `public/personalities/`. The brain_viz profile and the 32³ field are derived (`src/neuroPersona/field.ts`), never authored. The character profile shows it as "Neural descriptor". See `docs/personality-tensors.md`.

Overview copy (logline, synopsis, tone, format) lives in `src/data/about.ts`; episodes, cast and crew come from the catalog. "What's new" is codegen'd into `src/data/generated/whats-new.ts` from each record's `added: YYYY-MM-DD` (songs require it; cutaways, cartoons, sequences and gallery items take it optionally — set it when you add one).

Every item uses one production status set (`suggested → ready-to-generate → generated → in-edit →
approved → final`), shared badge `src/components/StatusBadge.tsx`; see `content/README.md`.

Episodes (`/show/episodes`, `/show/episodes/:id`) is a read-only episode bible: logline, status, runtime, and
in-app markdown (synopsis / scenes / screenplay / notes) sourced from `content/episodes.json` +
`episodes/`, `notes/`, `docs/`. Timeline remains the only place to edit `scenes.json`.

**Public site and crawlable pages.** The public site owns `/` (`/listen`, `/listen/:id`, `/albums`, `/albums/:id`, `/lace-waterfall`, `/recipes`, `/errands`); the hub lives under `/show`. Every hub page uses the `/show/…` URL; the bare creator paths from before the move (`/songs`, `/episodes`, …) are dropped. Pages has no rewrites, so they answer 404 and the `404.html` shell redirects visitors client-side; only `/crew/` keeps a real redirect page. `scripts/content-index/route-table.ts` lists every crawlable URL (hub and public, with title, description, canonical and OG tags) and feeds `scripts/emit-route-html.ts` (one `dist/<route>/index.html` each), `sitemap.xml` and `llms.txt`. The sitemap holds only this site's URLs; `github.com` links stay in `llms.txt`. A new route in `src/routes/appRoutes.tsx` needs a table entry, or an explicit exemption in `src/routes/routeCoverage.test.ts`, which fails otherwise. Public album ids live in `src/public/albums.ts` (no imports, so the build can read it).

**Watch with visuals.** Songs with audio link to the Project M kiosk in a new tab (`src/lib/visualizer.ts`, `VisualizerLink`); it plays them from the codegen'd `public/audio/index.json` by song id, so keep that file's place and format. See `docs/VISUALIZER.md`.

**Public music player.** One player for the public site: `PlayerProvider` in `PublicLayout` owns a `PlayerEngine` (`src/public/player/playerEngine.ts`: two `<audio>` elements, the next track preloaded and swapped in on `ended`) driven by the pure queue in `src/lib/playerQueue.ts` (play order, shuffle, repeat; kept in `sessionStorage`). Pages never own audio: `TrackPlayer` starts a queue (`playQueue`) and follows the player. It registers with the media coordinator as `public-player`, stays active while paused (lock-screen resume) and exposes next/previous/seek to the Media Session; any other player that activates pauses it. The bar (`MiniPlayer`: waveform, timed lyrics, queue) is a lazy chunk, and `build:check` fails if the player reaches the main entry. `/listen/:id?t=1:23` cues that time. Leaving for the hub pauses it; coming back restores the queue cued. Waveform peaks, timed lyrics and artwork are codegen'd (`content/README.md` → Public player).

## Canvas and animation

Every canvas runs on one stage, `src/lib/canvasStage.ts` (`useCanvasStage` for components): a DPR-capped buffer from a `ResizeObserver` (so a container-only reflow redraws a paused canvas), a display-density watcher, a pause for a hidden tab and for a canvas scrolled out of view (never during a take), the reduced-motion preference, and a loop. The public games (`LaserSnakes`, `EggTable`, `ErrandsGame`) step in a **fixed 60 Hz accumulator** (`src/lib/fixedStep.ts`): speeds, delays, lifetimes and random chances are per step, so tuned constants stay as they are and a 144 Hz display plays at the same speed. Never advance game state once per `requestAnimationFrame`. Seed `Math.random` (or pass an `Rng` to `spawnSnake` / `stepSnake`) to replay a game; `src/test/frameDriver.ts` drives frames at any display rate. `SequencePlayer` is split into `components/sequence/` (renderer lifecycle, recording, stats overlay) and keeps its buffer size at the layout size rounded like `clientWidth` (`devicePixelBox: false`), because the e2e frame fixtures were captured at that size.

**Timeline local copies.** `useEpisodeProduction` keeps this browser's edits in `localStorage` beside a hash of the committed `scenes.json` they started from. When the file has changed since (or the copy predates the hash), edit mode says so and blocks export until the viewer chooses keep / take committed / compare. Storage refusals show "Not saved"; a failed episode import shows an error with Retry. Productions are compared by value (`src/lib/productionCompare.ts`), never by `JSON.stringify`, since Zod re-orders keys. The episode list comes from the `scenes.json` files themselves and the selected episode is `?episode=NN`.

## Repository Structure

**`src/`** — React app. Thin `src/data/*.ts` shims re-export generated modules.  
**`content/`** — Cutaways, gallery, characters, crew, episodes, cartoons, sequences, scene boards (`scenes/`) JSON.  
**`songs/`** — YAML-frontmatter markdown + optional mp3 (served at `audio/<slug>.mp3`, never imported). Frontmatter requires `added: YYYY-MM-DD`. `songs/_drawer/` holds unpromoted sketches (not codegen'd).  
**`characters/bible/`** — Canon cast sheets (voice, backstory, tone rules); `content/characters.json` links via `bibleSheet`.  
**`episodes/`** — Synopsis, scenes, SRT, `scenes.json` (Timeline).  
**`prompts/`** — Segment / Grok Imagine prompt docs (`segmentsSource`).  
**`notes/`** — Scratchpad and suggestion templates. `notes/scenes/versions/` is prose dialog audition (not codegen).  
**`scripts/content-index/`** — Zod-validated TypeScript codegen (`tsx`).  
**`scripts/*.py`** — stdlib helpers (see `scripts/README.md`).  
**`public/`** — Generated `llms.txt` / `sitemap.xml`, robots, OG, `cast/` portraits.

## Commands

```bash
npm run dev
npm run codegen          # content/ + songs/ → src/data/generated/
npm run codegen:check    # fail if generated files drifted
npm run agent-docs       # public/llms*.txt + sitemap.xml
npm run codegen:check    # read-only drift check (also: agent-docs:check)
npm run lint             # type-aware ESLint: src/, scripts/, e2e/
npm run format
npm run test             # Vitest (node for libs, jsdom for src/components/**, src/hooks/**, src/public/**)
npm run test:coverage    # v8 coverage, no threshold yet
npm run test:py          # Python helpers (scripts/tests, stdlib unittest, no key needed)
npm run test:e2e         # real-GL frame harness (Playwright + Chromium, software GL)
npm run test:e2e:update  # rewrite e2e/fixtures/*.frames.json after an intentional visual change
npm run build            # codegen + agent-docs + tsc -b + vite + encoding check
npm run build:check      # build + raw chunk budgets
npm run budgets          # Lighthouse CI (lighthouserc.json); CI's `perf` job reports, never gates the deploy
npm run test:perf        # wall-clock interaction and frame budgets (e2e/*.perf.ts); CI's `perf` job reports, never gates the deploy
```

**What gates the deploy.** `deploy` needs only the `build` job: catalog health, lint, format,
codegen and agent-docs checks, unit and Python tests, the build (with `tsc -b`), bundle budgets and
the real-GL frame harness. `perf` (Lighthouse budgets and `test:perf`) only reports: a miss is a
warning annotation and a job summary. `assemble-smoke` can fail but does not gate either.

Use Node 22 (`.nvmrc`).

`test:e2e` drives the production build, which must use the Pages base:
`VITE_BASE=/weeks_on_fire/ npm run build && npm run test:e2e` (first time:
`npx playwright install chromium`). It opens four films (lattice-hymn, hose-chase, kick-lattice,
mobius-chrome) with `?capture=1` and compares downsampled frames at 0s and 50% to `e2e/fixtures/`,
on the render worker and in-thread (WebGL2, WebGL1, and WebGL1 without instancing or VAOs), plus a
run that blocks the worker script and expects the in-thread fallback. `?capture=1` is the only thing
that sets `preserveDrawingBuffer`; the player publishes what it got as `data-gl`, `data-renderer` and
`data-preserve-drawing-buffer`. Vitest (jsdom) cannot run a shader, so this is the only check that
does. CI runs it on every pull request.

`tsc -b` uses TypeScript 7's native compiler (`@typescript/native`) and includes `tsconfig.scripts.json`
so codegen is typechecked. The `typescript` package is TypeScript 6, retained for tooling that needs
the JavaScript compiler API. The four projects extend `tsconfig.base.json`; the app additionally
enables `noImplicitReturns` and `noFallthroughCasesInSwitch`.

## Adding catalog content

See `content/README.md`. Typical path:

1. Edit `content/` or add `songs/Your_Track.md`
2. `npm run codegen`
3. Commit sources and generated TS

Timeline scenes (`episodes/episode-NN/scenes.json`) may carry optional catalog refs (`songId`, `cutawayId`, `sequenceId`, `cartoonId`, `characterIds`; schema in `src/schemas/production.ts`). Ids only, omitted when unset, and `npm run codegen` fails on an unknown id. See `content/README.md`.

Crew bios: `content/crew.json` (longer crew sheets in `docs/crew/`).

Filter values (episode ids, genres, gallery themes, tools) live in `content/taxonomy.json`; songs and gallery items must use them verbatim (codegen enforces it). Free-text nuance goes in `slot` / `subgenre`. Use `pluralize()` from `src/lib/plural.ts` for any "N things" label.  
**Do not** invent `srt-tools.py` or `update-index.py` — they do not exist.

## Python helpers (real)

```bash
python3 scripts/generate-prompts.py "scene description"
python3 scripts/xai-generate.py "prompt" -o images/out.jpg   # needs XAI_API_KEY
python3 scripts/xai-batch.py prompts/<name>-segments.md --dry-run   # every segment of a cutaway; see AGENTS.md
python3 scripts/xai-batch.py <cutaway-id> --only A --video --dry-run   # a clip instead of a still; paid, dry-run first
python3 scripts/create_episode.py 05 "Title"
python3 scripts/land-song.py <song-id> <take.mp3> --dry-run   # generated take → songs/, frontmatter, ledger row, codegen
python3 scripts/assemble-daisy-slideshow.py
python3 scripts/assemble-cutaway.py --manifest content/cutaways/<id>.json --dry-run   # stills + song → videos/<id>-preview.mp4; needs ffmpeg; docs/cutaway-assembly.md
python3 scripts/emit-kiosk-manifests.py   # content/kiosk/ → public/wof/*.json (never hand-edit); then validate-wof-manifests.py. Clips 6-30s only; docs/WOF_KIOSK.md
```

## Media

Prefer Drive / Imgur for large video. Small stills and selected audio may live in-repo. No secrets in git.

## GitHub Pages

Push to `main` runs `.github/workflows/deploy-pages.yml` (`npm ci && npm run build`, deploy `dist/`). Settings → Pages → Source = GitHub Actions.

---

Made with Grok Imagine magic ✨
