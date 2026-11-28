import { useState } from 'react';

import type { CanvasTake } from '../../lib/capture/canvasTake';
import type { SequenceRecord } from '../../data/sequences';

/** Takes are drawn at the offline assembler's frame width (`scripts/assemble-cutaway.py`), not at screen size. */
const TAKE_WIDTH = 1280;

export interface TakeSize {
  dpr: number;
  width: number;
  height: number;
}

export function takeSize(aspect: SequenceRecord['aspect']): TakeSize {
  return {
    dpr: 1,
    width: TAKE_WIDTH,
    height: Math.round(TAKE_WIDTH / (aspect === '4:3' ? 4 / 3 : 16 / 9)),
  };
}

/**
 * What the renderer and the recorder share while a take is on. The frame loop reads these on every
 * frame, so they are plain mutable cells, not state.
 */
export interface TakeBridge {
  /** The running take, if any. */
  takeRef: { current: CanvasTake | null };
  /** Called by the frame loop when a take's pass reaches the end. */
  onEndRef: { current: (() => void) | null };
  /** The drawing-buffer size while a take is on; null draws at screen size. */
  sizeRef: { current: TakeSize | null };
}

export function useTakeBridge(): TakeBridge {
  const [bridge] = useState<TakeBridge>(() => ({
    takeRef: { current: null },
    onEndRef: { current: null },
    sizeRef: { current: null },
  }));
  return bridge;
}
