/**
 * Waveform peaks for the public player's scrubber. The browser never decodes an mp3 to draw it:
 * codegen decodes each one with ffmpeg, keeps `PEAK_COUNT` bucket loudness values, and caches them in
 * `songs/peaks.json` keyed by the mp3's file name and SHA-256. The cache is committed, so CI (and
 * anyone without ffmpeg) runs codegen from it without decoding anything; only a new or changed mp3
 * needs ffmpeg, once, on the machine that adds it. A missing entry is a warning, not a failure: the
 * scrubber falls back to a plain bar.
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { z } from 'zod';

import { compactNumberArrays } from './emit';
import { WaveformSchema, type Waveform } from './record-schemas';

export const PEAK_COUNT = 200;
/** Decode rate: plenty for an envelope 200 buckets wide, and small enough to hold in memory. */
const SAMPLE_RATE = 8000;
export const PEAKS_CACHE = 'songs/peaks.json';

const CacheEntrySchema = WaveformSchema.extend({ sha256: z.string().regex(/^[0-9a-f]{64}$/) });
const CacheSchema = z.record(z.string(), CacheEntrySchema);
type PeaksCache = z.infer<typeof CacheSchema>;

/**
 * Bucket loudness (RMS) of 16-bit mono PCM, scaled so the loudest bucket is 99. RMS rather than
 * the sample maximum: mastered tracks hit full scale in nearly every bucket, so maxima draw a flat
 * slab. Pure, so the shape of the scrubber is testable without ffmpeg.
 */
export function peaksFromPcm(samples: Int16Array, count: number = PEAK_COUNT): number[] {
  if (samples.length === 0) return Array.from({ length: count }, () => 0);
  const maxima: number[] = [];
  for (let bucket = 0; bucket < count; bucket += 1) {
    const start = Math.floor((bucket * samples.length) / count);
    const end = Math.max(start + 1, Math.floor(((bucket + 1) * samples.length) / count));
    let sum = 0;
    let n = 0;
    for (let i = start; i < end && i < samples.length; i += 1) {
      const value = samples[i] ?? 0;
      sum += value * value;
      n += 1;
    }
    maxima.push(n > 0 ? Math.sqrt(sum / n) : 0);
  }
  const loudest = Math.max(...maxima);
  return maxima.map((value) => (loudest > 0 ? Math.round((value / loudest) * 99) : 0));
}

export function ffmpegAvailable(): boolean {
  const result = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  return result.status === 0;
}

/** Decodes `path` to mono 8 kHz PCM with ffmpeg and reduces it to a waveform. */
export function decodeWaveform(path: string): Waveform {
  const result = spawnSync(
    'ffmpeg',
    ['-v', 'error', '-i', path, '-ac', '1', '-ar', String(SAMPLE_RATE), '-f', 's16le', '-'],
    { maxBuffer: 512 * 1024 * 1024 },
  );
  if (result.status !== 0) {
    throw new Error(`ffmpeg could not decode ${path}: ${result.stderr.toString().trim()}`);
  }
  const bytes = result.stdout;
  const samples = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.length / 2));
  return {
    duration: Math.round((samples.length / SAMPLE_RATE) * 100) / 100,
    peaks: peaksFromPcm(samples),
  };
}

function readCache(path: string): PeaksCache {
  if (!existsSync(path)) return {};
  return CacheSchema.parse(JSON.parse(readFileSync(path, 'utf8')));
}

export interface PeaksResult {
  /** mp3 file name → waveform, for every mp3 the cache (or a fresh decode) covers. */
  waveforms: Map<string, Waveform>;
  warnings: string[];
}

/**
 * Brings `songs/peaks.json` up to date with the mp3s in `songs/` and returns their waveforms. In
 * check mode nothing is decoded or written: a stale or missing entry is only a warning.
 */
export function syncSongPeaks(
  repoRoot: string,
  audioFilenames: readonly string[],
  options: { check: boolean; decode?: (path: string) => Waveform; canDecode?: () => boolean },
): PeaksResult {
  const cachePath = join(repoRoot, PEAKS_CACHE);
  const decode = options.decode ?? decodeWaveform;
  const cache = readCache(cachePath);
  const next: PeaksCache = {};
  const warnings: string[] = [];
  let decoder: boolean | undefined;

  for (const filename of [...audioFilenames].sort()) {
    const path = join(repoRoot, 'songs', filename);
    const sha256 = createHash('sha256').update(readFileSync(path)).digest('hex');
    const cached = cache[filename];
    if (cached?.sha256 === sha256) {
      next[filename] = cached;
      continue;
    }
    decoder ??= !options.check && (options.canDecode ?? ffmpegAvailable)();
    if (!decoder) {
      warnings.push(
        `songs/${filename} has no current waveform in ${PEAKS_CACHE}; run npm run codegen with ffmpeg installed and commit the cache (the player shows a plain scrubber until then)`,
      );
      // A stale entry is still the right length and roughly the right shape: keep it until redone.
      if (cached) next[filename] = cached;
      continue;
    }
    next[filename] = { sha256, ...decode(path) };
  }

  const serialized = `${compactNumberArrays(JSON.stringify(next, null, 2))}\n`;
  const current = existsSync(cachePath) ? readFileSync(cachePath, 'utf8') : '';
  if (!options.check && serialized !== current) writeFileSync(cachePath, serialized);

  const waveforms = new Map<string, Waveform>();
  for (const [filename, entry] of Object.entries(next)) {
    waveforms.set(filename, { duration: entry.duration, peaks: entry.peaks });
  }
  return { waveforms, warnings };
}
