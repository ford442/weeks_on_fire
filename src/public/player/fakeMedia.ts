/**
 * A stand-in `HTMLMediaElement` for player tests: jsdom has no media pipeline (its `play()` throws),
 * so this keeps just the state and events the engine reads.
 */
export class FakeMedia extends EventTarget {
  preload = 'none';
  currentTime = 0;
  duration = Number.NaN;
  paused = true;
  ended = false;
  playbackRate = 1;
  /** Every play() call, for asserting hand-offs. */
  plays = 0;
  /** Make the next play() reject like a browser without a user gesture. */
  rejectNext: string | undefined;
  private readonly attributes = new Map<string, string>();

  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }
  hasAttribute(name: string): boolean {
    return this.attributes.has(name);
  }
  setAttribute(name: string, value: string): void {
    this.attributes.set(name, value);
    if (name === 'src') this.load();
  }
  removeAttribute(name: string): void {
    this.attributes.delete(name);
  }
  get src(): string {
    return this.getAttribute('src') ?? '';
  }

  load(): void {
    this.duration = Number.NaN;
    this.ended = false;
  }

  play(): Promise<void> {
    this.plays += 1;
    if (this.rejectNext) {
      const name = this.rejectNext;
      this.rejectNext = undefined;
      return Promise.reject(Object.assign(new Error(name), { name }));
    }
    if (this.paused) {
      this.paused = false;
      this.ended = false;
      this.dispatchEvent(new Event('play'));
    }
    return Promise.resolve();
  }

  pause(): void {
    if (this.paused) return;
    this.paused = true;
    this.dispatchEvent(new Event('pause'));
  }

  /** The browser read the file's header. */
  loadMetadata(duration: number): void {
    this.duration = duration;
    this.dispatchEvent(new Event('loadedmetadata'));
  }

  /** Playback reached `time`. */
  tick(time: number): void {
    this.currentTime = time;
    this.dispatchEvent(new Event('timeupdate'));
  }

  /** The track played to its end. */
  finish(): void {
    this.currentTime = this.duration;
    this.paused = true;
    this.ended = true;
    this.dispatchEvent(new Event('pause'));
    this.dispatchEvent(new Event('ended'));
  }
}

export function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => map.get(key) ?? null,
    key: (index) => [...map.keys()][index] ?? null,
    removeItem: (key) => void map.delete(key),
    setItem: (key, value) => void map.set(key, String(value)),
  };
}
