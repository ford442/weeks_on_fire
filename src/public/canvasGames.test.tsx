import { act, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createRecordingContext, stubCanvas } from '../test/canvasStub';
import { installFrameDriver, seededRandom, type FrameDriver } from '../test/frameDriver';

import EggTable from './EggTable';
import ErrandsGame from './ErrandsGame';
import LaserSnakes from './LaserSnakes';

import type { ReactElement } from 'react';

let driver: FrameDriver;

beforeEach(() => {
  driver = installFrameDriver();
});

afterEach(() => {
  driver.uninstall();
});

/**
 * Plays `ui` for `ms` on a display of `hz` with every random number drawn from `seed`, and returns
 * the last frame the canvas was given (its picture is its whole game state).
 */
function lastFrameAfter(ui: ReactElement, hz: number, ms: number, seed: number) {
  vi.spyOn(Math, 'random').mockImplementation(seededRandom(seed));
  const recorder = createRecordingContext();
  stubCanvas(recorder.context);
  const view = render(<MemoryRouter>{ui}</MemoryRouter>);
  act(() => {
    driver.run(hz, ms);
  });
  const frame = recorder.lastFrame();
  const drawn = recorder.frames.length;
  view.unmount();
  vi.restoreAllMocks();
  return { frame, drawn };
}

const RATES = [60, 120, 144] as const;

describe.each([
  ['LaserSnakes', <LaserSnakes key="laser" />],
  ['EggTable', <EggTable key="eggs" />],
  ['ErrandsGame', <ErrandsGame key="errands" />],
])('%s', (_name, ui) => {
  it('is in the same state after 2 s at 60, 120 and 144 Hz', () => {
    for (const seed of [3, 11]) {
      const [reference, ...others] = RATES.map((hz) => lastFrameAfter(ui, hz, 2000, seed));
      // The picture is not blank: something was drawn after the clear.
      expect(reference!.frame.split('\n').length).toBeGreaterThan(1);
      for (const other of others) expect(other.frame).toBe(reference!.frame);
    }
  });

  it('draws a frame per display refresh, however fast, but advances time only by the clock', () => {
    const slow = lastFrameAfter(ui, 60, 1000, 5);
    const fast = lastFrameAfter(ui, 144, 1000, 5);
    expect(fast.drawn).toBeGreaterThan(slow.drawn);
    expect(fast.frame).toBe(slow.frame);
  });
});

describe('a game differs between 1 s and 2 s (the comparison above is not vacuous)', () => {
  it('LaserSnakes moves', () => {
    const early = lastFrameAfter(<LaserSnakes />, 60, 1000, 3).frame;
    const late = lastFrameAfter(<LaserSnakes />, 60, 2000, 3).frame;
    expect(late).not.toBe(early);
  });
});

describe('with no frames due, nothing runs', () => {
  it('schedules a frame only when the stage asks for one', () => {
    const recorder = createRecordingContext();
    stubCanvas(recorder.context);
    const view = render(<LaserSnakes />);
    expect(driver.pending).toBe(1);
    view.unmount();
    expect(driver.pending).toBe(0);
  });
});
