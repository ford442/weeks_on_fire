import { Circle, Pause, Play, RotateCcw, Square } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useMediaCoordinator } from '../contexts/MediaSessionContext';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { PlaybackClock } from '../lib/playbackClock';
import { formatTimecode } from '../lib/timecode';

import StatsOverlay from './sequence/StatsOverlay';
import { useTakeBridge } from './sequence/takeBridge';
import { useSequenceRecording, type RecordState } from './sequence/useSequenceRecording';
import { useSequenceRenderer, type RendererPreference } from './sequence/useSequenceRenderer';
import TakeShelf from './capture/TakeShelf';

import type { SequenceRecord } from '../data/sequences';

export type { RendererPreference };

interface SequencePlayerProps {
  sequence: SequenceRecord;
  /** Keep the drawing buffer so a frame can be read back (`?capture=1`). Off for playback. */
  capture?: boolean;
  /** `?renderer=main` draws on the page's thread even where the worker would work. */
  renderer?: RendererPreference;
  /** `?stats=1`: overlay the renderer's per-frame CPU time and GL counters. */
  stats?: boolean;
  /** Film time as the transport shows it (about every 80 ms while playing, and on every seek). */
  onTimeUpdate?: (timeSec: number) => void;
  /** Jump the film clock from outside (the graph editor's keyframe strip). A new object = a new seek. */
  seekRequest?: { timeSec: number };
}

/**
 * The transport for one film: the clock, play / pause / seek / loop, the media-session hookup and
 * the layout. Drawing lives in `useSequenceRenderer` (canvas, host, shared `CanvasStage`) and
 * recording a take in `useSequenceRecording`.
 */
export default function SequencePlayer({
  sequence,
  capture = false,
  renderer = 'auto',
  stats = false,
  onTimeUpdate,
  seekRequest,
}: SequencePlayerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const reducedMotionRef = useRef(reducedMotion);
  const bridge = useTakeBridge();
  const { takeRef } = bridge;

  const [clock] = useState(
    () => new PlaybackClock({ durationSec: sequence.durationSec, playing: !reducedMotion }),
  );
  const [playing, setPlaying] = useState(!reducedMotion);
  const [loop, setLoop] = useState(true);
  const [uiTime, setUiTime] = useState(0);
  const [recordState, setRecordState] = useState<RecordState>('idle');

  const coordinator = useMediaCoordinator();
  const duration = sequence.durationSec;
  const mediaId = `sequence:${sequence.id}`;
  const recording = recordState !== 'idle';

  const handleEnded = useCallback(() => {
    setPlaying(false);
    coordinator.deactivate(mediaId);
  }, [coordinator, mediaId]);

  const view = useSequenceRenderer({
    stageRef,
    sequence,
    clock,
    capture,
    renderer,
    stats,
    recording,
    bridge,
    setUiTime,
    onEnded: handleEnded,
  });
  const { mode, wake, markJump } = view;

  const take = useSequenceRecording({
    sequence,
    clock,
    loop,
    recordState,
    setRecordState,
    bridge,
    canvasRef: view.canvasRef,
    rendererReady: view.ready,
    rendererFailed: view.unsupported,
    setUiTime,
    setPlaying,
    wake,
    markJump,
  });
  const { dropTake, finishRecording, startRecording, recordError, unsupportedCapture } = take;
  const { unsupported, contextLost, failure } = view;

  useEffect(() => {
    wake();
  }, [playing, wake]);

  useEffect(() => {
    onTimeUpdate?.(uiTime);
  }, [onTimeUpdate, uiTime]);

  useEffect(() => {
    if (!seekRequest) return;
    const now = performance.now();
    clock.seek(seekRequest.timeSec, now);
    markJump();
    setUiTime(clock.peek(now));
    wake();
  }, [clock, markJump, seekRequest, wake]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
    if (reducedMotion && clock.playing) {
      clock.pause(performance.now());
      setPlaying(false);
    }
  }, [clock, reducedMotion]);

  useEffect(() => {
    clock.setLoop(loop);
  }, [clock, loop]);

  useEffect(() => {
    dropTake();
    setRecordState('idle');
    const start = !reducedMotionRef.current;
    clock.reset(duration, start, performance.now());
    markJump();
    setUiTime(0);
    setPlaying(start);
  }, [clock, dropTake, duration, markJump, sequence.id]);

  useEffect(() => {
    if (!playing) {
      coordinator.deactivate(mediaId);
      return;
    }
    coordinator.activate(
      mediaId,
      {
        play: () => {
          clock.play(performance.now());
          setPlaying(true);
        },
        pause: () => {
          clock.pause(performance.now());
          setPlaying(false);
          takeRef.current?.setPaused(true);
        },
      },
      {
        title: recording ? `Recording · ${sequence.title}` : sequence.title,
        artist: 'Weeks on Fire',
        album: '3D Sequences',
      },
    );
    return () => coordinator.deactivate(mediaId);
  }, [clock, coordinator, mediaId, playing, recording, sequence.title, takeRef]);

  const togglePlay = () => {
    const now = performance.now();
    if (clock.playing) clock.pause(now);
    else clock.play(now);
    setPlaying(clock.playing);
    takeRef.current?.setPaused(!clock.playing || clock.isFrozen);
  };

  const restart = () => {
    clock.restart(performance.now());
    markJump();
    setUiTime(0);
    setPlaying(true);
    wake();
  };

  const seek = (next: number) => {
    clock.seek(next, performance.now());
    markJump();
    setUiTime(clock.peek(performance.now()));
    wake();
  };

  const aspectClass = sequence.aspect === '4:3' ? 'aspect-[4/3]' : 'aspect-video';

  return (
    <div className="overflow-hidden rounded-md border border-zinc-800 bg-black">
      <div className={`relative ${aspectClass} bg-black`}>
        {/* The renderer's <canvas> is created per session in the effect above. */}
        <div ref={stageRef} className="h-full w-full" />
        {stats ? <StatsOverlay mode={mode} info={view.info} summary={view.summary} /> : null}
        {unsupported ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-sm text-zinc-400">
            <p>WebGL is unavailable in this browser, so the in-hub player cannot run.</p>
            {failure ? (
              <p className="max-w-full break-words font-mono text-xs text-zinc-500">{failure}</p>
            ) : null}
          </div>
        ) : null}
        {contextLost && !unsupported ? (
          <p
            role="status"
            className="absolute inset-0 flex items-center justify-center bg-black p-4 text-center text-sm text-zinc-400"
          >
            The graphics context was lost. The player will resume automatically if the browser
            restores it; otherwise reload the page.
          </p>
        ) : null}
        {recording ? (
          <span
            role="status"
            className="absolute right-2 top-2 inline-flex items-center gap-1.5 rounded bg-black/75 px-2 py-0.5 text-xs font-semibold text-red-300"
          >
            <Circle size={10} className="fill-red-500 text-red-500" aria-hidden="true" />
            {recordState === 'preparing'
              ? 'Preparing take…'
              : recordState === 'finishing'
                ? 'Saving take…'
                : `REC ${formatTimecode(uiTime)} / ${formatTimecode(duration)}`}
          </span>
        ) : null}
      </div>

      <div className="space-y-3 border-t border-zinc-800 bg-zinc-950/90 p-3">
        <label className="block">
          <span className="sr-only">Seek {sequence.title}</span>
          <input
            type="range"
            min={0}
            max={duration}
            step={0.05}
            value={Math.min(uiTime, duration)}
            onChange={(event) => seek(Number(event.target.value))}
            disabled={recording}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-800 accent-orange-500"
          />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              disabled={recordState === 'preparing' || recordState === 'finishing'}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-2.5 py-1.5 text-xs font-semibold text-zinc-100 transition hover:border-orange-400 hover:text-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-300"
            >
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              onClick={restart}
              disabled={recording}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-2.5 py-1.5 text-xs font-semibold text-zinc-100 transition hover:border-orange-400 hover:text-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-300"
            >
              <RotateCcw size={14} />
              Restart
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
              <input
                type="checkbox"
                checked={loop}
                onChange={(event) => setLoop(event.target.checked)}
                disabled={recording}
                className="accent-orange-500"
              />
              Loop
            </label>
            {recordState === 'recording' ? (
              <button
                type="button"
                onClick={() => void finishRecording()}
                aria-label="Stop take"
                className="inline-flex items-center gap-1.5 rounded-md border border-red-500/50 bg-red-500/15 px-2.5 py-1.5 text-xs font-semibold text-red-200 transition hover:border-red-400 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                <Square size={12} aria-hidden="true" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                aria-label="Record take"
                disabled={recording || unsupported || unsupportedCapture !== null}
                title={
                  unsupportedCapture ??
                  `Record one full pass (${formatTimecode(duration)}) as a WebM take for the Timeline`
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-2.5 py-1.5 text-xs font-semibold text-zinc-100 transition hover:border-red-400 hover:text-red-200 focus:outline-none focus:ring-2 focus:ring-orange-300 disabled:opacity-40"
              >
                <Circle size={12} className="fill-red-500 text-red-500" aria-hidden="true" />
                Record
              </button>
            )}
          </div>
          <p className="font-mono text-xs text-zinc-400">
            {formatTimecode(uiTime)} / {formatTimecode(duration)}
          </p>
        </div>
        {recordError ? (
          <p role="alert" className="text-xs text-red-300">
            {recordError}
          </p>
        ) : null}
      </div>
      <TakeShelf kind="sequence" sourceId={sequence.id} />
    </div>
  );
}
