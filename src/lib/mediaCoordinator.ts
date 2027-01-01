/**
 * One player at a time, app-wide, and the browser's Media Session (lock screen, hardware keys) for
 * whichever one is active. A player activates when it starts; the coordinator pauses the one before
 * it. A player that keeps a queue (the public mini-player) stays active while paused, so the lock
 * screen can resume it; one-shot players deactivate on pause.
 */

export interface MediaCoordinatorControls {
  play: () => void | Promise<void>;
  pause: () => void;
  /** Optional transport: each one present becomes a Media Session action handler. */
  nexttrack?: () => void;
  previoustrack?: () => void;
  /** Seconds from the start of the track. */
  seekto?: (time: number) => void;
  /** Relative seeks; `offset` is the browser's suggestion in seconds, when it gives one. */
  seekbackward?: (offset?: number) => void;
  seekforward?: (offset?: number) => void;
  stop?: () => void;
}

export interface MediaCoordinatorArtwork {
  src: string;
  sizes?: string;
  type?: string;
}

export interface MediaCoordinatorMetadata {
  title: string;
  artist?: string;
  album?: string;
  artwork?: MediaCoordinatorArtwork[];
}

export interface MediaCoordinatorPosition {
  duration: number;
  position: number;
  playbackRate?: number;
}

export interface MediaCoordinator {
  activate(
    id: string,
    controls: MediaCoordinatorControls,
    metadata?: MediaCoordinatorMetadata,
  ): void;
  deactivate(id: string): void;
  getActiveId(): string | undefined;
  /** Pauses whichever player is active, for a link that starts sound somewhere else. */
  pauseActive(): void;
  /** Lock-screen play/pause state for the active id; ignored for any other id. */
  setPlaybackState(id: string, state: 'playing' | 'paused'): void;
  /** New track details for the active id (the queue moved on while paused). */
  setMetadata(id: string, metadata: MediaCoordinatorMetadata): void;
  /** Lock-screen progress for the active id. Invalid values clear it instead of throwing. */
  setPositionState(id: string, position: MediaCoordinatorPosition | null): void;
}

type TransportAction = Exclude<keyof MediaCoordinatorControls, 'play' | 'pause'>;
const TRANSPORT_ACTIONS: readonly TransportAction[] = [
  'nexttrack',
  'previoustrack',
  'seekto',
  'seekbackward',
  'seekforward',
  'stop',
];

function hasMediaSession(): boolean {
  return typeof navigator !== 'undefined' && 'mediaSession' in navigator;
}

/** Browsers throw for an action they do not support (older Safari: `stop`, `seekto`). */
function setHandler(action: MediaSessionAction, handler: MediaSessionActionHandler | null): void {
  try {
    navigator.mediaSession.setActionHandler(action, handler);
  } catch {
    // Unsupported action: the hardware key simply does nothing.
  }
}

function transportHandler(
  action: TransportAction,
  controls: MediaCoordinatorControls,
): MediaSessionActionHandler | null {
  switch (action) {
    case 'seekto': {
      const seek = controls.seekto;
      return seek
        ? (details) => {
            if (typeof details.seekTime === 'number') seek(details.seekTime);
          }
        : null;
    }
    case 'seekbackward':
    case 'seekforward': {
      const seek = controls[action];
      return seek ? (details) => seek(details.seekOffset ?? undefined) : null;
    }
    default: {
      const run = controls[action];
      return run ? () => run() : null;
    }
  }
}

function applyMetadata(metadata: MediaCoordinatorMetadata): void {
  if (typeof MediaMetadata === 'undefined') return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: metadata.title,
    artist: metadata.artist,
    album: metadata.album,
    ...(metadata.artwork ? { artwork: metadata.artwork } : {}),
  });
}

export function createMediaCoordinator(): MediaCoordinator {
  let activeId: string | undefined;
  let activeControls: MediaCoordinatorControls | undefined;

  function updateSessionForActivate(
    controls: MediaCoordinatorControls,
    metadata?: MediaCoordinatorMetadata,
  ) {
    if (!hasMediaSession()) return;
    const session = navigator.mediaSession;

    if (metadata) applyMetadata(metadata);
    session.playbackState = 'playing';
    setHandler('play', () => {
      void controls.play();
    });
    setHandler('pause', () => {
      controls.pause();
    });
    // Every transport action is set or cleared, so a player without Next never inherits the
    // previous player's handler.
    for (const action of TRANSPORT_ACTIONS) setHandler(action, transportHandler(action, controls));
  }

  function clearSession() {
    if (!hasMediaSession()) return;
    const session = navigator.mediaSession;

    session.playbackState = 'none';
    setHandler('play', null);
    setHandler('pause', null);
    for (const action of TRANSPORT_ACTIONS) setHandler(action, null);
    session.metadata = null;
    try {
      session.setPositionState?.();
    } catch {
      // Nothing to clear.
    }
  }

  return {
    activate(id, controls, metadata) {
      if (id === activeId) {
        activeControls = controls;
        updateSessionForActivate(controls, metadata);
        return;
      }

      const previousControls = activeControls;
      activeId = id;
      activeControls = controls;
      updateSessionForActivate(controls, metadata);
      previousControls?.pause();
    },
    deactivate(id) {
      if (id !== activeId) return;
      activeId = undefined;
      activeControls = undefined;
      clearSession();
    },
    getActiveId() {
      return activeId;
    },
    pauseActive() {
      activeControls?.pause();
    },
    setPlaybackState(id, state) {
      if (id !== activeId || !hasMediaSession()) return;
      navigator.mediaSession.playbackState = state;
    },
    setMetadata(id, metadata) {
      if (id !== activeId || !hasMediaSession()) return;
      applyMetadata(metadata);
    },
    setPositionState(id, position) {
      if (id !== activeId || !hasMediaSession()) return;
      const session = navigator.mediaSession;
      if (typeof session.setPositionState !== 'function') return;
      try {
        if (
          position &&
          Number.isFinite(position.duration) &&
          position.duration > 0 &&
          Number.isFinite(position.position)
        ) {
          session.setPositionState({
            duration: position.duration,
            position: Math.min(Math.max(0, position.position), position.duration),
            playbackRate: position.playbackRate ?? 1,
          });
        } else {
          session.setPositionState();
        }
      } catch {
        // A browser that rejects the values keeps its previous position.
      }
    },
  };
}
