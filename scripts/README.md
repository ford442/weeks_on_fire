# Scripts

TypeScript codegen for the React hub, plus stdlib Python helpers for prompts and episode scaffolding.

## TypeScript (typechecked by `tsc -b`)

| Script                             | npm                                       | Purpose                                                          |
| ---------------------------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| `content-index/index.ts`           | `npm run codegen` / `codegen:check`       | Zod-validate `content/` + `songs/`, emit `src/data/generated/`   |
| `content-index/emit-agent-docs.ts` | `npm run agent-docs` / `agent-docs:check` | Emit `public/llms.txt`, `llms-full.txt`, `sitemap.xml`           |
| `content-index/migrate-from-ts.ts` | `npm run migrate:content`                 | One-time legacy export (do not use for new work)                 |
| `check-index-encoding.ts`          | part of `npm run build`                   | Dist `index.html` must be UTF-8 without BOM/`<base>` (read-only) |
| `emit-link-index.ts`               | part of `npm run build`                   | Write `dist/1ink.1ink` (UTF-16 LE copy of `index.html`)          |
| `check-bundle-size.ts`             | `npm run build:check` / CI                | Main JS chunk size gate                                          |
| `trace-sequences.ts`               | `npm run perf:trace -- --target …`        | Sequence engine profile: GL calls per frame, kernel CPU share    |
| `emit-kernel-fixtures.ts`          | `npx tsx scripts/emit-kernel-fixtures.ts` | Rewrite `src/lib/webgl/kernel.fixtures.json` from the TS kernel  |

ESLint and Prettier cover `scripts/`, `src/`, `e2e/` and the root Playwright, Vite, Vitest and
ESLint configs (generated files under `src/data/generated/` stay ignored).

## Python (stdlib only)

| Script                        | Purpose                                                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `generate-prompts.py`         | Three quick variations; `--max-density` / `--variants` / `--count` for heroes                                              |
| `check-hero-prompts.py`       | Hero library rules: locks verbatim, counts, avoid list (`--write`, `--print`)                                              |
| `hero_prompts.py`             | Shared parser + rules for the two above; not a CLI                                                                         |
| `xai-generate.py`             | One xAI Grok Imagine image (`XAI_API_KEY`); resolution / quality / format                                                  |
| `xai-batch.py`                | Every segment of one cutaway → stills in `images/<name>/`, or `--video` clips                                              |
| `xai_api.py`                  | Shared client for the two above (retries, cost, video poll); not a CLI                                                     |
| `emit-kiosk-manifests.py`     | `content/kiosk/` → `public/wof/{images,videos,songs,presets}.json` for the Pixelocity kiosk (`--check`); docs/WOF_KIOSK.md |
| `validate-wof-manifests.py`   | Check `public/wof/` against the loader contract: clips 6-30s, no masters, tags, preset packs (`--shader-lists`)            |
| `wof_manifest.py`             | The contract both kiosk scripts share; not a CLI                                                                           |
| `xai-api-spec.json`           | The request values xAI accepts; read by `xai_api.py` and the codegen schema                                                |
| `assemble-daisy-slideshow.py` | ffmpeg slideshow over `songs/Daisy+Bell.mp3`                                                                               |
| `assemble-cutaway.py`         | Any cutaway's stills + song → timed MP4 preview in `videos/` (needs ffmpeg)                                                |
| `land-song.py`                | Generated song take → `songs/`, frontmatter, ledger row, codegen (`--dry-run`)                                             |
| `create_episode.py`           | Scaffold `episodes/episode-NN/` from `templates/`                                                                          |
| `eyewash_idents_generator.py` | Markdown table for EyeWash idents                                                                                          |
| `cat_pov_generator.py`        | Markdown outline for a cat-POV cutaway                                                                                     |

```bash
python3 scripts/generate-prompts.py "night desert, laser serpent"
python3 scripts/generate-prompts.py --max-density "night laundromat" --lock house-negative/still
python3 scripts/check-hero-prompts.py                 # prompts/hero/ against prompts/locks/
python3 scripts/create_episode.py 05 "Title"
python3 scripts/land-song.py ten-pins ~/Downloads/take.mp3 --dry-run
python3 scripts/xai-batch.py prompts/glam-sham-poo-segments.md --dry-run
python3 scripts/assemble-cutaway.py --manifest content/cutaways/mv-ultra-screech.json --dry-run
python3 -m unittest discover -s scripts/tests        # or: npm run test:py
```

`land-song.py` takes a song (id, file name, exact title or `songs/*.md` path) and an mp3. It copies
the take to the file the song's `audioFile` names, or `songs/<Name>.mp3`; sets `audioFile`; moves
`status` up to `generated`, never past it; turns the song's `queued` ledger row in
`notes/weekly-pipeline.md` to `generated`; and runs codegen. A different take needs `--replace`, one
over 8 MiB needs `--allow-large`. It runs no git command. There is no `--external`: `audioFile` is an
mp3 name in `songs/`, and the player cannot play a URL. Flags and exit codes: the script header.

`assemble-cutaway.py` takes a cutaway record (segments, times, song and stills come from the
catalog) or an assembly manifest (explicit images, times and optional Ken Burns pans), and makes one
ffmpeg pass into `videos/<id>-preview.mp4`. Format and behaviour: [docs/cutaway-assembly.md](../docs/cutaway-assembly.md).

`xai-batch.py` takes a `prompts/*-segments.md` file or a cutaway id, reads the segments (and their
ids, and their per-segment xAI settings) from the generated catalog, and writes one still per segment
plus a manifest; `--video` makes a clip per segment instead (submitted together, then polled). It
skips what exists, what has no Grok prompt and what still has a `[PLACEHOLDER]`. Full behaviour and
flags: the script header, and [AGENTS.md](../AGENTS.md#batch-generating-cutaway-stills-and-clips-xai-batchpy).
The settings it uses come from flags, then the cutaway's `generationDefaults` (see
[content/README.md](../content/README.md)), then `xai-api-spec.json`. The same TypeScript schema
validates `generationDefaults` at codegen, so a typo fails before a paid call; there is deliberately
no second (TypeScript) runner.

There is no `srt-tools.py` or `update-index.py`.

`deploy_storage.py` is a manual VPS deploy (`DEPLOY_TOKEN`, needs `pip install requests`); CI does not use it. Keep new Python tools dependency-free. Keep new hub logic in TypeScript.

## Weekly external media audit

`python3 scripts/check_external_media.py --list` counts media URLs offline.
Without `--list`, it writes a redacted `external-media-report.json` (do not commit).
Tests: `python3 -m unittest discover -s scripts/tests -p test_external_media.py`.

The Monday 07:23 UTC workflow also supports manual dispatch. It checks authored
`content/**/*.json`, Timeline `episodes/**/scenes.json`, and scalar song-frontmatter
`audioFile`/`still` fields. Scene videos, cutaway preview/stills (including
`segmentStills`), gallery media, cartoon clips and kiosk media are covered; prose,
arbitrary links, generated duplicates, local paths and session blobs are excluded.
Identical URLs share one check, retaining all source JSON pointers.

Requests are sequential HEAD only, spaced one second apart, with 10-second socket
timeouts, two retries for network errors/408/429/transient 5xx, exponential backoff
and capped (60-second) Retry-After. There is no GET fallback or body download.
Redirects are limited to five, validating each destination. Public HTTP(S) hosts
on standard ports only: userinfo, control characters, private/reserved IPs, mixed
DNS answers and HTTPS downgrades are rejected. Connections pin a validated public
IP while TLS verifies the original hostname; proxies and ambient auth are unused.

Network failures are findings, not green results; 401/403/405/501 are explicitly
unverified because bot/HEAD restrictions may not mean dead media. Execution errors
fail the workflow without publishing an incomplete report. A 1,000-URL ceiling
and 30-minute job deadline bound work. Findings themselves do not fail the job.

The separate reporting job alone gets `issues: write`, and never fetches media.
It updates one bot-owned **External media URL health** issue with a stable marker,
reopens for findings and closes on recovery. It neither creates clean-run issues
nor updates unchanged reports; concurrency serializes runs. Ambiguous duplicate
issues fail closed. Repository settings must allow Actions to create issues.
Reports contain URL hashes, source pointers and fixed statuses, never full URLs,
signed queries, redirects or exception text. Report artifacts expire in 14 days.
Pathnames are omitted too: some hosts embed access tokens in paths, so
removing only queries/userinfo cannot reliably make a dead-link listing safe.
Use each finding's source pointer to locate the exact URL in the authored catalog.
