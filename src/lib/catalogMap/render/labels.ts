// Record names, drawn on a transparent 2D canvas laid over the map (either renderer).
import type { LabelPlacement } from '../picking';

export const LABEL_FONT = '600 12px ui-sans-serif, system-ui, sans-serif';

export function drawLabels(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  size: { cssWidth: number; width: number; height: number },
  labels: readonly LabelPlacement[],
): void {
  if (canvas.width !== size.width) canvas.width = size.width;
  if (canvas.height !== size.height) canvas.height = size.height;
  const ratio = size.width / Math.max(size.cssWidth, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.font = LABEL_FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const label of labels) {
    const x = label.x + label.width / 2;
    const y = label.y + label.height / 2;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(9, 9, 9, 0.92)';
    ctx.strokeText(label.text, x, y);
    ctx.fillStyle = label.strong ? '#ffedd5' : '#e4e4e7';
    ctx.fillText(label.text, x, y);
  }
}
