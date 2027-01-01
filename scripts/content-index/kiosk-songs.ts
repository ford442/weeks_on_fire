import { servedAudioName } from './audio-names';

/**
 * `public/audio/index.json`: every catalog song with audio, in the manifest format the Project M
 * kiosk reads (schema 1, `url` relative to this folder, where the build puts the mp3s). The kiosk's
 * `?song=` takes the `id`. See docs/VISUALIZER.md.
 */
export function emitKioskSongs(
  songs: readonly { id: string; title: string; audioFile: string | null }[],
): string {
  const tracks = songs
    .flatMap(({ id, title, audioFile }) =>
      audioFile ? [{ id, title, url: encodeURIComponent(servedAudioName(audioFile)) }] : [],
    )
    .sort((a, b) => (a.id < b.id ? -1 : 1));
  return `${JSON.stringify({ schema: 1, tracks }, null, 2)}\n`;
}
