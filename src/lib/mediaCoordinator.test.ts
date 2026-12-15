import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createMediaCoordinator, type MediaCoordinator } from './mediaCoordinator';

function fixtureControls() {
  return { play: vi.fn(), pause: vi.fn() };
}

describe('media coordinator', () => {
  let coordinator: MediaCoordinator;

  beforeEach(() => {
    coordinator = createMediaCoordinator();
  });

  it('pauses the previously active id when a different id activates', () => {
    const a = fixtureControls();
    const b = fixtureControls();

    coordinator.activate('a', a);
    coordinator.activate('b', b);

    expect(a.pause).toHaveBeenCalledTimes(1);
    expect(b.pause).not.toHaveBeenCalled();
    expect(coordinator.getActiveId()).toBe('b');
  });

  it('does not pause a track when it reactivates itself', () => {
    const a = fixtureControls();

    coordinator.activate('a', a);
    coordinator.activate('a', a);

    expect(a.pause).not.toHaveBeenCalled();
    expect(coordinator.getActiveId()).toBe('a');
  });

  it('deactivating a non-active id is a no-op', () => {
    const a = fixtureControls();
    const c = fixtureControls();

    coordinator.activate('a', a);
    coordinator.deactivate('b');
    expect(coordinator.getActiveId()).toBe('a');

    coordinator.activate('c', c);
    expect(a.pause).toHaveBeenCalledTimes(1);
    expect(coordinator.getActiveId()).toBe('c');
  });

  it('tracks the active id through activate/deactivate transitions', () => {
    const a = fixtureControls();

    expect(coordinator.getActiveId()).toBeUndefined();
    coordinator.activate('a', a);
    expect(coordinator.getActiveId()).toBe('a');
    coordinator.deactivate('a');
    expect(coordinator.getActiveId()).toBeUndefined();
  });

  it('runs cleanly with no navigator.mediaSession available', () => {
    const a = fixtureControls();
    const b = fixtureControls();

    expect(() => {
      coordinator.activate('a', a);
      coordinator.activate('b', b);
      coordinator.deactivate('b');
    }).not.toThrow();
  });
});

describe('media coordinator with Media Session API', () => {
  let coordinator: MediaCoordinator;
  let setActionHandler: ReturnType<typeof vi.fn>;
  let mediaSession: {
    metadata: unknown;
    playbackState: string;
    setActionHandler: typeof setActionHandler;
    setPositionState: ReturnType<typeof vi.fn>;
  };
  /** The handler most recently set for `action` (null when cleared). */
  const handlerFor = (action: string) =>
    setActionHandler.mock.calls.filter(([name]) => name === action).at(-1)?.[1] as
      ((details?: Record<string, unknown>) => void) | null | undefined;

  beforeEach(() => {
    coordinator = createMediaCoordinator();
    setActionHandler = vi.fn();
    mediaSession = {
      metadata: null,
      playbackState: 'none',
      setActionHandler,
      setPositionState: vi.fn(),
    };

    vi.stubGlobal('navigator', { mediaSession });
    vi.stubGlobal(
      'MediaMetadata',
      class {
        title?: string;
        artist?: string;
        album?: string;
        artwork?: unknown;
        constructor(init: { title?: string; artist?: string; album?: string; artwork?: unknown }) {
          this.title = init.title;
          this.artist = init.artist;
          this.album = init.album;
          this.artwork = init.artwork;
        }
      },
    );
  });

  it('sets metadata and action handlers on activate, clears them on deactivate', () => {
    const a = fixtureControls();

    coordinator.activate('a', a, { title: 'Track A', artist: 'Weeks on Fire' });

    expect(mediaSession.playbackState).toBe('playing');
    expect(mediaSession.metadata).toMatchObject({ title: 'Track A', artist: 'Weeks on Fire' });
    expect(setActionHandler).toHaveBeenCalledWith('play', expect.any(Function));
    expect(setActionHandler).toHaveBeenCalledWith('pause', expect.any(Function));

    coordinator.deactivate('a');

    expect(mediaSession.playbackState).toBe('none');
    expect(mediaSession.metadata).toBeNull();
    expect(setActionHandler).toHaveBeenCalledWith('play', null);
    expect(setActionHandler).toHaveBeenCalledWith('pause', null);
  });

  it('wires transport handlers, and clears them when a player without them takes over', () => {
    const player = {
      ...fixtureControls(),
      nexttrack: vi.fn(),
      previoustrack: vi.fn(),
      seekto: vi.fn(),
      seekforward: vi.fn(),
    };
    coordinator.activate('player', player, {
      title: 'Daisy Bell',
      artwork: [{ src: '/art.jpg', sizes: '512x512', type: 'image/jpeg' }],
    });
    expect(mediaSession.metadata).toMatchObject({ artwork: [{ src: '/art.jpg' }] });

    handlerFor('nexttrack')?.();
    handlerFor('previoustrack')?.();
    handlerFor('seekto')?.({ seekTime: 42 });
    handlerFor('seekforward')?.({ seekOffset: 10 });
    expect(player.nexttrack).toHaveBeenCalledTimes(1);
    expect(player.previoustrack).toHaveBeenCalledTimes(1);
    expect(player.seekto).toHaveBeenCalledWith(42);
    expect(player.seekforward).toHaveBeenCalledWith(10);
    expect(handlerFor('seekbackward')).toBeNull();

    // A cutaway preview starts: the player pauses and loses its Next button on the lock screen.
    const preview = fixtureControls();
    coordinator.activate('cutaway:demo', preview, { title: 'Preview' });
    expect(player.pause).toHaveBeenCalledTimes(1);
    expect(handlerFor('nexttrack')).toBeNull();
    expect(handlerFor('seekto')).toBeNull();
  });

  it('keeps a paused player on the lock screen and ignores updates from inactive ids', () => {
    coordinator.activate('player', fixtureControls(), { title: 'A' });
    coordinator.setPlaybackState('player', 'paused');
    expect(mediaSession.playbackState).toBe('paused');
    coordinator.setMetadata('player', { title: 'B' });
    expect(mediaSession.metadata).toMatchObject({ title: 'B' });

    coordinator.setPlaybackState('other', 'playing');
    coordinator.setMetadata('other', { title: 'C' });
    coordinator.setPositionState('other', { duration: 10, position: 1 });
    expect(mediaSession.playbackState).toBe('paused');
    expect(mediaSession.metadata).toMatchObject({ title: 'B' });
    expect(mediaSession.setPositionState).not.toHaveBeenCalled();
  });

  it('clamps the position state and clears it for an unknown duration', () => {
    coordinator.activate('player', fixtureControls(), { title: 'A' });
    coordinator.setPositionState('player', { duration: 100, position: 140 });
    expect(mediaSession.setPositionState).toHaveBeenLastCalledWith({
      duration: 100,
      position: 100,
      playbackRate: 1,
    });
    coordinator.setPositionState('player', { duration: Number.NaN, position: 0 });
    expect(mediaSession.setPositionState).toHaveBeenLastCalledWith();
  });

  it('survives a browser that throws for an unsupported action', () => {
    setActionHandler.mockImplementation((action: string) => {
      if (action === 'stop') throw new TypeError('unsupported');
    });
    expect(() =>
      coordinator.activate('player', { ...fixtureControls(), stop: vi.fn() }),
    ).not.toThrow();
  });
});
