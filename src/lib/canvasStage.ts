import { FixedStepper } from './fixedStep';

/**
 * One canvas stage for every canvas in the app: the drawing-buffer size (DPR-capped, from a
 * `ResizeObserver`), a watcher for display-density changes (dragging the window to another screen,
 * browser zoom), pauses for a hidden tab and for a canvas scrolled out of view, the reduced-motion
 * preference, and a frame loop that can run a fixed 60 Hz step.
 *
 * The stage knows nothing about what is drawn. The public games draw 2D into a fixed logical size;
 * `SequencePlayer` follows the element and hands the size to a WebGL renderer (possibly in a
 * worker, which owns the canvas, so it sets `applyBacking: false`).
 */

/** The cap on device-pixel ratio: past 2x the extra pixels cost fill rate and show nothing. */
export const MAX_DPR = 2;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** True when the visitor asked for less motion. Without `matchMedia` nothing moves either. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(REDUCED_MOTION_QUERY).matches
    : true;
}

export interface StageSize {
  /** The logical size drawing code works in (CSS px, or the fixed logical size). */
  cssWidth: number;
  cssHeight: number;
  /** Device pixels per logical px, capped at `maxDpr`. */
  dpr: number;
  /** Drawing-buffer size in device pixels. */
  width: number;
  height: number;
}

/**
 * The drawing-buffer size for a logical box. `devicePixels` is what the browser reports through
 * `devicePixelContentBoxSize`: it is the exact device-pixel box, so a fractional ratio (125%, 150%)
 * does not blur from rounding. It is used only while the real ratio is under the cap.
 */
export function backingSizeFor(
  css: { width: number; height: number },
  devicePixelRatio: number,
  maxDpr: number = MAX_DPR,
  devicePixels?: { width: number; height: number } | null,
): StageSize {
  const ratio = devicePixelRatio > 0 ? devicePixelRatio : 1;
  const dpr = Math.min(ratio, maxDpr);
  const exact =
    devicePixels && ratio <= maxDpr && devicePixels.width > 0 && devicePixels.height > 0;
  return {
    cssWidth: css.width,
    cssHeight: css.height,
    dpr,
    width: Math.max(1, exact ? Math.round(devicePixels.width) : Math.floor(css.width * dpr)),
    height: Math.max(1, exact ? Math.round(devicePixels.height) : Math.floor(css.height * dpr)),
  };
}

export interface StageConfig {
  /**
   * Draw at this fixed logical size and let CSS scale the element (the games). Omit to follow the
   * element's own size.
   */
  logicalSize?: { width: number; height: number };
  /**
   * Write `canvas.width` / `canvas.height` when the size changes. Turn off when something else
   * owns the drawing buffer (a canvas transferred to a worker).
   */
  applyBacking?: boolean;
  maxDpr?: number;
  /**
   * Size the buffer from the browser's `devicePixelContentBoxSize` where it reports one: the exact
   * device-pixel box, which a fractional layout (211.5 css px) snaps down (211) and a fractional
   * ratio does not blur. Default true. Off, the buffer follows the layout size rounded the way
   * `clientWidth` rounds it (212), which is what a player's frame fixtures were captured at.
   */
  devicePixelBox?: boolean;
}

export interface StageFrame {
  size: StageSize;
  /** The `requestAnimationFrame` timestamp (ms). */
  now: number;
  /** Fixed steps run just before this draw (0 when the display is faster than 60 Hz). */
  steps: number;
}

export interface StageHandlers {
  /** One fixed 60 Hz step. Omit for loops that run off their own clock. */
  step?: () => void;
  /** Draw the current state. Runs once per animation frame, after any steps. */
  draw: (frame: StageFrame) => void;
  /** Keep the loop going after this frame? Default true. A frame is still drawn on `request()`. */
  animate?: () => boolean;
  /**
   * May the loop stop while the canvas is scrolled out of view? Read live; default true. Return
   * false while a take is being recorded.
   */
  pauseOffscreen?: () => boolean;
  /** The size changed (the buffer is already resized). The stage redraws afterwards. */
  onResize?: (size: StageSize) => void;
  /** The loop was suspended (tab hidden, canvas offscreen) or resumed. */
  onSuspendChange?: (suspended: boolean) => void;
  onReducedMotionChange?: (reduced: boolean) => void;
}

function sameSize(a: StageSize, b: StageSize): boolean {
  return (
    a.cssWidth === b.cssWidth &&
    a.cssHeight === b.cssHeight &&
    a.dpr === b.dpr &&
    a.width === b.width &&
    a.height === b.height
  );
}

export class CanvasStage {
  readonly canvas: HTMLCanvasElement;
  private readonly config: StageConfig;
  private handlers: StageHandlers | null = null;
  private readonly stepper = new FixedStepper();

  private current: StageSize;
  private cssBox: { width: number; height: number } | null = null;
  private devicePixels: { width: number; height: number } | null = null;

  private raf = 0;
  private started = false;
  private disposed = false;
  private onscreen = true;
  private suspendedNow = false;
  private reduced: boolean;

  private resizeObserver: ResizeObserver | null = null;
  private intersectionObserver: IntersectionObserver | null = null;
  private densityQuery: MediaQueryList | null = null;
  private motionQuery: MediaQueryList | null = null;

  constructor(canvas: HTMLCanvasElement, config: StageConfig = {}) {
    this.canvas = canvas;
    this.config = config;
    this.reduced = prefersReducedMotion();
    this.current = this.measure();
    this.applyBacking(this.current);
  }

  get size(): StageSize {
    return this.current;
  }

  get reducedMotion(): boolean {
    return this.reduced;
  }

  /** True while the loop may not run: the tab is hidden, or the canvas is offscreen and may stop. */
  get suspended(): boolean {
    return this.suspendedNow;
  }

  /** True while a frame is queued, that is, the loop is running or a redraw is on its way. */
  get running(): boolean {
    return this.raf !== 0;
  }

  /** Attaches the handlers and the observers, and asks for the first frame. */
  start(handlers: StageHandlers): void {
    if (this.started || this.disposed) return;
    this.started = true;
    this.handlers = handlers;

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(this.onObserved);
      try {
        if (this.config.devicePixelBox === false) throw new Error('content box only');
        this.resizeObserver.observe(this.canvas, { box: 'device-pixel-content-box' });
      } catch {
        // No device-pixel box (or none wanted): the content box and `devicePixelRatio` do.
        this.resizeObserver.observe(this.canvas);
      }
    } else {
      window.addEventListener('resize', this.onWindowResize);
    }

    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(this.onIntersect);
      this.intersectionObserver.observe(this.canvas);
    }

    document.addEventListener('visibilitychange', this.evaluate);
    this.watchDensity();
    if (typeof window.matchMedia === 'function') {
      this.motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);
      this.motionQuery.addEventListener('change', this.onMotion);
    }

    this.suspendedNow = this.shouldSuspend();
    if (!this.suspendedNow) this.request();
  }

  /** Something changed: make sure a frame is drawn, and that the loop runs while `animate()` says so. */
  request(): void {
    if (!this.started || this.disposed || this.raf !== 0 || this.suspendedNow) return;
    this.raf = requestAnimationFrame(this.frame);
  }

  /** Draws right now, without stepping, even while suspended (a still image, a test, a seek). */
  redraw(): void {
    if (!this.started || this.disposed || !this.handlers) return;
    this.handlers.draw({ size: this.current, now: performance.now(), steps: 0 });
  }

  /** Re-read the pause conditions, after `pauseOffscreen()` or the tab state changed. */
  evaluate = (): void => {
    if (!this.started || this.disposed) return;
    const next = this.shouldSuspend();
    if (next === this.suspendedNow) return;
    this.suspendedNow = next;
    if (next) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.stepper.reset();
    }
    this.handlers?.onSuspendChange?.(next);
    if (!next) this.request();
  };

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    window.removeEventListener('resize', this.onWindowResize);
    document.removeEventListener('visibilitychange', this.evaluate);
    this.densityQuery?.removeEventListener('change', this.onDensity);
    this.motionQuery?.removeEventListener('change', this.onMotion);
  }

  private shouldSuspend(): boolean {
    const mayStop = this.handlers?.pauseOffscreen?.() ?? true;
    return document.hidden || (!this.onscreen && mayStop);
  }

  private readonly frame = (now: number): void => {
    this.raf = 0;
    const handlers = this.handlers;
    if (this.disposed || !handlers) return;
    let steps = 0;
    if (handlers.step) {
      steps = this.stepper.advance(now);
      for (let i = 0; i < steps; i += 1) handlers.step();
    }
    handlers.draw({ size: this.current, now, steps });
    // A handler may have disposed the stage or suspended it while drawing.
    if (this.disposed || this.suspendedNow) return;
    if (this.raf === 0 && (handlers.animate?.() ?? true)) {
      this.raf = requestAnimationFrame(this.frame);
    } else if (this.raf === 0) {
      // Stopped: the next frame starts a fresh span, so the wait is not played back as steps.
      this.stepper.reset();
    }
  };

  private measure(): StageSize {
    const maxDpr = this.config.maxDpr ?? MAX_DPR;
    const ratio = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
    const fixed = this.config.logicalSize;
    if (fixed) return backingSizeFor(fixed, ratio, maxDpr);
    if (this.config.devicePixelBox === false) {
      // `clientWidth` / `clientHeight` are the layout size rounded to whole css px.
      const box = this.cssBox ?? {
        width: this.canvas.clientWidth,
        height: this.canvas.clientHeight,
      };
      return backingSizeFor(
        { width: Math.round(box.width), height: Math.round(box.height) },
        ratio,
        maxDpr,
      );
    }
    const box = this.cssBox ?? {
      width: this.canvas.clientWidth,
      height: this.canvas.clientHeight,
    };
    return backingSizeFor(box, ratio, maxDpr, this.devicePixels);
  }

  private applyBacking(size: StageSize): void {
    if (this.config.applyBacking === false) return;
    if (this.canvas.width !== size.width) this.canvas.width = size.width;
    if (this.canvas.height !== size.height) this.canvas.height = size.height;
  }

  /** Adopt a new size. Writing the buffer clears a 2D canvas, so only a real change does it. */
  private remeasure(): void {
    const next = this.measure();
    if (sameSize(next, this.current)) return;
    this.current = next;
    this.applyBacking(next);
    this.handlers?.onResize?.(next);
    this.request();
  }

  private readonly onObserved = (entries: ResizeObserverEntry[]): void => {
    const entry = entries[entries.length - 1];
    if (!entry) return;
    const content = entry.contentBoxSize?.[0];
    const device = entry.devicePixelContentBoxSize?.[0];
    this.cssBox = content
      ? { width: content.inlineSize, height: content.blockSize }
      : { width: entry.contentRect.width, height: entry.contentRect.height };
    this.devicePixels = device ? { width: device.inlineSize, height: device.blockSize } : null;
    this.remeasure();
  };

  private readonly onWindowResize = (): void => {
    this.cssBox = null;
    this.remeasure();
  };

  private readonly onIntersect = (entries: IntersectionObserverEntry[]): void => {
    const entry = entries[entries.length - 1];
    if (!entry) return;
    this.onscreen = entry.isIntersecting;
    this.evaluate();
  };

  /** `matchMedia('(resolution: Ndppx)')` flips when the ratio leaves N, so it is re-armed each time. */
  private watchDensity(): void {
    if (typeof window.matchMedia !== 'function') return;
    this.densityQuery?.removeEventListener('change', this.onDensity);
    this.densityQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    this.densityQuery.addEventListener('change', this.onDensity);
  }

  private readonly onDensity = (): void => {
    this.devicePixels = null;
    this.remeasure();
    this.watchDensity();
  };

  private readonly onMotion = (): void => {
    this.reduced = prefersReducedMotion();
    this.handlers?.onReducedMotionChange?.(this.reduced);
    this.request();
  };
}
