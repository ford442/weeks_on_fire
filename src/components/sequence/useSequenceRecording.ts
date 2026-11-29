import { useCallback, useEffect, useState, type RefObject } from 'react';

import { captureUnsupportedReason } from '../../lib/capture/support';
import { addTake } from '../../lib/capture/takes';

import { takeSize, type TakeBridge } from './takeBridge';

import type { SequenceRecord } from '../../data/sequences';
import type { PlaybackClock } from '../../lib/playbackClock';

/**
 * Recording a take: `preparing` rebuilds the renderer in-thread with a preserved drawing buffer,
 * `recording` runs one full pass (loop off) into MediaRecorder, `finishing` writes the file.
 */
export type RecordState = 'idle' | 'preparing' | 'recording' | 'finishing';

interface UseSequenceRecordingOptions {
  sequence: SequenceRecord;
  clock: PlaybackClock;
  loop: boolean;
  recordState: RecordState;
  setRecordState: (state: RecordState) => void;
  bridge: TakeBridge;
  /** The canvas the renderer is drawing on, and whether its context is up. */
  canvasRef: RefObject<HTMLCanvasElement | null>;
  rendererReady: boolean;
  /** The renderer failed for good: a take in progress is dropped. */
  rendererFailed: boolean;
  setUiTime: (timeSec: number) => void;
  setPlaying: (playing: boolean) => void;
  /** Draw a frame now, and flag the next one as a jump. */
  wake: () => void;
  markJump: () => void;
}

/**
 * One take: record a full pass of the film from the in-thread canvas into a WebM. Owns the take
 * and its error; the renderer reads the take through `bridge` (to pause it with the picture, to
 * close it at the last frame, to draw at take size).
 */
export function useSequenceRecording({
  sequence,
  clock,
  loop,
  recordState,
  setRecordState,
  bridge,
  canvasRef,
  rendererReady,
  rendererFailed,
  setUiTime,
  setPlaying,
  wake,
  markJump,
}: UseSequenceRecordingOptions) {
  const { takeRef, onEndRef, sizeRef } = bridge;
  const [recordError, setRecordError] = useState<string | null>(null);
  const [unsupportedCapture] = useState(() => captureUnsupportedReason());
  const duration = sequence.durationSec;
  const recording = recordState !== 'idle';

  /** Throw away a running take without saving it. */
  const dropTake = useCallback(() => {
    takeRef.current?.cancel();
    takeRef.current = null;
    onEndRef.current = null;
  }, [onEndRef, takeRef]);

  const finishRecording = useCallback(async () => {
    const take = takeRef.current;
    if (!take) return;
    takeRef.current = null;
    onEndRef.current = null;
    setRecordState('finishing');
    const now = performance.now();
    if (clock.playing) {
      clock.pause(now);
      setPlaying(false);
    }
    clock.setLoop(loop);
    try {
      const result = await take.finish();
      addTake({
        kind: 'sequence',
        sourceId: sequence.id,
        title: sequence.title,
        blob: result.blob,
        extension: result.format.extension,
        durationSec: result.durationSec,
        expectedDurationSec: duration,
      });
    } catch (error) {
      setRecordError(error instanceof Error ? error.message : 'The take could not be saved.');
    } finally {
      setRecordState('idle');
    }
  }, [
    clock,
    duration,
    loop,
    onEndRef,
    sequence.id,
    sequence.title,
    setPlaying,
    setRecordState,
    takeRef,
  ]);

  // Once the in-thread renderer for the take is up, run one full pass (loop off) into the recorder.
  useEffect(() => {
    if (recordState !== 'preparing' || !rendererReady) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    const fail = (error: unknown) => {
      clock.setLoop(loop);
      setRecordError(error instanceof Error ? error.message : 'Recording could not start.');
      setRecordState('idle');
    };
    import('../../lib/capture/canvasTake').then(({ startCanvasTake }) => {
      if (cancelled) return;
      try {
        takeRef.current = startCanvasTake(canvas, { onError: setRecordError });
      } catch (error) {
        fail(error);
        return;
      }
      clock.setLoop(false);
      clock.reset(duration, true, performance.now());
      markJump();
      onEndRef.current = () => void finishRecording();
      setUiTime(0);
      setPlaying(true);
      setRecordState('recording');
      wake();
    }, fail);
    return () => {
      cancelled = true;
    };
  }, [
    canvasRef,
    clock,
    duration,
    finishRecording,
    loop,
    markJump,
    onEndRef,
    recordState,
    rendererReady,
    setPlaying,
    setRecordState,
    setUiTime,
    takeRef,
    wake,
  ]);

  // A take is drawn at the assembler's frame width, not at screen size.
  useEffect(() => {
    sizeRef.current = recording ? takeSize(sequence.aspect) : null;
    wake();
  }, [recording, sequence.aspect, sizeRef, wake]);

  // The renderer stopped for good: the take cannot continue.
  useEffect(() => {
    if (!rendererFailed || recordState === 'idle') return;
    if (takeRef.current || onEndRef.current) {
      dropTake();
      setRecordError('The renderer stopped, so the take was dropped.');
    }
    setRecordState('idle');
  }, [dropTake, onEndRef, recordState, rendererFailed, setRecordState, takeRef]);

  // Leaving the page mid-take drops it.
  useEffect(() => dropTake, [dropTake]);

  const startRecording = () => {
    if (recording || unsupportedCapture) return;
    setRecordError(null);
    setRecordState('preparing');
  };

  return {
    recording,
    recordError,
    unsupportedCapture,
    startRecording,
    finishRecording,
    dropTake,
  };
}
