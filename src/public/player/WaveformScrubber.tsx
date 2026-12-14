import { useCallback, useEffect, useRef } from 'react';

import { useCanvasStage } from '../../hooks/useCanvasStage';
import { formatTimecode } from '../../lib/timecode';

import type { CanvasStage, StageConfig, StageFrame } from '../../lib/canvasStage';

const STAGE: StageConfig = {};
/** Bars drawn when a track has no precomputed peaks: a flat, even bar. */
const FLAT = Array.from({ length: 120 }, () => 30);
const PLAYED = '#e879f9';
const UNPLAYED = '#52525b';

interface Props {
  /** 0–99 loudness per bucket, from codegen (`waveform.peaks`); omitted → a flat bar. */
  peaks?: readonly number[];
  time: number;
  duration: number;
  onSeek: (time: number) => void;
  label: string;
  className?: string;
}

/**
 * A waveform you can scrub. The canvas only draws; a native range input on top of it (invisible,
 * full size) takes the pointer, touch and keyboard, so it seeks and announces like any slider.
 */
export default function WaveformScrubber({
  peaks,
  time,
  duration,
  onSeek,
  label,
  className,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<CanvasStage | null>(null);
  const shown = peaks && peaks.length > 0 ? peaks : FLAT;
  const progress = duration > 0 ? Math.min(1, Math.max(0, time / duration)) : 0;
  // What the next draw paints; the stage reads it outside render.
  const view = useRef({ peaks: shown, progress });

  const setup = useCallback((stage: CanvasStage, canvas: HTMLCanvasElement) => {
    const context = canvas.getContext('2d');
    if (!context) return null;
    stageRef.current = stage;
    return {
      animate: () => false,
      draw: ({ size }: StageFrame) =>
        drawWaveform(context, size.width, size.height, size.dpr, view.current),
      cleanup: () => {
        stageRef.current = null;
      },
    };
  }, []);
  useCanvasStage(canvasRef, STAGE, setup);

  // Draw on demand: only when the picture changes (a new track, or the playhead crossing a
  // quarter of a bar), not on every time update.
  const step = Math.floor(progress * shown.length * 4);
  useEffect(() => {
    view.current = { peaks: shown, progress: step / (shown.length * 4) };
    stageRef.current?.request();
  }, [shown, step]);

  return (
    <div
      className={`relative rounded-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-fuchsia-300 ${className ?? 'h-12'}`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <input
        type="range"
        min={0}
        max={duration || 0}
        step={0.1}
        value={Math.min(time, duration || 0)}
        onChange={(event) => onSeek(Number(event.target.value))}
        aria-label={label}
        aria-valuetext={`${formatTimecode(time)} of ${formatTimecode(duration)}`}
        disabled={!(duration > 0)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
      />
    </div>
  );
}

function drawWaveform(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  dpr: number,
  { peaks, progress }: { peaks: readonly number[]; progress: number },
): void {
  context.clearRect(0, 0, width, height);
  const count = peaks.length;
  const slot = width / count;
  const gap = slot > 3 * dpr ? dpr : 0;
  const playedTo = progress * width;
  for (let i = 0; i < count; i += 1) {
    const value = peaks[i] ?? 0;
    const barHeight = Math.max(2 * dpr, (value / 99) * height);
    const x = i * slot;
    context.fillStyle = x + slot / 2 <= playedTo ? PLAYED : UNPLAYED;
    context.fillRect(x, (height - barHeight) / 2, Math.max(1, slot - gap), barHeight);
  }
}
