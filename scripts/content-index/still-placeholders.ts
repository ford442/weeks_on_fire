/**
 * Blur-up placeholders for repo stills. Each raster still gets a ThumbHash (~25 bytes, base64):
 * codegen decodes the file at full size with sharp (`.raw()`, no resampling, so the bytes do not
 * depend on the CPU's SIMD path), box-filters it to ≤ 100 px in plain JS and hashes that. The
 * hash rides on the generated `Picture` as `placeholder`; `<Still>` decodes it to a data URL and
 * paints it under the real image. Intrinsic width / height already come from the `Picture`.
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import sharp from 'sharp';
import { rgbaToThumbHash } from 'thumbhash';

const RASTER = /\.(jpe?g|png|webp)$/i;
const MAX_SIDE = 100;

let placeholders: ReadonlyMap<string, string> = new Map();

/** The ThumbHash (base64) for a repo-relative still path, if one was computed. */
export function stillPlaceholder(path: string): string | undefined {
  return placeholders.get(path);
}

/** Box-filter RGBA down so the longer side is at most `MAX_SIDE` (integer maths: deterministic). */
export function boxDownsample(
  width: number,
  height: number,
  rgba: Uint8Array,
): { w: number; h: number; rgba: Uint8Array } {
  const scale = Math.max(1, Math.ceil(Math.max(width, height) / MAX_SIDE));
  const w = Math.max(1, Math.floor(width / scale));
  const h = Math.max(1, Math.floor(height / scale));
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sum = [0, 0, 0, 0];
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const i = ((y * scale + dy) * width + (x * scale + dx)) * 4;
          for (let c = 0; c < 4; c++) sum[c]! += rgba[i + c]!;
        }
      }
      const n = scale * scale;
      for (let c = 0; c < 4; c++) out[(y * w + x) * 4 + c] = Math.round(sum[c]! / n);
    }
  }
  return { w, h, rgba: out };
}

export async function thumbHashFor(file: string): Promise<string> {
  const { data, info } = await sharp(file)
    .rotate()
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const small = boxDownsample(info.width, info.height, new Uint8Array(data));
  return Buffer.from(rgbaToThumbHash(small.w, small.h, small.rgba)).toString('base64');
}

/** Hash every tracked raster image outside `public/` and keep the map for `stillPlaceholder`. */
export async function computeStillPlaceholders(repoRoot: string): Promise<void> {
  const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: repoRoot, encoding: 'utf8' })
    .split('\0')
    .filter((path) => RASTER.test(path) && !path.startsWith('public/'));
  const entries = await Promise.all(
    tracked.map(async (path) => [path, await thumbHashFor(join(repoRoot, path))] as const),
  );
  placeholders = new Map(entries);
}
