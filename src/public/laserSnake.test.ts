import { describe, expect, it, vi } from 'vitest';

import { FixedStepper } from '../lib/fixedStep';
import { seededRandom } from '../test/frameDriver';

import { drawSnake, spawnSnake, stepSnake, type Snake } from './laserSnake';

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
  it.each([
    [0, 200, -20, Math.PI / 2],
    [0.25, 820, 150, Math.PI],
    [0.5, 200, 620, -Math.PI / 2],
    [0.75, -20, 150, 0],
  ])('spawns at edge %s heading inward', (edge, x, y, heading) => {
    const values = [edge, 0.25, 0.5, 0, 0, 0, 0.5, 0];
    const snake = spawnSnake(800, 600, () => values.shift()!);
    expect(snake).toEqual({
      x,
      y,
      heading,
      speed: 0.9,
      phase: 0,
      wobble: 0.012,
      hue: 'cyan',
      trail: [],
      age: 0,
      life: 520,
    });
  });

  it.each([
    [0.25, -1],
    [0.75, 1],
  ])('applies a laser snap in either direction', (direction, sign) => {
    const snake = spawnSnake(800, 600, () => 0.5);
    const initialHeading = snake.heading;
    const initialPhase = snake.phase;
    const values = [0, direction, 0.5];
    stepSnake(snake, () => values.shift()!);
    const phase = initialPhase + snake.wobble;
    const heading =
      initialHeading + Math.sin(phase) * 0.035 + Math.sin(phase * 0.37 + 1.3) * 0.02 + sign * 0.75;
    expect(snake.age).toBe(1);
    expect(snake.phase).toBe(phase);
    expect(snake.heading).toBeCloseTo(heading);
    expect(snake.x).toBeCloseTo(400 + Math.cos(heading) * snake.speed);
    expect(snake.y).toBeCloseTo(620 + Math.sin(heading) * snake.speed);
    expect(snake.trail).toEqual([{ x: snake.x, y: snake.y }]);
  });

  it('keeps only the latest 46 trail points without snapping', () => {
    const snake = spawnSnake(800, 600, () => 0.5);
    const random = vi.fn(() => 0.5);
    stepSnake(snake, random);
    const first = snake.trail[0];
    for (let i = 0; i < 46; i++) stepSnake(snake, random);
    expect(random).toHaveBeenCalledTimes(47);
    expect(snake.age).toBe(47);
    expect(snake.trail).toHaveLength(46);
    expect(snake.trail).not.toContain(first);
    expect(snake.trail.at(-1)).toEqual({ x: snake.x, y: snake.y });
  });

  it('ends 2 s in the same state at 60, 120 and 144 Hz', () => {
    for (const seed of [1, 7, 42, 2024]) {
      const reference = play(60, 2000, seed);
      expect(reference.age).toBe(120);
      expect(play(120, 2000, seed)).toEqual(reference);
      expect(play(144, 2000, seed)).toEqual(reference);
    }
  });

  describe('laser snake drawing', () => {
    it('skips short or fully faded trails', () => {
      const beginPath = vi.fn();
      const ctx = { beginPath } as unknown as CanvasRenderingContext2D;
      const snake = spawnSnake(800, 600, () => 0.5);
      drawSnake(ctx, snake);
      snake.trail = [{ x: 1, y: 2 }];
      drawSnake(ctx, snake);
      snake.trail.push({ x: 3, y: 4 });
      drawSnake(ctx, snake);
      snake.age = snake.life;
      drawSnake(ctx, snake);
      expect(beginPath).not.toHaveBeenCalled();
    });

    it('draws the fading trail and head at the requested scale', () => {
      const strokes: { style: string; width: number }[] = [];
      const ctx = {
        beginPath: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        strokeStyle: '',
        lineWidth: 0,
        stroke() {
          strokes.push({ style: this.strokeStyle, width: this.lineWidth });
        },
        arc: vi.fn(),
        fill: vi.fn(),
      };
      const snake = spawnSnake(800, 600, () => 0);
      snake.age = 30;
      snake.trail = [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
      ];
      drawSnake(ctx as unknown as CanvasRenderingContext2D, snake, 2);
      expect(ctx.moveTo).toHaveBeenCalledWith(1, 2);
      expect(ctx.lineTo).toHaveBeenCalledWith(3, 4);
      expect(strokes).toEqual([
        { style: 'rgba(74, 222, 128, 0.120)', width: 14 },
        { style: 'rgba(74, 222, 128, 0.350)', width: 5 },
        { style: 'rgba(253, 186, 116, 0.350)', width: 1.8 },
      ]);
      expect(ctx.arc).toHaveBeenCalledWith(3, 4, 3.2, 0, Math.PI * 2);
      expect(ctx.fill).toHaveBeenCalledOnce();
    });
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
