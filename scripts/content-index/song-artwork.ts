/**
 * One still per playable song, for the public player and the lock screen (Media Session artwork).
 * A song's own `still:` wins; otherwise the first keyframe of a scene board that plays it, then the
 * first segment still of a cutaway that plays it (boards and cutaways in id order). Songs without
 * audio are skipped: only the player shows artwork.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import type { ParsedSong } from './load';
import type { CutawayFullRecord } from './record-schemas';
import type { SceneBoardRecord } from './schemas';

/** Square, small enough for a lock screen, re-encoded by vite-imagetools at build time. */
export const ARTWORK_QUERY = '?w=512&h=512&fit=cover&format=jpg';

export function resolveSongArtwork(
  repoRoot: string,
  songs: readonly ParsedSong[],
  sceneBoards: readonly SceneBoardRecord[],
  cutaways: readonly CutawayFullRecord[],
): Map<string, string> {
  const errors: string[] = [];
  const artwork = new Map<string, string>();
  const byId = <T extends { id: string }>(list: readonly T[]) =>
    [...list].sort((a, b) => a.id.localeCompare(b.id));

  for (const song of songs) {
    if (song.still && !existsSync(join(repoRoot, song.still))) {
      errors.push(`Song ${song.id} still not found: ${song.still}`);
      continue;
    }
    if (!song.audioFile) continue;
    const fromBoard = byId(sceneBoards)
      .filter((board) => board.songId === song.id)
      .flatMap((board) =>
        [...board.frames].sort((a, b) => a.order - b.order).flatMap((f) => f.imagePath ?? []),
      )[0];
    const fromCutaway = byId(cutaways)
      .filter((cutaway) => cutaway.songId === song.id)
      .flatMap((cutaway) => cutaway.segments.flatMap((segment) => segment.stillImagePath ?? []))[0];
    const path = song.still ?? fromBoard ?? fromCutaway;
    if (path && existsSync(join(repoRoot, path))) artwork.set(song.id, path);
  }

  if (errors.length > 0) throw new Error(errors.join('\n'));
  return artwork;
}
