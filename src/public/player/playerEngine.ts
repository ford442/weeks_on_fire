/**
 * The public site's one audio player, outside React. It owns two `<audio>` elements (the one
 * playing and the next track, preloaded near the end of the current one so the hand-off is a swap
 * rather than a fresh request), the queue (`src/lib/playerQueue.ts`), the media coordinator
 * registration (lock screen, hardware keys, pausing for a cutaway preview) and the queue's copy in
 * `sessionStorage`. React reads it through `subscribe` / `getSnapshot` (`useSyncExternalStore`).
 */
import {
  advance,
  createQueue,
  currentId,
  cycleRepeat,
  jumpTo,
  peekNext,
  restoreQueue,
  retreat,
  setShuffle,
  type QueueContext,
  type QueueState,
  type Rng,
} from '../../lib/playerQueue';

import type {
  MediaCoordinator,
  MediaCoordinatorControls,
  MediaCoordinatorMetadata,
} from '../../lib/mediaCoordinator';

export const PLAYER_ID = 'public-player';
export const PLAYER_STORAGE_KEY = 'wof:player:v1';
/** Start fetching the next track this many seconds before the current one ends. */
export const PRELOAD_LEAD_SEC = 30;
/** Previous restarts the current track once it has played this long. */
export const RESTART_THRESHOLD_SEC = 3;
const SEEK_STEP_SEC = 10;
const SAVE_EVERY_MS = 5000;

export interface PlayerTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  /** Audio URL. */
  src: string;
  /** Square still URL (see `src/data/generated/song-artwork.ts`). */
  artwork?: string;
  /** Known length in seconds, before the audio's own metadata arrives. */
  duration?: number;
}

export interface PlayerSnapshot {
  queue: QueueState | null;
  track: PlayerTrack | null;
  playing: boolean;
  /** Waiting for audio after a play request. */
  loading: boolean;
  time: number;
  duration: number;
  /** The current track failed to load or decode. */
  error: boolean;
}

export interface PlayOptions {
  context?: QueueContext;
  shuffle?: boolean;
  /** Seconds into the first track. */
  startAt?: number;
  /** Default true. False cues the track paused (a `?t=` deep link). */
  autoplay?: boolean;
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface PlayerEngineOptions {
  /** A playable track for an id, or undefined when it has no public audio. */
  resolve: (id: string) => PlayerTrack | undefined;
  coordinator: MediaCoordinator;
  createElement?: () => HTMLMediaElement;
  /** `null` disables persistence. Default: `sessionStorage` when there is one. */
  storage?: StorageLike | null;
  /** Artwork for tracks without their own, as an absolute or site-relative URL. */
  fallbackArtwork?: string;
  rng?: Rng;
  now?: () => number;
}

const EVENTS = [
  'play',
  'playing',
  'pause',
  'waiting',
  'canplay',
  'timeupdate',
  'loadedmetadata',
  'durationchange',
  'seeked',
  'ended',
  'error',
] as const;

const EMPTY: PlayerSnapshot = {
  queue: null,
  track: null,
  playing: false,
  loading: false,
  time: 0,
  duration: 0,
  error: false,
};

function defaultStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null; // Storage blocked (privacy mode, sandboxed frame).
  }
}

function absoluteUrl(url: string): string {
  try {
    return new URL(url, globalThis.location?.href).href;
  } catch {
    return url;
  }
}

/** Detaches an element from its source and stops any download. */
function reset(element: HTMLMediaElement): void {
  if (!element.paused) element.pause();
  element.preload = 'none';
  if (element.hasAttribute('src')) {
    element.removeAttribute('src');
    element.load();
  }
}

function setSource(element: HTMLMediaElement, src: string): void {
  if (element.getAttribute('src') !== src) element.setAttribute('src', src);
}

export class PlayerEngine {
  private readonly elements: [HTMLMediaElement, HTMLMediaElement];
  private active: 0 | 1 = 0;
  /** The id the standby element holds (preloaded), if any. */
  private standbyId: string | undefined;
  private queue: QueueState | null = null;
  private snapshot: PlayerSnapshot = EMPTY;
  private readonly listeners = new Set<() => void>();
  private attached = false;
  private lastSave = 0;
  private readonly storage: StorageLike | null;
  private readonly now: () => number;
  private readonly controls: MediaCoordinatorControls;

  constructor(private readonly options: PlayerEngineOptions) {
    const create = options.createElement ?? (() => document.createElement('audio'));
    this.elements = [create(), create()];
    for (const element of this.elements) element.preload = 'none';
    this.storage = options.storage === undefined ? defaultStorage() : options.storage;
    this.now = options.now ?? (() => Date.now());
    this.controls = {
      play: () => this.play(),
      pause: () => this.pause(),
      nexttrack: () => this.next(),
      previoustrack: () => this.previous(),
      seekto: (time) => this.seek(time),
      seekbackward: (offset) => this.seek(this.snapshot.time - (offset ?? SEEK_STEP_SEC)),
      seekforward: (offset) => this.seek(this.snapshot.time + (offset ?? SEEK_STEP_SEC)),
      stop: () => {
        this.pause();
        this.seek(0);
      },
    };
    this.restore();
  }

  // ── React bindings ────────────────────────────────────────────────────────────────────────────

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): PlayerSnapshot => this.snapshot;

  /** Starts listening to the elements. Idempotent; pairs with `detach` (an effect's cleanup). */
  attach(): void {
    if (this.attached) return;
    this.attached = true;
    for (const element of this.elements) {
      for (const type of EVENTS) element.addEventListener(type, this.onEvent);
    }
    globalThis.addEventListener?.('pagehide', this.onPageHide);
  }

  /** Stops playback and listening; the queue stays in storage for the next mount. */
  detach(): void {
    if (!this.attached) return;
    this.save(true);
    for (const element of this.elements) {
      for (const type of EVENTS) element.removeEventListener(type, this.onEvent);
      if (!element.paused) element.pause();
    }
    globalThis.removeEventListener?.('pagehide', this.onPageHide);
    this.attached = false;
    this.options.coordinator.deactivate(PLAYER_ID);
    this.update({ playing: false, loading: false });
  }

  // ── Commands ──────────────────────────────────────────────────────────────────────────────────

  /** Replaces the queue with `ids`, starting at `startId`. */
  playQueue(ids: readonly string[], startId?: string, options: PlayOptions = {}): void {
    const playable = ids.filter((id) => this.options.resolve(id));
    // "Shuffle" with no chosen track starts anywhere, not always on the first one.
    const rng = this.options.rng ?? Math.random;
    const start =
      startId ?? (options.shuffle ? playable[Math.floor(rng() * playable.length)] : undefined);
    const queue = createQueue(playable, start, {
      shuffle: options.shuffle ?? false,
      repeat: this.queue?.repeat ?? 'off',
      ...(options.context ? { context: options.context } : {}),
      ...(this.options.rng ? { rng: this.options.rng } : {}),
    });
    if (!queue) return;
    this.queue = queue;
    this.load(options.autoplay ?? true, options.startAt ?? 0);
  }

  play(): void {
    const { track } = this.snapshot;
    if (!track) return;
    const element = this.activeElement;
    setSource(element, track.src);
    if (element.ended) element.currentTime = 0;
    this.update({ loading: true, error: false });
    element.play().catch((error: unknown) => {
      if (error instanceof Error && error.name === 'AbortError') return; // Replaced by a newer load.
      // NotAllowedError (no gesture yet) and friends: stay cued.
      this.update({ loading: false, playing: !element.paused });
    });
  }

  pause(): void {
    this.activeElement.pause();
  }

  toggle(): void {
    if (this.activeElement.paused) this.play();
    else this.pause();
  }

  next(): void {
    if (!this.queue) return;
    const next = advance(this.queue, { auto: false });
    if (next) {
      this.queue = next;
      this.load(!this.activeElement.paused);
      return;
    }
    // Past the end with repeat off: back to the top of the queue, paused.
    this.queue = { ...this.queue, position: 0 };
    this.pause();
    this.load(false);
  }

  previous(): void {
    if (!this.queue) return;
    const back = retreat(this.queue);
    if (this.snapshot.time > RESTART_THRESHOLD_SEC || back === this.queue) {
      this.seek(0);
      return;
    }
    this.queue = back;
    this.load(!this.activeElement.paused);
  }

  jumpTo(id: string): void {
    if (!this.queue) return;
    const queue = jumpTo(this.queue, id);
    if (queue === this.queue && currentId(queue) !== id) return;
    this.queue = queue;
    this.load(true);
  }

  seek(time: number): void {
    if (!this.snapshot.track || !Number.isFinite(time)) return;
    const duration = this.snapshot.duration;
    const clamped = Math.max(0, duration > 0 ? Math.min(time, duration) : time);
    this.activeElement.currentTime = clamped;
    this.update({ time: clamped });
    this.reportPosition();
  }

  setShuffle(shuffle: boolean): void {
    if (!this.queue) return;
    this.queue = setShuffle(this.queue, shuffle, this.options.rng);
    this.queueChanged();
  }

  cycleRepeat(): void {
    if (!this.queue) return;
    this.queue = cycleRepeat(this.queue);
    this.queueChanged();
  }

  /** Empties the queue and closes the player. */
  stop(): void {
    for (const element of this.elements) reset(element);
    this.standbyId = undefined;
    this.queue = null;
    this.options.coordinator.deactivate(PLAYER_ID);
    try {
      this.storage?.removeItem(PLAYER_STORAGE_KEY);
    } catch {
      // Storage refused: nothing to clear.
    }
    this.snapshot = EMPTY;
    this.emit();
  }

  // ── Internals ─────────────────────────────────────────────────────────────────────────────────

  private get activeElement(): HTMLMediaElement {
    return this.elements[this.active];
  }

  private get standbyElement(): HTMLMediaElement {
    return this.elements[this.active === 0 ? 1 : 0];
  }

  /** Points the player at the queue's current track. */
  private load(autoplay: boolean, startAt = 0): void {
    const id = this.queue ? currentId(this.queue) : undefined;
    const track = id ? this.options.resolve(id) : undefined;
    if (!track) {
      this.stop();
      return;
    }

    const previous = this.activeElement;
    if (this.standbyId === track.id && previous.getAttribute('src') !== track.src) {
      // The next track is already buffered in the standby element: swap roles.
      this.active = this.active === 0 ? 1 : 0;
      reset(previous);
    } else {
      reset(this.standbyElement);
    }
    this.standbyId = undefined;

    const element = this.activeElement;
    setSource(element, track.src);
    element.currentTime = startAt;
    this.update({
      track,
      queue: this.queue,
      time: startAt,
      duration:
        Number.isFinite(element.duration) && element.duration > 0
          ? element.duration
          : (track.duration ?? 0),
      error: false,
      loading: false,
      playing: !element.paused,
    });
    this.options.coordinator.setMetadata(PLAYER_ID, this.metadata(track));
    this.save(true);
    if (autoplay) this.play();
  }

  private queueChanged(): void {
    // The preloaded track may no longer be next.
    if (this.standbyId && this.queue && peekNext(this.queue) !== this.standbyId) {
      reset(this.standbyElement);
      this.standbyId = undefined;
    }
    this.update({ queue: this.queue });
    this.save(true);
  }

  private preloadNext(): void {
    if (!this.queue || !this.snapshot.track) return;
    const nextId = peekNext(this.queue);
    if (!nextId || nextId === this.snapshot.track.id || nextId === this.standbyId) return;
    const next = this.options.resolve(nextId);
    if (!next) return;
    const standby = this.standbyElement;
    standby.preload = 'auto';
    setSource(standby, next.src);
    this.standbyId = nextId;
  }

  private onEnded(): void {
    if (!this.queue) return;
    const next = advance(this.queue, { auto: true });
    if (!next) {
      // The queue ran out: stay on the last track, paused at its end.
      this.update({ playing: false, loading: false });
      this.options.coordinator.setPlaybackState(PLAYER_ID, 'paused');
      this.save(true);
      return;
    }
    this.queue = next;
    this.load(true);
  }

  private readonly onEvent = (event: Event): void => {
    const element = event.currentTarget as HTMLMediaElement;
    if (element !== this.activeElement) {
      if (event.type === 'error') this.standbyId = undefined; // A broken preload: load it fresh later.
      return;
    }
    const coordinator = this.options.coordinator;
    switch (event.type) {
      case 'play': {
        const track = this.snapshot.track;
        this.update({ playing: true, error: false });
        if (track) coordinator.activate(PLAYER_ID, this.controls, this.metadata(track));
        this.reportPosition();
        break;
      }
      case 'playing':
      case 'canplay':
        this.update({ loading: false });
        break;
      case 'waiting':
        if (!element.paused) this.update({ loading: true });
        break;
      case 'pause':
        this.update({ playing: false, loading: false });
        coordinator.setPlaybackState(PLAYER_ID, 'paused');
        this.reportPosition();
        this.save(true);
        break;
      case 'timeupdate': {
        const time = element.currentTime;
        this.update({ time });
        const duration = this.snapshot.duration;
        if (!element.paused && duration > 0 && duration - time < PRELOAD_LEAD_SEC)
          this.preloadNext();
        this.save(false);
        break;
      }
      case 'loadedmetadata':
      case 'durationchange':
        if (Number.isFinite(element.duration) && element.duration > 0) {
          this.update({ duration: element.duration });
          this.reportPosition();
        }
        break;
      case 'seeked':
        this.reportPosition();
        break;
      case 'ended':
        this.onEnded();
        break;
      case 'error':
        this.update({ error: true, loading: false, playing: false });
        break;
    }
  };

  private readonly onPageHide = (): void => this.save(true);

  private metadata(track: PlayerTrack): MediaCoordinatorMetadata {
    const art = track.artwork ?? this.options.fallbackArtwork;
    return {
      title: track.title,
      artist: track.artist,
      ...(track.album ? { album: track.album } : {}),
      ...(art
        ? {
            artwork: [
              track.artwork
                ? { src: absoluteUrl(art), sizes: '512x512', type: 'image/jpeg' }
                : { src: absoluteUrl(art) },
            ],
          }
        : {}),
    };
  }

  private reportPosition(): void {
    const { duration, time } = this.snapshot;
    this.options.coordinator.setPositionState(PLAYER_ID, {
      duration,
      position: time,
      playbackRate: this.activeElement.playbackRate || 1,
    });
  }

  private update(patch: Partial<PlayerSnapshot>): void {
    let changed = false;
    for (const key of Object.keys(patch) as (keyof PlayerSnapshot)[]) {
      if (patch[key] !== this.snapshot[key]) changed = true;
    }
    if (!changed) return;
    this.snapshot = { ...this.snapshot, ...patch };
    this.emit();
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }

  private save(force: boolean): void {
    if (!this.storage || !this.queue) return;
    const now = this.now();
    if (!force && now - this.lastSave < SAVE_EVERY_MS) return;
    this.lastSave = now;
    try {
      this.storage.setItem(
        PLAYER_STORAGE_KEY,
        JSON.stringify({
          queue: this.queue,
          trackId: currentId(this.queue),
          time: this.snapshot.time,
        }),
      );
    } catch {
      // Quota or privacy mode: the queue just won't survive a reload.
    }
  }

  /** Brings back this tab's queue, cued (never playing: a reload is not a gesture). */
  private restore(): void {
    let raw: unknown;
    try {
      const text = this.storage?.getItem(PLAYER_STORAGE_KEY);
      raw = text ? (JSON.parse(text) as unknown) : undefined;
    } catch {
      return;
    }
    if (typeof raw !== 'object' || raw === null) return;
    const saved = raw as { queue?: unknown; trackId?: unknown; time?: unknown };
    const queue = restoreQueue(saved.queue, (id) => Boolean(this.options.resolve(id)));
    if (!queue) return;
    this.queue = queue;
    const sameTrack = currentId(queue) === saved.trackId;
    const time = sameTrack && typeof saved.time === 'number' && saved.time > 0 ? saved.time : 0;
    this.load(false, time);
  }
}
