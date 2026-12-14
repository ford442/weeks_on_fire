import { describe, expect, it, vi } from 'vitest';

import { createMediaCoordinator } from '../../lib/mediaCoordinator';

import { FakeMedia, memoryStorage } from './fakeMedia';
import { PLAYER_ID, PLAYER_STORAGE_KEY, PlayerEngine, type PlayerTrack } from './playerEngine';

const tracks: Record<string, PlayerTrack> = Object.fromEntries(
  ['a', 'b', 'c'].map((id) => [
    id,
    { id, title: `Track ${id}`, artist: 'Lace Waterfall', src: `/audio/${id}.mp3`, duration: 100 },
  ]),
);

function setup(storage: Storage = memoryStorage()) {
  const elements: FakeMedia[] = [];
  const coordinator = createMediaCoordinator();
  const engine = new PlayerEngine({
    resolve: (id) => tracks[id],
    coordinator,
    storage,
    createElement: () => {
      const element = new FakeMedia();
      elements.push(element);
      return element as unknown as HTMLMediaElement;
    },
    rng: () => 0.5,
  });
  engine.attach();
  /** The element currently holding `id`'s audio. */
  const holding = (id: string) => elements.find((element) => element.src === `/audio/${id}.mp3`);
  const playingElement = () => elements.find((element) => !element.paused);
  return { engine, coordinator, elements, holding, playingElement, storage };
}

describe('PlayerEngine', () => {
  it('plays a queue and registers with the coordinator', () => {
    const { engine, coordinator, holding } = setup();
    engine.playQueue(['a', 'b', 'c'], 'b');

    expect(engine.getSnapshot().track?.id).toBe('b');
    expect(engine.getSnapshot().playing).toBe(true);
    expect(holding('b')?.paused).toBe(false);
    expect(coordinator.getActiveId()).toBe(PLAYER_ID);
  });

  it('skips ids without public audio', () => {
    const { engine } = setup();
    engine.playQueue(['nope', 'a', 'c'], 'nope');
    expect(engine.getSnapshot().queue?.ids).toEqual(['a', 'c']);
    expect(engine.getSnapshot().track?.id).toBe('a');
  });

  it('preloads the next track near the end and swaps to it on ended', () => {
    const { engine, elements, holding } = setup();
    engine.playQueue(['a', 'b']);
    const first = holding('a');
    first?.loadMetadata(100);

    first?.tick(50);
    expect(holding('b')).toBeUndefined();
    first?.tick(75);
    const preloaded = holding('b');
    expect(preloaded).toBeDefined();
    expect(preloaded).not.toBe(first);
    expect(preloaded?.preload).toBe('auto');

    first?.finish();
    expect(engine.getSnapshot().track?.id).toBe('b');
    // The buffered element plays; the finished one is released.
    expect(preloaded?.paused).toBe(false);
    expect(first?.hasAttribute('src')).toBe(false);
    expect(elements.filter((element) => !element.paused)).toHaveLength(1);
  });

  it('drops a stale preload when shuffle changes what comes next', () => {
    const { engine, holding } = setup();
    engine.playQueue(['a', 'b', 'c']);
    holding('a')?.loadMetadata(100);
    holding('a')?.tick(80);
    expect(holding('b')).toBeDefined();

    engine.cycleRepeat(); // off → all: next is still b, keep it
    expect(holding('b')).toBeDefined();
    engine.cycleRepeat(); // all → one: next is a itself, drop b
    expect(holding('b')).toBeUndefined();
  });

  it('stops at the end of the queue without repeat, and replays one track with repeat one', () => {
    const { engine, holding } = setup();
    engine.playQueue(['a', 'b'], 'b');
    holding('b')?.loadMetadata(100);
    holding('b')?.finish();
    expect(engine.getSnapshot().track?.id).toBe('b');
    expect(engine.getSnapshot().playing).toBe(false);

    engine.cycleRepeat();
    engine.cycleRepeat(); // one
    engine.play();
    const element = holding('b');
    const plays = element?.plays ?? 0;
    element?.finish();
    expect(engine.getSnapshot().track?.id).toBe('b');
    expect(element?.plays).toBe(plays + 1);
    expect(element?.currentTime).toBe(0);
  });

  it('previous restarts a track past three seconds, else steps back', () => {
    const { engine, holding } = setup();
    engine.playQueue(['a', 'b'], 'b');
    holding('b')?.tick(10);
    engine.previous();
    expect(engine.getSnapshot().track?.id).toBe('b');
    expect(holding('b')?.currentTime).toBe(0);
    holding('b')?.tick(1);
    engine.previous();
    expect(engine.getSnapshot().track?.id).toBe('a');
  });

  it('cues without playing for a deep link and survives a refused play()', async () => {
    const { engine, holding } = setup();
    engine.playQueue(['a', 'b'], 'b', { startAt: 42, autoplay: false });
    expect(engine.getSnapshot()).toMatchObject({ playing: false, time: 42 });
    expect(holding('b')?.currentTime).toBe(42);

    const element = holding('b');
    if (element) element.rejectNext = 'NotAllowedError';
    engine.play();
    await Promise.resolve();
    await Promise.resolve();
    expect(engine.getSnapshot()).toMatchObject({ playing: false, loading: false });
  });

  it('pauses when another player takes the coordinator, and stays on the lock screen while paused', () => {
    const { engine, coordinator, playingElement } = setup();
    engine.playQueue(['a', 'b']);
    expect(playingElement()).toBeDefined();

    // A cutaway preview starts somewhere else on the site.
    const preview = { play: vi.fn(), pause: vi.fn() };
    coordinator.activate('cutaway:demo', preview);
    expect(engine.getSnapshot().playing).toBe(false);
    expect(playingElement()).toBeUndefined();

    // Pressing play again takes the coordinator back and pauses the preview.
    engine.play();
    expect(coordinator.getActiveId()).toBe(PLAYER_ID);
    expect(preview.pause).toHaveBeenCalledTimes(1);

    // A plain pause keeps the player registered (the lock screen can resume it).
    engine.pause();
    expect(coordinator.getActiveId()).toBe(PLAYER_ID);

    engine.stop();
    expect(coordinator.getActiveId()).toBeUndefined();
    expect(engine.getSnapshot().track).toBeNull();
  });

  it('answers lock-screen and hardware-key actions', () => {
    const handlers = new Map<string, (details: Record<string, unknown>) => void>();
    vi.stubGlobal('navigator', {
      mediaSession: {
        metadata: null,
        playbackState: 'none',
        setActionHandler: (
          action: string,
          handler: ((d: Record<string, unknown>) => void) | null,
        ) => {
          if (handler) handlers.set(action, handler);
          else handlers.delete(action);
        },
        setPositionState: vi.fn(),
      },
    });
    try {
      const { engine, holding } = setup();
      engine.playQueue(['a', 'b', 'c']);
      holding('a')?.loadMetadata(100);

      handlers.get('nexttrack')?.({});
      expect(engine.getSnapshot().track?.id).toBe('b');
      holding('b')?.loadMetadata(100);
      handlers.get('seekto')?.({ seekTime: 30 });
      expect(holding('b')?.currentTime).toBe(30);
      handlers.get('seekforward')?.({});
      expect(holding('b')?.currentTime).toBe(40);
      handlers.get('pause')?.({});
      expect(engine.getSnapshot().playing).toBe(false);
      expect((navigator.mediaSession as { playbackState: string }).playbackState).toBe('paused');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('keeps the queue in sessionStorage and brings it back cued on the next mount', () => {
    const storage = memoryStorage();
    const first = setup(storage);
    first.engine.playQueue(['a', 'b', 'c'], 'b', {
      context: { label: 'Night Side', path: '/albums/night-side' },
    });
    first.holding('b')?.tick(12.5);
    first.engine.pause();
    first.engine.detach();
    expect(storage.getItem(PLAYER_STORAGE_KEY)).toContain('"trackId":"b"');

    const second = setup(storage);
    expect(second.engine.getSnapshot()).toMatchObject({
      playing: false,
      time: 12.5,
      track: { id: 'b' },
      queue: { context: { label: 'Night Side' } },
    });
    second.engine.stop();
    expect(storage.getItem(PLAYER_STORAGE_KEY)).toBeNull();
  });

  it('ignores a corrupt saved queue', () => {
    const storage = memoryStorage();
    storage.setItem(PLAYER_STORAGE_KEY, '{not json');
    expect(setup(storage).engine.getSnapshot().track).toBeNull();
  });
});
