import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderApp } from '../../test/renderApp';
import { albums, publicTracks, belongsToAlbum } from '../catalog';

import { PLAYER_STORAGE_KEY } from './playerEngine';

// No public album has audio yet: add one around the episode of a song that does.
vi.mock('../albums', async () => {
  const { songs, linkedAudioFilenames } = await import('../../data/songs');
  const withAudio = songs.find(
    (song) => song.audioFile && linkedAudioFilenames.has(song.audioFile),
  );
  return {
    albums: [
      {
        id: withAudio?.episode ?? 'none',
        title: 'Test Album',
        artist: 'Lace Waterfall',
        description: 'Every song from one episode.',
      },
    ],
  };
});

/** Titles such as "Mysterium (A Cappella)" carry regex characters. */
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * jsdom has no media pipeline: `play()` throws "not implemented". Give every audio element just
 * enough state (paused, play/pause events) for the engine, and remember which ones played.
 */
function stubMedia() {
  const paused = new WeakMap<HTMLMediaElement, boolean>();
  const started = new Set<HTMLMediaElement>();
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    return paused.get(this) ?? true;
  });
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    if (paused.get(this) !== false) {
      paused.set(this, false);
      started.add(this);
      this.dispatchEvent(new Event('play'));
    }
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    if (paused.get(this) === false) {
      paused.set(this, true);
      this.dispatchEvent(new Event('pause'));
    }
  });
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined);
  // No 2D canvas in jsdom: the waveform just doesn't draw.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  const playing = () => [...started].filter((element) => paused.get(element) === false);
  return { playing };
}

const { playable } = publicTracks();
const first = playable[0]!;

async function openPlayer() {
  return screen.findByRole('region', { name: 'Music player' }, { timeout: 5000 });
}

describe('persistent public player', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('keeps playing across Listen → Music → Recipes', async () => {
    const media = stubMedia();
    const { router } = renderApp(`/listen/${first.id}`);

    const nowPlaying = await screen.findByRole(
      'region',
      { name: 'Now playing' },
      { timeout: 5000 },
    );
    fireEvent.click(within(nowPlaying).getByRole('button', { name: `Play ${first.title}` }));
    const bar = await openPlayer();
    expect(within(bar).getByRole('link', { name: first.title })).toBeTruthy();
    const element = media.playing()[0];
    expect(media.playing()).toHaveLength(1);

    for (const path of ['/albums', `/albums/${albums[0].id}`, '/recipes', '/errands']) {
      await act(() => router.navigate(path));
      await waitFor(() => expect(screen.getByTestId('location').textContent).toBe(path));
    }

    const stillThere = await openPlayer();
    expect(within(stillThere).getByRole('button', { name: `Pause ${first.title}` })).toBeTruthy();
    expect(media.playing()).toEqual([element]);
  });

  it('starts an album queue from its page and shows where it is playing from', async () => {
    stubMedia();
    const album = albums[0];
    const albumTracks = publicTracks((song) => belongsToAlbum(song, album.id)).playable;
    renderApp(`/albums/${album.id}`);

    fireEvent.click(await screen.findByRole('button', { name: 'Play all' }, { timeout: 5000 }));
    const bar = await openPlayer();
    expect(within(bar).getByRole('link', { name: albumTracks[0]!.title })).toBeTruthy();

    fireEvent.click(within(bar).getByRole('button', { name: /Expand player/ }));
    expect(within(bar).getByRole('link', { name: album.title })).toBeTruthy();
    const queue = within(bar).getByRole('region', { name: 'Queue' });
    for (const song of albumTracks.slice(1)) {
      expect(
        within(queue).getByRole('button', { name: new RegExp(escapeRegExp(song.title)) }),
      ).toBeTruthy();
    }
  });

  it('cues a ?t= link paused at that time', async () => {
    const media = stubMedia();
    renderApp(`/listen/${first.id}?t=1:05`);

    const bar = await openPlayer();
    expect(within(bar).getByRole('button', { name: `Play ${first.title}` })).toBeTruthy();
    const nowPlaying = screen.getByRole('region', { name: 'Now playing' });
    const seek = within(nowPlaying).getByRole('slider', { name: `Seek ${first.title}` });
    expect((seek as HTMLInputElement).value).toBe('65');
    expect(media.playing()).toHaveLength(0);
  });

  it('pauses on leaving for the crew hub and comes back cued from sessionStorage', async () => {
    const media = stubMedia();
    const { router } = renderApp(`/listen/${first.id}`);
    fireEvent.click(
      await screen.findByRole('button', { name: `Play ${first.title}` }, { timeout: 5000 }),
    );
    await openPlayer();

    await act(() => router.navigate('/show/crew'));
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Music player' })).toBeNull());
    expect(media.playing()).toHaveLength(0);
    expect(sessionStorage.getItem(PLAYER_STORAGE_KEY)).toContain(first.id);

    await act(() => router.navigate('/recipes'));
    const bar = await openPlayer();
    expect(within(bar).getByRole('button', { name: `Play ${first.title}` })).toBeTruthy();

    fireEvent.click(within(bar).getByRole('button', { name: 'Close player' }));
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Music player' })).toBeNull());
    expect(sessionStorage.getItem(PLAYER_STORAGE_KEY)).toBeNull();
  });
});
