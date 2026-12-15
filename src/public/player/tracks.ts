import { songArtwork } from '../../data/generated/song-artwork';
import { songAudioUrl } from '../../lib/songAudio';
import { albums, artistFor, belongsToAlbum, hasPublicAudio } from '../catalog';
import { songs } from '../../data/songs';

import type { PlayerTrack } from './playerEngine';

const byId = new Map(songs.map((song) => [song.id, song]));

/** The player's view of a song: only songs with public audio resolve. */
export function resolveTrack(id: string): PlayerTrack | undefined {
  const song = byId.get(id);
  if (!song?.audioFile || !hasPublicAudio(song)) return undefined;
  const src = songAudioUrl(song.audioFile);
  if (!src) return undefined;
  const album = albums.find((item) => belongsToAlbum(song, item.id));
  const artwork = songArtwork[id];
  return {
    id,
    title: song.title,
    artist: artistFor(song),
    ...(album ? { album: album.title } : {}),
    src,
    ...(artwork ? { artwork } : {}),
    ...(song.durationSec ? { duration: song.durationSec } : {}),
  };
}
