/**
 * The Project M kiosk: songs full screen with Milkdrop visuals, on its own site. Why it is a link
 * and not an iframe, and how it finds the songs: docs/VISUALIZER.md.
 */
export const VISUALIZER_BASE = 'https://projectm.1ink.us/weeks-on-fire-kiosk.html';

/** The kiosk starting on one catalog song, or on a random one. */
export function visualizerUrl(songId?: string): string {
  return songId ? `${VISUALIZER_BASE}?song=${encodeURIComponent(songId)}` : VISUALIZER_BASE;
}
