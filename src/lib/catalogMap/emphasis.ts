// How strongly each disc and line is drawn, from what is shown, focused and searched. The view eases
// its drawn values toward these targets (or jumps to them under reduced motion).
import { Presence } from './filters';

import type { MapModel } from './model';

export interface EmphasisInput {
  /** Per node, a `Presence` value. */
  presence: Uint8Array;
  /** Selected or hovered node, or -1. */
  focus: number;
  /** Search hits; null while there is no query. */
  matches: ReadonlySet<number> | null;
}

export interface Emphasis {
  nodeAlpha: Float32Array;
  /** Disc size multiplier (0 while a record is not added yet, so it grows in). */
  nodeScale: Float32Array;
  edgeAlpha: Float32Array;
  /** 1 on lines touching the focused node. */
  edgeFocus: Float32Array;
}

export const GHOST_ALPHA = 0.07;
const DIMMED = 0.22;
const EDGE_ALPHA = 0.3;

export function createEmphasis(model: MapModel): Emphasis {
  return {
    nodeAlpha: new Float32Array(model.nodes.length),
    nodeScale: new Float32Array(model.nodes.length),
    edgeAlpha: new Float32Array(model.edges.length),
    edgeFocus: new Float32Array(model.edges.length),
  };
}

export function computeEmphasis(model: MapModel, input: EmphasisInput, out: Emphasis): Emphasis {
  const { presence, focus, matches } = input;
  const focusSet = new Set<number>();
  if (focus >= 0 && presence[focus] !== Presence.Absent) {
    focusSet.add(focus);
    for (const other of model.neighbours[focus] ?? []) focusSet.add(other);
  }
  const focusing = focusSet.size > 0;

  for (const node of model.nodes) {
    const i = node.index;
    const state = presence[i];
    let alpha = state === Presence.Shown ? 1 : state === Presence.Ghost ? GHOST_ALPHA : 0;
    let scale = state === Presence.Absent ? 0 : 1;
    if (state === Presence.Shown && matches) {
      if (matches.has(i)) scale = 1.3;
      else alpha = DIMMED;
    }
    if (focusing && state !== Presence.Absent) {
      if (i === focus) {
        alpha = 1;
        scale = 1.45;
      } else if (focusSet.has(i)) {
        // A neighbour stays readable even when a filter would ghost it: it is the context asked for.
        alpha = Math.max(alpha, state === Presence.Shown ? 1 : 0.55);
        scale = Math.max(scale, 1.15);
      } else {
        alpha *= 0.28;
      }
    }
    out.nodeAlpha[i] = alpha;
    out.nodeScale[i] = scale;
  }

  model.edges.forEach((edge, e) => {
    const a = presence[edge.from];
    const b = presence[edge.to];
    let alpha = 0;
    let lit = 0;
    if (a !== Presence.Absent && b !== Presence.Absent) {
      const touchesFocus = focusing && (edge.from === focus || edge.to === focus);
      if (touchesFocus) {
        alpha = 0.95;
        lit = 1;
      } else {
        alpha = a === Presence.Shown && b === Presence.Shown ? EDGE_ALPHA : GHOST_ALPHA * 0.6;
        if (matches && !(matches.has(edge.from) && matches.has(edge.to))) alpha *= 0.5;
        if (focusing) alpha *= 0.3;
      }
    }
    out.edgeAlpha[e] = alpha;
    out.edgeFocus[e] = lit;
  });
  return out;
}

/**
 * Eases `current` toward `target` by `amount` (0..1, from the frame time). Returns true once every
 * value is within reach, after snapping it there.
 */
export function approach(current: Float32Array, target: Float32Array, amount: number): boolean {
  let settled = true;
  for (let i = 0; i < current.length; i += 1) {
    const delta = target[i]! - current[i]!;
    if (Math.abs(delta) < 0.004) {
      current[i] = target[i]!;
    } else {
      current[i] = current[i]! + delta * amount;
      settled = false;
    }
  }
  return settled;
}

/** Copies every target into the drawn values: the reduced-motion path. */
export function snap(current: Emphasis, target: Emphasis): void {
  current.nodeAlpha.set(target.nodeAlpha);
  current.nodeScale.set(target.nodeScale);
  current.edgeAlpha.set(target.edgeAlpha);
  current.edgeFocus.set(target.edgeFocus);
}

/** Eases every channel; true once all of them have arrived. */
export function easeEmphasis(current: Emphasis, target: Emphasis, amount: number): boolean {
  const a = approach(current.nodeAlpha, target.nodeAlpha, amount);
  const b = approach(current.nodeScale, target.nodeScale, amount);
  const c = approach(current.edgeAlpha, target.edgeAlpha, amount);
  current.edgeFocus.set(target.edgeFocus);
  return a && b && c;
}
