import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';
import { thumbHashToAverageRGBA } from 'thumbhash';
import sharp from 'sharp';

import { boxDownsample, thumbHashFor } from './still-placeholders';

describe('still placeholders', () => {
  it('box-filters to at most 100 px a side, averaging each block', () => {
    const width = 400;
    const height = 200;
    const rgba = new Uint8Array(width * height * 4);
    for (let i = 0; i < rgba.length; i += 4) {
      const x = (i / 4) % width;
      rgba.set(x % 2 ? [200, 0, 0, 255] : [0, 0, 100, 255], i);
    }
    const small = boxDownsample(width, height, rgba);
    expect([small.w, small.h]).toEqual([100, 50]);
    expect([...small.rgba.slice(0, 4)]).toEqual([100, 0, 50, 255]);
  });

  it('hashes a still to a short, stable base64 ThumbHash of its colour', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'wof-thumb-'));
    try {
      const file = join(dir, 'red.png');
      await sharp({
        create: { width: 320, height: 240, channels: 3, background: { r: 220, g: 30, b: 30 } },
      })
        .png()
        .toFile(file);
      const hash = await thumbHashFor(file);
      expect(hash).toBe(await thumbHashFor(file));
      expect(hash.length).toBeLessThan(40);
      const average = thumbHashToAverageRGBA(Uint8Array.from(Buffer.from(hash, 'base64')));
      expect(average.r).toBeGreaterThan(0.7);
      expect(average.g).toBeLessThan(0.25);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
