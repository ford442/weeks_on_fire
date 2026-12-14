import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { compactNumberArrays } from './emit';
import { parseTimedLyrics, timedLyricsPastEnd } from './parsers/timed-lyrics';
import { resolveSongArtwork } from './song-artwork';
import { PEAKS_CACHE, peaksFromPcm, syncSongPeaks } from './song-peaks';

import type { ParsedSong } from './load';
import type { CutawayFullRecord } from './record-schemas';
import type { SceneBoardRecord } from './schemas';

describe('parseTimedLyrics', () => {
  it('leaves untimed lyrics alone', () => {
    expect(parseTimedLyrics('[Verse]\nDaisy, Daisy')).toEqual({
      lyrics: '[Verse]\nDaisy, Daisy',
      issues: [],
    });
    expect(parseTimedLyrics(null)).toEqual({ lyrics: null, issues: [] });
  });

  it('splits [m:ss] stamps off timed lines and keeps section tags untimed', () => {
    const parsed = parseTimedLyrics(
      '[Verse]\n[0:05] Daisy, Daisy\n[0:09.50] give me your answer, do\n\n[Chorus]\n[1:02.25]   I’m half crazy',
    );
    expect(parsed.lyrics).toBe(
      '[Verse]\nDaisy, Daisy\ngive me your answer, do\n\n[Chorus]\nI’m half crazy',
    );
    expect(parsed.timedLyrics).toEqual([
      { t: 5, text: 'Daisy, Daisy' },
      { t: 9.5, text: 'give me your answer, do' },
      { t: 62.25, text: 'I’m half crazy' },
    ]);
    expect(parsed.issues).toEqual([]);
  });

  it('reports untimed lines and out-of-order stamps without failing', () => {
    const parsed = parseTimedLyrics('[0:10] one\ntwo\n[0:05] three');
    expect(parsed.timedLyrics).toHaveLength(2);
    expect(parsed.issues).toEqual([
      'lyric line 2 has no timestamp ("two")',
      'lyric line 3 [0:05] is earlier than the line before it',
    ]);
    expect(timedLyricsPastEnd(parsed.timedLyrics ?? [], 8)).toEqual([
      'timed lyric at 10s ("one") is past the end of the track (8s)',
    ]);
  });
});

describe('waveform peaks', () => {
  let dir: string | undefined;
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = undefined;
  });

  it('reduces PCM to loudness buckets scaled to 99', () => {
    const samples = new Int16Array([0, 0, 1000, -1000, 2000, -2000, 0, 0]);
    expect(peaksFromPcm(samples, 4)).toEqual([0, 50, 99, 0]);
    expect(peaksFromPcm(new Int16Array(), 3)).toEqual([0, 0, 0]);
  });

  function repo(files: Record<string, string>): string {
    dir = mkdtempSync(join(tmpdir(), 'wof-peaks-'));
    mkdirSync(join(dir, 'songs'));
    for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, 'songs', name), body);
    return dir;
  }

  it('decodes once, caches by hash, and reuses the cache without a decoder', () => {
    const root = repo({ 'a.mp3': 'aaa' });
    const decode = vi.fn(() => ({ duration: 12.5, peaks: [1, 2, 3] }));

    const first = syncSongPeaks(root, ['a.mp3'], { check: false, decode, canDecode: () => true });
    expect(first.waveforms.get('a.mp3')).toEqual({ duration: 12.5, peaks: [1, 2, 3] });
    expect(decode).toHaveBeenCalledTimes(1);
    expect(readFileSync(join(root, PEAKS_CACHE), 'utf8')).toContain('"peaks": [1, 2, 3]');

    const again = syncSongPeaks(root, ['a.mp3'], { check: true, canDecode: () => false });
    expect(again.waveforms.get('a.mp3')).toEqual({ duration: 12.5, peaks: [1, 2, 3] });
    expect(again.warnings).toEqual([]);
    expect(decode).toHaveBeenCalledTimes(1);
  });

  it('warns (and keeps the old entry) when an mp3 changed and nothing can decode it', () => {
    const root = repo({ 'a.mp3': 'aaa', 'b.mp3': 'bbb' });
    syncSongPeaks(root, ['a.mp3'], {
      check: false,
      decode: () => ({ duration: 1, peaks: [9] }),
      canDecode: () => true,
    });
    writeFileSync(join(root, 'songs', 'a.mp3'), 'changed');

    const result = syncSongPeaks(root, ['a.mp3', 'b.mp3'], {
      check: false,
      canDecode: () => false,
    });
    expect(result.waveforms.get('a.mp3')).toEqual({ duration: 1, peaks: [9] });
    expect(result.waveforms.has('b.mp3')).toBe(false);
    expect(result.warnings).toHaveLength(2);
    expect(result.warnings[0]).toContain('songs/a.mp3 has no current waveform');
  });

  it('never writes the cache in check mode', () => {
    const root = repo({ 'a.mp3': 'aaa' });
    const decode = vi.fn(() => ({ duration: 1, peaks: [1] }));
    syncSongPeaks(root, ['a.mp3'], { check: true, decode, canDecode: () => true });
    expect(decode).not.toHaveBeenCalled();
    expect(() => readFileSync(join(root, PEAKS_CACHE))).toThrow();
  });

  it('puts number arrays on one line and leaves everything else pretty', () => {
    expect(compactNumberArrays(JSON.stringify({ p: [1, 2.5, -3], t: ['a'] }, null, 2))).toBe(
      '{\n  "p": [1, 2.5, -3],\n  "t": [\n    "a"\n  ]\n}',
    );
  });
});

describe('resolveSongArtwork', () => {
  const song = (id: string, extra: Partial<ParsedSong> = {}) =>
    ({ id, audioFile: `${id}.mp3`, ...extra }) as ParsedSong;
  const board = (songId: string, paths: string[]) =>
    ({
      id: `board-${songId}`,
      songId,
      frames: paths.map((imagePath, order) => ({ order: paths.length - order, imagePath })),
    }) as unknown as SceneBoardRecord;
  const cutaway = (id: string, songId: string, still: string) =>
    ({ id, songId, segments: [{ stillImagePath: still }] }) as unknown as CutawayFullRecord;

  it('prefers the song’s own still, then a board’s first keyframe, then a cutaway still', () => {
    const root = mkdtempSync(join(tmpdir(), 'wof-art-'));
    try {
      for (const name of ['own.jpg', 'late.jpg', 'early.jpg', 'cut.jpg']) {
        writeFileSync(join(root, name), '');
      }
      const artwork = resolveSongArtwork(
        root,
        [
          song('a', { still: 'own.jpg' }),
          song('b'),
          song('c'),
          song('d'),
          song('e', { audioFile: null }),
        ],
        [board('a', ['late.jpg']), board('b', ['late.jpg', 'early.jpg'])],
        [cutaway('z', 'b', 'cut.jpg'), cutaway('y', 'c', 'cut.jpg'), cutaway('x', 'd', 'gone.jpg')],
      );
      expect(Object.fromEntries(artwork)).toEqual({ a: 'own.jpg', b: 'early.jpg', c: 'cut.jpg' });
      expect(() => resolveSongArtwork(root, [song('a', { still: 'missing.jpg' })], [], [])).toThrow(
        'Song a still not found: missing.jpg',
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
