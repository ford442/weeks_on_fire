/**
 * Fixed-timestep accumulator for the canvas games.
 *
 * The games were tuned in "per frame" units at 60 Hz (speeds in px per frame, delays and lifetimes
 * in frames, random chances per call). Running one step per `requestAnimationFrame` made them play
 * 2x fast at 120 Hz. The stepper turns real timestamps into a whole number of 60 Hz steps, so every
 * constant stays as tuned and the state after a given span of time does not depend on the display
 * rate.
 */

export const STEP_HZ = 60;
/** One step in milliseconds (16.67). */
export const STEP_MS = 1000 / STEP_HZ;
/** Steps allowed in one frame. A tab that stalled for a second plays on from 5 steps, not 60. */
export const MAX_CATCH_UP_STEPS = 5;

/** Absorbs floating-point error, so 144 frames of 1000/144 ms add up to exactly 60 steps. */
const EPSILON = 1e-6;

export class FixedStepper {
  private last: number | null = null;
  /** Time owed to the simulation, in steps. Always in [0, maxSteps]. */
  private owed = 0;

  constructor(
    private readonly stepMs: number = STEP_MS,
    private readonly maxSteps: number = MAX_CATCH_UP_STEPS,
  ) {}

  /**
   * Steps to run for a frame drawn at `nowMs`. The first frame after `reset` runs none, because
   * there is no previous frame to measure from. Time beyond `maxSteps` is dropped, not queued.
   */
  advance(nowMs: number): number {
    if (this.last === null) {
      this.last = nowMs;
      return 0;
    }
    const elapsed = Math.max(0, nowMs - this.last);
    this.last = nowMs;
    this.owed = Math.min(this.maxSteps, this.owed + elapsed / this.stepMs);
    const steps = Math.floor(this.owed + EPSILON);
    this.owed = Math.max(0, this.owed - steps);
    return steps;
  }

  /** Forget the previous frame (the loop was paused): the next `advance` starts a fresh span. */
  reset(): void {
    this.last = null;
    this.owed = 0;
  }
}
