# Weeks on Fire kiosk manifests

The Pixelocity kiosk (`weeks-on-fire.1ink.us`, built from `ford442/image_video_effects`) runs this
show's stills, clips and songs through curated shader packs. It reads four JSON files from
`public/wof/`. They are shaped for Pixelocity's existing loader (`src/services/contentLoader.ts`),
so the kiosk build needs **no loader fork**, only different URLs.

| File               | Built from                       | Read by Pixelocity as                         |
| ------------------ | -------------------------------- | --------------------------------------------- |
| `images.json`      | `content/kiosk/media-pack.json`  | `IMAGE_MANIFEST_URL` (`fetchContentManifest`) |
| `videos.json`      | `content/kiosk/media-pack.json`  | `VIDEO_MANIFEST_URL` (`fetchContentManifest`) |
| `songs.json`       | `content/kiosk/media-pack.json`  | `AUDIO_MANIFEST_URL` (no consumer yet)        |
| `presets.json`     | `content/kiosk/presets.json`     | `public/preset_packs.json` shape (`PresetPackGallery`) |

Never hand-edit `public/wof/`. Edit the two sources, then:

```bash
python3 scripts/emit-kiosk-manifests.py     # write public/wof/*.json (--check: fail on drift)
python3 scripts/validate-wof-manifests.py   # check the files on disk against the contract
npm run test:py                             # both of the above run here too, in CI
```

After the next deploy to `main` the files are served (CORS `*`) at
`https://ford442.github.io/weeks_on_fire/wof/<file>`.

## How the loader reads them

Checked by running the real `fetchContentManifest()` against these files (Pixelocity at
`d982e0e`), not only by reading it. Four behaviours decide the format:

1. **Image tags come from `description`.** The loader lower-cases it and splits on whitespace and
   commas. The `tags` field is ignored on this path. So `description` is the tags joined with
   `", "`, and a human title there would become garbage tags (`"bell:"`).
2. **`videos.json` must be a top-level array.** `{"videos": [...]}` is silently ignored
   (images accept either form; the files here are all arrays for consistency).
3. **Every video needs `"type": "video"`.** The loader keeps an entry only if `type === "video"` or
   its `name`/`title`/`filename`/`url` ends in `.mp4|.webm|.mov|.m4v`. It tests `title` before
   `url`, so a title like `Daisy Bell: tandem` fails the test and the entry is dropped.
4. **An empty list falls back, and the fallback is not Weeks on Fire.** No videos → Pixelocity's own
   `./image_manifest.json` (19 videos) → Google's sample clips (Big Buck Bunny). No images → the
   same local manifest → Unsplash. The validator warns while `videos.json` is empty.

Fields the loader does not read (`mime`, `bytes`, `title` on images) are harmless extras; they are
there for the validator and for humans. `songs.json` has no consumer today; its shape follows
Pixelocity's `VideoItem` (`id, title, artist, url, duration?, type`), which is what `listAudio()` returns.

## Schemas

### `images.json`: array

```json
{ "id": "db-02-first-grain", "title": "Daisy Bell: first grain",
  "url": "https://raw.githubusercontent.com/ford442/weeks_on_fire/main/images/daisy-bell/db-02-first-grain.webp",
  "description": "daisy-bell, grain", "tags": ["daisy-bell", "grain"],
  "mime": "image/webp", "bytes": 172634 }
```

`id` (lowercase, digits, hyphens), `title`, `url` (absolute https; `.webp .jpg .jpeg .png`),
`description` (must equal `tags.join(", ")`), `tags` (at least one; lowercase, no spaces or commas).
`mime` and `bytes` are optional; `bytes` is at most 8 MiB.

### `videos.json`: array, clips only

```json
{ "id": "daisy-tandem-8s", "type": "video", "title": "Daisy Bell: tandem (8s)",
  "url": "https://storage.googleapis.com/…/daisy-tandem-8s.mp4",
  "tags": ["daisy-bell", "clip"], "duration": 8, "mime": "video/mp4", "bytes": 9000000 }
```

Same as images plus `"type": "video"` and `duration` in seconds. `description` is optional free text.
The loader passes `id`, `url`, `title`, `description`, `tags` and `duration` through.

**Clip policy.** Imagine takes and proxies only: `.mp4` or `.webm`, **6 to 30 seconds**, at most
40 MiB. The validator rejects:

- a `duration` over 30 or under 6, missing, or not a number
- `.mov`, `.m4v` or any other editing format
- an id, title or file name that looks like a master (`master`, `prores`, `full episode / cut /
  video / song`, `final cut`, `music video`, `episode 3`). This is a backstop; the duration is the gate.

`duration` is declared in the pack, not probed from the file, so state it honestly.

### `songs.json`: array

```json
{ "id": "daisy-bell", "type": "audio", "title": "Daisy Bell", "artist": "Weeks on Fire",
  "url": "https://raw.githubusercontent.com/ford442/weeks_on_fire/main/songs/Daisy%2BBell.mp3",
  "tags": ["daisy-bell", "duet"], "mime": "audio/mpeg", "bytes": 8329134 }
```

`type` is `"audio"`; `artist` defaults to `Weeks on Fire` (override per entry in the pack). `.mp3`,
at most 15 MiB, `tags` may be empty.

### `presets.json`: object

The same shape as Pixelocity's `public/preset_packs.json`, so `PresetPackGallery` reads it as is:

```json
{ "version": 1, "packs": [ { "id": "time-slip", "name": "Time-Slip", "description": "…",
  "chain": { "v": 1, "slots": [ { "shaderId": "time-slit-scan" },
                                { "shaderId": "temporal-echo", "params": { "zoomParam1": 0.4 } } ] } } ] }
```

One to six slots per chain (`MAX_SHARED_SLOTS`). A slot has a `shaderId`, optional `params` (only
`zoomParam1-4, lightStrength, ambient, normalStrength, fogFalloff, depthThreshold`), and optionally
`enabled`, `mode` (`chained | parallel`) and the compositor keys `b o m k`. Unknown keys fail, since
the decoder would drop them silently.

The six packs are Lace / Wet Enamel, Gothic, Time-Slip, Glitch, Liquid and Volumetric. **Every slot
is a shader that samples the input image** (several `gen-*` shaders do not, and would replace the
show's footage with their own picture). Params are left at defaults: this is a first pass chosen
from shader descriptions, to be tuned by eye on the kiosk. Shader ids were checked against
Pixelocity's `public/shader-lists` at `d982e0e`; to re-check after Pixelocity renames anything:

```bash
python3 scripts/validate-wof-manifests.py --shader-lists ../image_video_effects/public/shader-lists
```

## Adding a clip

1. Make the 6-30s proxy or Imagine take and host it somewhere that sends
   `Access-Control-Allow-Origin` (the shaders sample it as a texture; raw GitHub and GitHub Pages do).
2. Add to `videos` in `content/kiosk/media-pack.json`, with a `url` and `bytes` (hosted elsewhere) or a
   repo `path`, plus `id`, `title`, `tags` and `duration`.
3. Run the two scripts above. Do not add a full music video or episode master, even to point at it.

## Pointing a Pixelocity build at these files

This half lives in `ford442/image_video_effects` and is **not applied by this repo**. It follows
Pixelocity's existing `process.env.REACT_APP_*` convention plus the `KNOWN_APP_ENV` allowlist in
`vite.config.ts`, rather than `import.meta.env.VITE_*`, because `appConfig.ts` is also imported by
tsx scripts and Playwright where `import.meta.env` does not exist. It adds a fourth override,
`PRESET_PACKS_URL`, because `PresetPackGallery` hard-codes `/preset_packs.json` and would otherwise
never see `presets.json`.

```diff
--- a/src/config/appConfig.ts
+++ b/src/config/appConfig.ts
-export const IMAGE_MANIFEST_URL = `${STORAGE_API_URL}/api/images`;  // Clean endpoint
-export const AUDIO_MANIFEST_URL = `${STORAGE_API_URL}/api/songs?type=audio`;
-export const VIDEO_MANIFEST_URL = `${STORAGE_API_URL}/api/songs?type=video`;
+export const IMAGE_MANIFEST_URL = process.env.REACT_APP_IMAGE_MANIFEST_URL || `${STORAGE_API_URL}/api/images`;
+export const AUDIO_MANIFEST_URL = process.env.REACT_APP_AUDIO_MANIFEST_URL || `${STORAGE_API_URL}/api/songs?type=audio`;
+export const VIDEO_MANIFEST_URL = process.env.REACT_APP_VIDEO_MANIFEST_URL || `${STORAGE_API_URL}/api/songs?type=video`;
+export const PRESET_PACKS_URL = process.env.REACT_APP_PRESET_PACKS_URL || '/preset_packs.json';
--- a/vite.config.ts
+++ b/vite.config.ts
   'REACT_APP_API_BASE_URL',
+  'REACT_APP_AUDIO_MANIFEST_URL',
+  'REACT_APP_IMAGE_MANIFEST_URL',
+  'REACT_APP_PRESET_PACKS_URL',
   …
   'REACT_APP_VERSION',
+  'REACT_APP_VIDEO_MANIFEST_URL',
--- a/src/components/PresetPackGallery.tsx
+++ b/src/components/PresetPackGallery.tsx
-fetch('/preset_packs.json')
+fetch(PRESET_PACKS_URL)   // import { PRESET_PACKS_URL } from '../config/appConfig'
```

Then the kiosk build is:

```bash
REACT_APP_IMAGE_MANIFEST_URL=https://ford442.github.io/weeks_on_fire/wof/images.json \
REACT_APP_VIDEO_MANIFEST_URL=https://ford442.github.io/weeks_on_fire/wof/videos.json \
REACT_APP_AUDIO_MANIFEST_URL=https://ford442.github.io/weeks_on_fire/wof/songs.json \
REACT_APP_PRESET_PACKS_URL=https://ford442.github.io/weeks_on_fire/wof/presets.json \
npm run build
```

With none of the variables set, every constant is the value it has today, so the main build is
unchanged. Checked by running the real loader with the variables unset (same URLs as before) and
set (it fetches the `wof/` URLs and parses these files).
