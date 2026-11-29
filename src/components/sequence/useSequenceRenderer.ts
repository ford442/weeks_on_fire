import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

import { CanvasStage } from '../../lib/canvasStage';
import { shouldAnimate } from '../../lib/webgl/loop';
import { createInThreadHost } from '../../sequences/render/inThreadHost';
import { FrameStatsWindow, type StatsSummary } from '../../sequences/render/stats';
import {
  canRenderInWorker,
  createWorkerHost,
  markWorkerUnavailable,
} from '../../sequences/render/workerHost';

import type { SequenceRecord } from '../../data/sequences';
import type { PlaybackClock } from '../../lib/playbackClock';
import type {
  RendererCallbacks,
  RendererHost,
  RendererInfo,
  RendererMode,
} from '../../sequences/render/host';
import type { TakeBridge } from './takeBridge';

/** `auto` draws in the render worker where the browser can; `main` forces the in-thread path. */
export type RendererPreference = 'auto' | 'worker' | 'main';

function preferredMode(preference: RendererPreference): RendererMode {
  return preference !== 'main' && canRenderInWorker() ? 'worker' : 'main';
}

function createPlayerCanvas(title: string, mode: RendererMode): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.className = 'block h-full w-full';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', `${title} 3D sequence`);
  canvas.dataset.renderer = mode;
  return canvas;
}

interface UseSequenceRendererOptions {
  /** The element the renderer's `<canvas>` is created in. */
  stageRef: RefObject<HTMLDivElement | null>;
  sequence: SequenceRecord;
  /** The film clock. The player owns it; the renderer reads it on every frame. */
  clock: PlaybackClock;
  /** Keep the drawing buffer so a frame can be read back (`?capture=1`). */
  capture: boolean;
  renderer: RendererPreference;
  /** `?stats=1`. Read by the frame loop, so turning the overlay on does not restart the renderer. */
  stats: boolean;
  /** A take is being prepared, recorded or saved: draw in-thread, never pause offscreen. */
  recording: boolean;
  bridge: TakeBridge;
  /** Film time as the transport shows it (about every 80 ms while playing). */
  setUiTime: (timeSec: number) => void;
  /** A non-looping film reached its end and stopped itself. */
  onEnded: () => void;
}

/**
 * The renderer's lifecycle for one film: one `<canvas>` per renderer (a canvas handed to a worker
 * can never be drawn on here again), the host that draws (render worker, or in-thread), and the
 * `CanvasStage` that sizes it, pauses it for a hidden tab or an offscreen film, and runs the loop.
 *
 * The film clock stays with the player; this hook freezes it while nothing can be drawn (hidden,
 * offscreen, lost context) so the film does not jump ahead when drawing resumes.
 */
export function useSequenceRenderer({
  stageRef,
  sequence,
  clock,
  capture,
  renderer,
  stats,
  recording,
  bridge,
  setUiTime,
  onEnded,
}: UseSequenceRendererOptions) {
  const { takeRef, onEndRef, sizeRef } = bridge;
  const lastUiRef = useRef(0);
  const lastStatsUiRef = useRef(0);
  const wakeRef = useRef<(() => void) | null>(null);
  // The next frame does not follow the last one (seek, restart): tell the renderer.
  const jumpRef = useRef(true);
  const statsWindowRef = useRef(new FrameStatsWindow());
  const statsRef = useRef(stats);
  const recordingRef = useRef(recording);
  const stageHandleRef = useRef<CanvasStage | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onEndedRef = useRef(onEnded);
  const setUiTimeRef = useRef(setUiTime);

  const [unsupported, setUnsupported] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  // Why the renderer failed, if it did, and what it reported once it was up.
  const [failure, setFailure] = useState<string | null>(null);
  const [info, setInfo] = useState<RendererInfo | null>(null);
  const [summary, setSummary] = useState<StatsSummary | null>(null);
  // The film (and capture setting) whose worker failed, so this player draws it in-thread.
  const [fellBackFor, setFellBackFor] = useState<string | null>(null);
  // The renderer session whose context is up, so a take starts only on the canvas it records.
  const [readyFor, setReadyFor] = useState<string | null>(null);

  const duration = sequence.durationSec;
  // A take records the in-thread canvas with a preserved drawing buffer: what MediaRecorder reads
  // is then the canvas the context draws into, on every engine (a transferred canvas is not).
  const preserveBuffer = capture || recording;
  const sessionKey = `${sequence.id}|${preserveBuffer ? 'capture' : 'play'}`;
  const mode: RendererMode =
    recording || fellBackFor === sessionKey ? 'main' : preferredMode(renderer);
  const rendererKey = `${sessionKey}|${mode}`;

  /** Draw one frame now (a seek, a resume, a changed size) if the film is paused. */
  const wake = useCallback(() => wakeRef.current?.(), []);
  /** The next frame is a seek or restart, not a continuation. */
  const markJump = useCallback(() => {
    jumpRef.current = true;
  }, []);

  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  useEffect(() => {
    onEndedRef.current = onEnded;
    setUiTimeRef.current = setUiTime;
  }, [onEnded, setUiTime]);

  // Recording keeps the loop alive offscreen: a take that stops with the picture is shorter than
  // the film. The stage re-reads its pause conditions when that changes.
  useEffect(() => {
    recordingRef.current = recording;
    stageHandleRef.current?.evaluate();
  }, [recording]);

  // A new film starts a new UI throttle and a jump.
  useEffect(() => {
    lastUiRef.current = 0;
    jumpRef.current = true;
  }, [clock, duration, sequence.id]);

  useEffect(() => {
    const stageElement = stageRef.current;
    if (!stageElement) return;

    const canvas = createPlayerCanvas(sequence.title, mode);
    stageElement.replaceChildren(canvas);
    canvasRef.current = canvas;
    setReadyFor(null);
    setUnsupported(false);
    setContextLost(false);
    setFailure(null);
    setInfo(null);
    setSummary(null);
    statsWindowRef.current.clear();

    // The host owns the drawing buffer (a worker's canvas cannot be written from here), so the
    // stage only measures. The buffer keeps following the layout size rounded like `clientWidth`
    // (not the snapped device-pixel box): the film's frame fixtures were captured at that size, and
    // a 1px-line film changes brightness with the buffer.
    const stage = new CanvasStage(canvas, { applyBacking: false, devicePixelBox: false });
    stageHandleRef.current = stage;

    let host: RendererHost | null = null;
    let disposed = false;
    let failed = false;
    let lost = false;
    let lastTimeSec = -1;

    // The film clock is held while nothing can be drawn (hidden or offscreen, lost context) so it
    // does not jump ahead when drawing resumes.
    const syncClockHold = (now: number) => {
      if (stage.suspended || lost) clock.freeze(now);
      else clock.thaw(now);
      // A take pauses with the picture, so it stays as long as the film.
      takeRef.current?.setPaused(!clock.playing || clock.isFrozen);
    };

    const draw = (now: number) => {
      if (!host || failed || lost) return;
      const { dpr, width, height } = sizeRef.current ?? stage.size;
      host.resize(width, height, dpr);
      const { timeSec, ended } = clock.tick(now);
      if (ended) onEndedRef.current();
      // Seeks, restarts and loop wraps are jumps; everything else follows the previous frame.
      const continuous = !jumpRef.current && timeSec >= lastTimeSec;
      jumpRef.current = false;
      lastTimeSec = timeSec;
      host.frame(timeSec, continuous);
      // A take closes after its last frame is drawn, and otherwise pauses with the picture.
      if (ended && onEndRef.current) onEndRef.current();
      else takeRef.current?.setPaused(!clock.playing || clock.isFrozen);
      if (now - lastUiRef.current > 80) {
        lastUiRef.current = now;
        setUiTimeRef.current(timeSec);
      }
      if (statsRef.current && now - lastStatsUiRef.current > 250) {
        lastStatsUiRef.current = now;
        setSummary(statsWindowRef.current.summary());
      }
    };

    // The loop only keeps ticking while playing and visible. Paused players draw single frames
    // on demand (seek, resize, resume) through `wake`.
    const wake = () => {
      if (host && !failed && !lost) stage.request();
    };

    const callbacks: RendererCallbacks = {
      onReady(ready) {
        if (disposed) return;
        canvas.dataset.gl = ready.kind;
        canvas.dataset.preserveDrawingBuffer = String(ready.preserveDrawingBuffer);
        if (ready.renderer) canvas.dataset.glRenderer = ready.renderer;
        canvas.dataset.kernel = ready.kernel;
        setInfo(ready);
        setReadyFor(rendererKey);
      },
      onFailure(reported) {
        if (disposed) return;
        failed = true;
        if (reported.recoverable) {
          console.warn(
            `SequencePlayer: the render worker could not draw "${sequence.id}"; drawing in-thread.`,
            reported.reason ?? '',
          );
          // No context in the worker (or no worker): later players skip it.
          if (reported.kind === 'none') markWorkerUnavailable();
          setFellBackFor(sessionKey);
          return;
        }
        canvas.dataset.gl = reported.kind;
        setFailure(reported.reason);
        setUnsupported(true);
      },
      onContextLost() {
        if (disposed) return;
        lost = true;
        syncClockHold(performance.now());
        setContextLost(true);
      },
      onContextRestored() {
        if (disposed) return;
        lost = false;
        jumpRef.current = true;
        syncClockHold(performance.now());
        setContextLost(false);
        wake();
      },
      onFrame(frameStats) {
        // Capture loads publish which moment is on screen, so a reader can wait for its frame.
        if (preserveBuffer) canvas.dataset.frameTime = String(frameStats.timeSec);
        statsWindowRef.current.push(frameStats, performance.now());
      },
    };

    const options = {
      source: { id: sequence.id, graph: sequence.graph },
      durationSec: duration,
      capture: preserveBuffer,
    };
    const { dpr, width, height } = stage.size;
    host =
      mode === 'worker'
        ? createWorkerHost(canvas, { ...options, dpr, width, height }, callbacks)
        : createInThreadHost(canvas, options, callbacks);

    wakeRef.current = wake;
    stage.start({
      draw: ({ now }) => draw(now),
      animate: () =>
        !failed &&
        shouldAnimate({
          playing: clock.playing,
          documentHidden: stage.suspended,
          contextLost: lost,
        }),
      pauseOffscreen: () => !recordingRef.current,
      onSuspendChange: () => syncClockHold(performance.now()),
    });
    syncClockHold(performance.now());

    return () => {
      disposed = true;
      wakeRef.current = null;
      stage.dispose();
      if (stageHandleRef.current === stage) stageHandleRef.current = null;
      host?.dispose();
      host = null;
      canvas.remove();
      if (canvasRef.current === canvas) canvasRef.current = null;
    };
  }, [
    clock,
    duration,
    mode,
    onEndRef,
    preserveBuffer,
    rendererKey,
    sequence,
    sessionKey,
    sizeRef,
    stageRef,
    takeRef,
  ]);

  return {
    mode,
    rendererKey,
    canvasRef,
    /** True once this renderer's context is up (a take starts only on the canvas it records). */
    ready: readyFor === rendererKey,
    unsupported,
    contextLost,
    failure,
    info,
    summary,
    wake,
    markJump,
  };
}
