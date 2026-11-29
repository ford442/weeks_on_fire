import { useRef } from 'react';

import { useCanvasStage, type StageSetup } from '../hooks/useCanvasStage';

import { drawSnake, spawnSnake, stepSnake, type Snake } from './laserSnake';

import type { CanvasStage, StageConfig } from '../lib/canvasStage';

const SNAKE_COUNT = 4;
/** Follows the viewport-sized element. */
const STAGE: StageConfig = {};

/**
 * Laser snakes — Episode 3 language for the public shell.
 * A fixed, pointer-events-none canvas behind the content: a few thin glowing
 * polylines (green/cyan halo, orange core) crawl on noise-ish sine paths,
 * fade out and respawn so they never pile up.
 *
 * Runs on the shared canvas stage: a fixed 60 Hz step (the same speed on every display), DPR
 * capped at 2, paused while the tab is hidden. Respects `prefers-reduced-motion` (renders
 * nothing). No dependencies.
 */

function setupLaserSnakes(stage: CanvasStage, canvas: HTMLCanvasElement): StageSetup | null {
  // This canvas floats over the page, so it keeps its alpha channel.
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const applyTransform = ({ dpr }: { dpr: number }) => ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  applyTransform(stage.size);

  let snakes: Snake[] = Array.from({ length: SNAKE_COUNT }, () => {
    const s = spawnSnake(stage.size.cssWidth, stage.size.cssHeight);
    // Stagger so they don't all arrive together.
    s.age = -Math.floor(Math.random() * 240);
    return s;
  });

  return {
    step() {
      const { cssWidth: w, cssHeight: h } = stage.size;
      snakes = snakes.map((s) => {
        const margin = 80;
        const out = s.x < -margin || s.x > w + margin || s.y < -margin || s.y > h + margin;
        if (s.age < 0) {
          s.age += 1;
          return s;
        }
        if (s.age > s.life || (out && s.age > 60)) return spawnSnake(w, h);
        stepSnake(s);
        return s;
      });
    },
    draw({ size }) {
      ctx.clearRect(0, 0, size.cssWidth, size.cssHeight);
      if (stage.reducedMotion) return;
      ctx.globalCompositeOperation = 'lighter';
      for (const s of snakes) if (s.age >= 0) drawSnake(ctx, s);
      ctx.globalCompositeOperation = 'source-over';
    },
    animate: () => !stage.reducedMotion,
    onResize: applyTransform,
  };
}

export default function LaserSnakes() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useCanvasStage(canvasRef, STAGE, setupLaserSnakes);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full motion-reduce:hidden"
    />
  );
}
