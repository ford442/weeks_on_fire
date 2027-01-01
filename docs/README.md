# Docs

Production notes, logs, references, and external asset links.

## Key files
- `production-log.md` – daily/weekly notes and decisions
- `story-tracker.md` – bird's-eye roster, setpieces, Ep1–04 spine
- `season-arc.md` – one-pager tone map (Ep1 fire → Ep5 ridge candidate) + EyeWash diegesis
- `external-assets.md` – all hosting links (Google Drive, Imgur, etc.)
- `music-licensing.md` – Minimax Music rights info
- `cutaway-assembly.md` – stills + song → timed MP4 preview with `scripts/assemble-cutaway.py` (manifest format, ffmpeg)
- `catalog-map.md` – the catalog map at `/show/map`: what colour, ring, size and the bench mean, URL params, the deterministic codegen layout, renderers and checks
- `capture.md` – in-hub **Record**: a sequence or cutaway preview → WebM take, session only; attaching takes in the Timeline
- `WOF_KIOSK.md` – the `public/wof/` manifests the Pixelocity kiosk loads (images, 6–30s clips, songs, shader preset packs): schema, loader quirks, validator, build-time URL overrides
- `VISUALIZER.md` – **Watch with visuals**: the links from the Songs page to the Project M kiosk, the `audio/index.json` it reads, and why it is not an iframe
- `song-method.md` – owner lock: the video concept comes first, then the song is built around it
- `generation-log.jsonl` – spend history appended by `scripts/xai-generate.py` / `xai-batch.py` when run with `--json-log` (model, aspect, resolution, quality, prompt hash, usage, cost; clips are marked `"kind": "video"`; never the prompt or key). Created on first use.

Keep this folder as the single source of truth for everything that isn't code or creative assets.