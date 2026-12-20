// Which disc is under the pointer, and which discs get a text label this frame.
import { worldToScreen, type Camera, type Viewport } from './camera';

import type { MapModel } from './model';

/** Discs never draw smaller than this many css px across the radius. */
export const MIN_DISC_PX = 2.5;

export function discPx(radius: number, zoom: number, scale = 1): number {
  return Math.max(radius * zoom, MIN_DISC_PX) * scale;
}

/**
 * The topmost pickable disc within `slop` px of (sx, sy), or -1. Nearest centre wins where discs
 * overlap on screen (zoomed far out).
 */
export function nodeAt(
  model: MapModel,
  camera: Camera,
  view: Viewport,
  sx: number,
  sy: number,
  pickable: (index: number) => boolean,
  slop = 4,
): number {
  let best = -1;
  let bestDistance = Infinity;
  for (const node of model.nodes) {
    if (!pickable(node.index)) continue;
    const [x, y] = worldToScreen(camera, view, node.x, node.y);
    const reach = discPx(node.radius, camera.zoom) + slop;
    const dx = sx - x;
    const dy = sy - y;
    const distance = dx * dx + dy * dy;
    if (distance <= reach * reach && distance < bestDistance) {
      best = node.index;
      bestDistance = distance;
    }
  }
  return best;
}

export interface LabelPlacement {
  index: number;
  text: string;
  /** Text box in css px: left, top, width, height. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** The focused node's own label: drawn brighter. */
  strong: boolean;
}

export interface LabelRequest {
  /** Node indices that must try for a label first, in order (focus, its neighbours, search hits). */
  priority: readonly number[];
  /** The focused node, drawn strong. */
  focus: number;
  /** Drawn alpha per node; labels go only to discs that are clearly drawn. */
  alpha: Float32Array;
  scale: Float32Array;
  measure: (text: string) => number;
  /** Line height in px. */
  lineHeight?: number;
  max?: number;
}

const MAX_CHARS = 34;
/** How many of the most linked records keep their name at any zoom. */
export const ALWAYS_LABELLED = 8;

export function clipLabel(title: string): string {
  return title.length > MAX_CHARS ? `${title.slice(0, MAX_CHARS - 1).trimEnd()}…` : title;
}

/**
 * Labels above their discs, never overlapping each other: priority nodes first, then the busiest
 * records once they are big enough on screen to deserve a name.
 */
export function placeLabels(
  model: MapModel,
  camera: Camera,
  view: Viewport,
  request: LabelRequest,
): LabelPlacement[] {
  const { priority, focus, alpha, scale, measure, lineHeight = 14, max = 60 } = request;
  const taken: LabelPlacement[] = [];
  const order: number[] = [...priority];
  const seen = new Set(order);
  const byDegree = model.nodes
    .filter((node) => !seen.has(node.index) && node.degree > 0)
    .sort((a, b) => b.degree - a.degree || a.index - b.index);
  byDegree.forEach((node, rank) => {
    // The busiest handful are always named; the rest once their disc is a few px across.
    if (rank < ALWAYS_LABELLED || discPx(node.radius, camera.zoom) >= 6) order.push(node.index);
  });

  for (const index of order) {
    if (taken.length >= max) break;
    if ((alpha[index] ?? 0) < 0.5) continue;
    const node = model.nodes[index]!;
    const [cx, cy] = worldToScreen(camera, view, node.x, node.y);
    const r = discPx(node.radius, camera.zoom, scale[index] ?? 1);
    const text = clipLabel(node.title);
    const width = measure(text) + 8;
    const box = {
      x: cx - width / 2,
      y: cy - r - 4 - lineHeight,
      width,
      height: lineHeight,
    };
    if (box.x + width < 0 || box.x > view.width || box.y + lineHeight < 0 || box.y > view.height) {
      continue;
    }
    const clash = taken.some(
      (other) =>
        box.x < other.x + other.width &&
        other.x < box.x + box.width &&
        box.y < other.y + other.height &&
        other.y < box.y + box.height,
    );
    if (clash && index !== focus) continue;
    taken.push({ index, text, ...box, strong: index === focus });
  }
  return taken;
}
