import { describe, expect, it } from 'vitest';

import { FixedStepper, MAX_CATCH_UP_STEPS, STEP_MS } from './fixedStep';

/** Total steps for `ms` of display time at `hz`, frame by frame. */
function stepsOver(hz: number, ms: number, startMs = 0): number {
  const stepper = new FixedStepper();
  let total = 0;
  const frames = Math.round((ms * hz) / 1000);
  for (let k = 0; k <= frames; k += 1) total += stepper.advance(startMs + (k * 1000) / hz);
  return total;
}

describe('FixedStepper', () => {
  it('runs 120 steps for 2 s at 60, 120 and 144 Hz alike', () => {
    expect(stepsOver(60, 2000)).toBe(120);
    expect(stepsOver(120, 2000)).toBe(120);
    expect(stepsOver(144, 2000)).toBe(120);
  });

  it('agrees on odd display rates and a start time that is not zero', () => {
    for (const hz of [30, 50, 75, 90, 165, 240]) expect(stepsOver(hz, 3000, 12_345.6)).toBe(180);
  });

  it('runs no step on the first frame: there is no earlier frame to measure from', () => {
    expect(new FixedStepper().advance(5000)).toBe(0);
  });

  it('runs a frame on a 240 Hz display as zero steps, not a fraction of one', () => {
    const stepper = new FixedStepper();
    stepper.advance(0);
    expect(stepper.advance(1000 / 240)).toBe(0);
  });

  it('plays catch-up in a few steps, not all of a long stall', () => {
    const stepper = new FixedStepper();
    stepper.advance(0);
    expect(stepper.advance(1000)).toBe(MAX_CATCH_UP_STEPS);
    // And the stall is not owed afterwards.
    expect(stepper.advance(1000 + STEP_MS)).toBe(1);
  });

  it('starts a fresh span after reset, so a pause is not played back', () => {
    const stepper = new FixedStepper();
    stepper.advance(0);
    stepper.advance(STEP_MS);
    stepper.reset();
    expect(stepper.advance(60_000)).toBe(0);
    expect(stepper.advance(60_000 + STEP_MS)).toBe(1);
  });

  it('ignores a timestamp that goes backwards', () => {
    const stepper = new FixedStepper();
    stepper.advance(100);
    expect(stepper.advance(50)).toBe(0);
  });
});
