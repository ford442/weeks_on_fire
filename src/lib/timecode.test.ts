import { describe, expect, it } from 'vitest';

import { formatTimeParam, formatTimecode, parseTimeParam } from './timecode';

describe('formatTimecode', () => {
  it('formats seconds under a minute', () => {
    expect(formatTimecode(16)).toBe('0:16');
  });

  it('formats minutes and pads seconds', () => {
    expect(formatTimecode(110)).toBe('1:50');
  });

  it('floors fractional seconds and clamps negatives', () => {
    expect(formatTimecode(32.9)).toBe('0:32');
    expect(formatTimecode(-4)).toBe('0:00');
  });
});

describe('parseTimeParam', () => {
  it.each([
    ['83', 83],
    ['83s', 83],
    ['1:23', 83],
    ['01:23.5', 83.5],
    ['1:02:03', 3723],
    ['1m23s', 83],
    ['2m', 120],
    ['1h2m3s', 3723],
    [' 90 ', 90],
  ])('reads %s as %s seconds', (input, seconds) => {
    expect(parseTimeParam(input)).toBe(seconds);
  });

  it.each([null, undefined, '', 'abc', '1:75', '-5', 'm', '1:2:3:4'])('ignores %s', (input) => {
    expect(parseTimeParam(input)).toBeUndefined();
  });

  it('formats a position as whole seconds', () => {
    expect(formatTimeParam(83.9)).toBe('83');
    expect(parseTimeParam(formatTimeParam(83.9))).toBe(83);
  });
});
