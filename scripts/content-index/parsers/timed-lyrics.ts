import type { TimedLyric } from '../record-schemas';

/**
 * `[m:ss]`, `[mm:ss]` or `[m:ss.cc]` at the start of a lyric line (LRC style). Section tags like
 * `[Verse]` or `[Chorus 2]` never match: they have no colon-separated digits.
 */
const STAMP = /^\[(\d{1,3}):([0-5]\d(?:\.\d{1,3})?)\]\s?/;
/** A section tag on its own line (`[Verse]`, `[Bridge — Rubella]`): never timed, never warned. */
const SECTION_TAG = /^\[[^\]]*\]$/;

export interface ParsedLyrics {
  /** The lyrics with every timestamp stripped: what every lyrics view shows. */
  lyrics: string | null;
  /** Timed lines in source order, when at least one line carries a timestamp. */
  timedLyrics?: TimedLyric[];
  /** Problems an author should fix; codegen prints them as warnings and carries on. */
  issues: string[];
}

/** Seconds for a `[m:ss.cc]` stamp's two captures. */
function stampSeconds(minutes: string, seconds: string): number {
  return Math.round((Number(minutes) * 60 + Number(seconds)) * 1000) / 1000;
}

/**
 * Splits optional timestamps off a LYRICS section. A song is either untimed (no stamps, nothing
 * changes) or timed (some stamps): then each sung line should carry one, in ascending order.
 * Gaps and out-of-order stamps are issues, not errors (the plain lyrics still render).
 */
export function parseTimedLyrics(raw: string | null): ParsedLyrics {
  if (raw === null) return { lyrics: null, issues: [] };
  const lines = raw.split('\n');
  if (!lines.some((line) => STAMP.test(line.trim()))) return { lyrics: raw, issues: [] };

  const timed: TimedLyric[] = [];
  const issues: string[] = [];
  const plain = lines.map((line, index) => {
    const trimmed = line.trim();
    const match = STAMP.exec(trimmed);
    if (!match) {
      if (trimmed && !SECTION_TAG.test(trimmed)) {
        issues.push(`lyric line ${index + 1} has no timestamp ("${trimmed.slice(0, 40)}")`);
      }
      return line;
    }
    const t = stampSeconds(match[1] ?? '0', match[2] ?? '0');
    const text = trimmed.slice(match[0].length).trim();
    const previous = timed.at(-1);
    if (previous && t < previous.t) {
      issues.push(
        `lyric line ${index + 1} [${match[1]}:${match[2]}] is earlier than the line before it`,
      );
    }
    timed.push({ t, text });
    return text;
  });

  return { lyrics: plain.join('\n'), timedLyrics: timed, issues };
}

/** A timed line past the end of the track never highlights. */
export function timedLyricsPastEnd(timed: readonly TimedLyric[], duration: number): string[] {
  return timed
    .filter((line) => line.t > duration)
    .map(
      (line) =>
        `timed lyric at ${line.t}s ("${line.text.slice(0, 40)}") is past the end of the track (${duration}s)`,
    );
}
