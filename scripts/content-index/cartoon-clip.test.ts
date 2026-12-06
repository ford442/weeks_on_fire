import { describe, expect, it } from 'vitest';

import { emitCartoonsModule } from './emit';
import { CartoonSchema } from './schemas';

const cartoon = {
  id: 'test-cartoon',
  title: 'Test cartoon',
  premise: 'A premise',
  visual: 'A visual',
  status: 'seed',
  tags: [],
};

describe('cartoon clipUrl', () => {
  it('is optional and survives schema parsing and codegen', () => {
    expect(CartoonSchema.parse(cartoon).clipUrl).toBeUndefined();
    const parsed = CartoonSchema.parse({ ...cartoon, clipUrl: 'https://example.com/clip.mp4' });
    expect(parsed.clipUrl).toBe('https://example.com/clip.mp4');
    expect(emitCartoonsModule([parsed])).toContain('clipUrl: "https://example.com/clip.mp4"');
  });

  it.each([
    'https://example.com/clip.mp4',
    'http://example.com/clip.webm?take=1',
    '/cartoons/clip.mp4',
    '/cartoons/clip.mp4?take=1',
  ])('accepts a hosted or local clip URL: %s', (clipUrl) => {
    expect(CartoonSchema.parse({ ...cartoon, clipUrl }).clipUrl).toBe(clipUrl);
  });

  it.each([
    '',
    '  ',
    'javascript:alert(1)',
    'data:video/mp4;base64,abc',
    'blob:https://example.com/clip',
    'file:///clip.mp4',
    '//example.com/clip.mp4',
    '/\\example.com/clip.mp4',
    'cartoons/clip.mp4',
    'https://guest@example.com/clip.mp4',
    'https://example.com/a b.mp4',
    'https://',
  ])('rejects unsafe or invalid clip URL: %s', (clipUrl) => {
    expect(CartoonSchema.safeParse({ ...cartoon, clipUrl }).success).toBe(false);
  });
});
