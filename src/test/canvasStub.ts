import { vi } from 'vitest';

/**
 * A 2D context that records what is drawn. jsdom has no canvas, and a game's picture is exactly
 * its state, so the calls made between two `clearRect`s are what a frame looked like.
 */
export interface RecordingContext {
  context: CanvasRenderingContext2D;
  /** The calls (and property writes) of every frame, split at `clearRect`. */
  frames: string[][];
  /** The last complete or partial frame, as one string. */
  lastFrame(): string;
}

export function createRecordingContext(): RecordingContext {
  const frames: string[][] = [];
  const record = (entry: string) => {
    if (!frames.length) frames.push([]);
    frames[frames.length - 1]!.push(entry);
  };
  const round = (value: unknown) =>
    typeof value === 'number' ? String(Math.round(value * 1e6) / 1e6) : String(value);

  const handler: ProxyHandler<object> = {
    get(_target, prop) {
      if (typeof prop === 'symbol') return undefined;
      if (prop === 'canvas') return null;
      return (...args: unknown[]) => {
        if (prop === 'clearRect') frames.push([]);
        record(`${prop}(${args.map(round).join(',')})`);
        // Gradients are objects with `addColorStop`.
        if (prop.startsWith('create')) return { addColorStop: () => undefined };
        return undefined;
      };
    },
    set(_target, prop, value) {
      if (typeof prop === 'string') record(`${prop}=${round(value)}`);
      return true;
    },
  };

  const context = new Proxy({}, handler) as unknown as CanvasRenderingContext2D;
  return {
    context,
    frames,
    lastFrame: () => (frames.at(-1) ?? []).join('\n'),
  };
}

/** Make every canvas hand out `context`, and report `width` x `height` as its laid-out size. */
export function stubCanvas(context: CanvasRenderingContext2D, size = { width: 800, height: 600 }) {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => context);
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(size.width);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(size.height);
}
