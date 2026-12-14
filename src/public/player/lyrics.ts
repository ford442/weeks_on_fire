import type { TimedLyric } from '../../../scripts/content-index/record-schemas';

/** Index of the line being sung at `time`: the last one that has started (-1 before the first). */
export function activeLyricIndex(lines: readonly TimedLyric[], time: number): number {
  let active = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if ((lines[i]?.t ?? Infinity) <= time) active = i;
    else break;
  }
  return active;
}
