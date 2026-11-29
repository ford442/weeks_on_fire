import { describe, expect, it } from 'vitest';

import { FixedStepper } from '../lib/fixedStep';
import { seededRandom } from '../test/frameDriver';

import { spawnSnake, stepSnake, type Snake } from './laserSnake';

/** Plays one snake for `ms` on a display of `hz`, drawing every random number from `seed`. */
function play(hz: number, ms: number, seed: number): Snake {
  const random = seededRandom(seed);
  const snake = spawnSnake(800, 600, random);
  const stepper = new FixedStepper();
  const frames = Math.round((ms * hz) / 1000);
  for (let k = 0; k <= frames; k += 1) {
    const steps = stepper.advance((k * 1000) / hz);
    for (let i = 0; i < steps; i += 1) stepSnake(snake, random);
  }
  return snake;
}

describe('laser snake motion', () => {
  it('ends 2 s in the same state at 60, 120 and 144 Hz', () => {
    for (const seed of [1, 7, 42, 2024]) {
      const reference = play(60, 2000, seed);
      expect(reference.age).toBe(120);
      expect(play(120, 2000, seed)).toEqual(reference);
      expect(play(144, 2000, seed)).toEqual(reference);
    }
  });

  it('is the same sequence however the snap chance falls: long runs agree too', () => {
    expect(play(144, 30_000, 99)).toEqual(play(60, 30_000, 99));
  });

  it('takes its randomness from the source it is given', () => {
    const a = spawnSnake(800, 600, seededRandom(5));
    const b = spawnSnake(800, 600, seededRandom(5));
    expect(a).toEqual(b);
    expect(spawnSnake(800, 600, seededRandom(6))).not.toEqual(a);
  });
});
