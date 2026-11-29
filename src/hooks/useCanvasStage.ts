import { useEffect, type RefObject } from 'react';

import { CanvasStage, type StageConfig, type StageHandlers } from '../lib/canvasStage';

/** What `setup` returns: the stage's handlers, and whatever else must be undone on unmount. */
export type StageSetup = StageHandlers & { cleanup?: () => void };

/**
 * Runs a `CanvasStage` for the canvas in `canvasRef` for as long as the component is mounted.
 *
 * `setup` builds the canvas's state and returns the stage handlers; it runs once per mount, with
 * the stage already measured but not yet started. Keep `setup` and `config` stable
 * (`useCallback(…, [])`, module-level, or `useMemo`): a new one tears the stage down and builds
 * it again.
 */
export function useCanvasStage(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  config: StageConfig,
  setup: (stage: CanvasStage, canvas: HTMLCanvasElement) => StageSetup | null,
): void {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const stage = new CanvasStage(canvas, config);
    const result = setup(stage, canvas);
    if (!result) {
      stage.dispose();
      return;
    }
    const { cleanup, ...handlers } = result;
    stage.start(handlers);
    return () => {
      stage.dispose();
      cleanup?.();
    };
  }, [canvasRef, config, setup]);
}
