import { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';

import { useCanvasStage, type StageSetup } from '../../hooks/useCanvasStage';
import {
  clampCamera,
  fitCamera,
  focusCamera,
  mixCamera,
  panBy,
  sameCamera,
  zoomAround,
  zoomLimits,
  type Camera,
} from '../../lib/catalogMap/camera';
import { computeEmphasis, createEmphasis, easeEmphasis, snap } from '../../lib/catalogMap/emphasis';
import { Presence } from '../../lib/catalogMap/filters';
import { nodeAt, placeLabels } from '../../lib/catalogMap/picking';
import { create2dMapRenderer } from '../../lib/catalogMap/render/canvas2d';
import { drawLabels, LABEL_FONT } from '../../lib/catalogMap/render/labels';
import { createGlMapRenderer } from '../../lib/catalogMap/render/webgl';

import type { CanvasStage, StageConfig } from '../../lib/canvasStage';
import type { MapModel } from '../../lib/catalogMap/model';
import type { MapRenderer, MapRendererKind } from '../../lib/catalogMap/render/types';

export interface MapCanvasProps {
  model: MapModel;
  presence: Uint8Array;
  matches: ReadonlySet<number> | null;
  selected: number;
  onSelect: (index: number) => void;
  /** Fly the camera to this node (a search pick, a list or panel click); a new object each time. */
  flyTo: { index: number } | null;
  /** `?renderer=2d` forces the Canvas 2D fallback. */
  forceRenderer?: '2d';
  /** Accessible name of the canvas; it points at the list view. */
  label: string;
}

const STAGE_CONFIG: StageConfig = {};
/** Drag past this many px and a press is a pan, not a click. */
const CLICK_SLOP = 5;
const KEY_PAN = 60;

interface Pointer {
  x: number;
  y: number;
}

/**
 * The map itself: a `CanvasStage` drawing through WebGL (instanced) or, failing that, Canvas 2D,
 * with labels on a 2D overlay. The loop runs only while something moves (an ease, a fly-to); a
 * still map costs nothing, and the stage stops it offscreen or in a hidden tab.
 */
export default function MapCanvas({
  model,
  presence,
  matches,
  selected,
  onSelect,
  flyTo,
  forceRenderer,
  label,
}: MapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'auto' | '2d'>(forceRenderer ?? 'auto');
  const [rendererKind, setRendererKind] = useState<MapRendererKind | 'none'>('none');
  const [hovered, setHovered] = useState(-1);

  // Everything the frame loop reads lives in one ref, so the stage is built once per canvas.
  const live = useRef({
    model,
    presence,
    matches,
    selected,
    hovered: -1,
    stage: null as CanvasStage | null,
    camera: null as Camera | null,
    target: null as Camera | null,
    view: { width: 1, height: 1 },
    drawn: createEmphasis(model),
    goal: createEmphasis(model),
    lastFrame: 0,
    /** A fly-to not yet started: the camera may not exist yet (the list's "Show on map"). */
    pendingFocus: -1,
    widths: new Map<string, number>(),
  });

  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  const refreshGoal = useCallback(() => {
    const state = live.current;
    computeEmphasis(
      state.model,
      {
        presence: state.presence,
        focus: state.selected >= 0 ? state.selected : state.hovered,
        matches: state.matches,
      },
      state.goal,
    );
    state.stage?.request();
  }, []);

  useEffect(() => {
    const state = live.current;
    if (state.model !== model) {
      state.model = model;
      state.drawn = createEmphasis(model);
      state.goal = createEmphasis(model);
    }
    state.presence = presence;
    state.matches = matches;
    state.selected = selected;
    refreshGoal();
  }, [model, presence, matches, selected, refreshGoal]);

  // Fly to the selection when asked (not on every hover or click on the canvas itself).
  useEffect(() => {
    if (!flyTo) return;
    live.current.pendingFocus = flyTo.index;
    live.current.stage?.request();
  }, [flyTo]);

  const setup = useCallback(
    (stage: CanvasStage, canvas: HTMLCanvasElement): StageSetup | null => {
      const state = live.current;
      const overlay = overlayRef.current;
      const overlayCtx = overlay?.getContext('2d') ?? null;
      let renderer: MapRenderer | null =
        mode === '2d'
          ? create2dMapRenderer(canvas, state.model)
          : createGlMapRenderer(canvas, state.model);
      if (!renderer && mode === 'auto') {
        // The canvas may now hold a failed WebGL context: a fresh one takes the 2D path.
        setMode('2d');
        return null;
      }
      if (!renderer) return null;
      setRendererKind(renderer.kind);
      state.stage = stage;
      state.lastFrame = 0;

      const measure = (text: string) => {
        const known = state.widths.get(text);
        if (known !== undefined) return known;
        if (!overlayCtx) return text.length * 6.5;
        overlayCtx.font = LABEL_FONT;
        const width = overlayCtx.measureText(text).width;
        state.widths.set(text, width);
        return width;
      };

      const syncView = () => {
        const { cssWidth, cssHeight } = stage.size;
        const view = { width: Math.max(cssWidth, 1), height: Math.max(cssHeight, 1) };
        const first = state.camera === null;
        state.view = view;
        const limits = zoomLimits(state.model.extent, view);
        if (first) state.camera = fitCamera(state.model.extent, view);
        else if (state.camera) state.camera = clampCamera(state.camera, state.model.extent, limits);
        if (state.target) state.target = clampCamera(state.target, state.model.extent, limits);
      };
      syncView();
      computeEmphasis(
        state.model,
        { presence: state.presence, focus: state.selected, matches: state.matches },
        state.goal,
      );
      snap(state.drawn, state.goal);

      let moving = false;
      return {
        onResize: syncView,
        onReducedMotionChange: () => stage.request(),
        draw: ({ size, now }) => {
          if (!renderer) return;
          const dt = state.lastFrame === 0 ? 16 : Math.min(now - state.lastFrame, 100);
          state.lastFrame = now;
          const amount = stage.reducedMotion ? 1 : 1 - Math.exp(-dt / 70);
          const goal = state.model.nodes[state.pendingFocus];
          if (goal && state.camera) {
            state.pendingFocus = -1;
            const limits = zoomLimits(state.model.extent, state.view);
            const around = (state.model.neighbours[goal.index] ?? []).map(
              (index) => state.model.nodes[index]!,
            );
            state.target = focusCamera(state.view, goal, around, limits);
          }

          let cameraSettled = true;
          if (state.target && state.camera) {
            if (stage.reducedMotion || sameCamera(state.camera, state.target)) {
              state.camera = state.target;
              state.target = null;
            } else {
              state.camera = mixCamera(state.camera, state.target, 1 - Math.exp(-dt / 110));
              cameraSettled = false;
            }
          }
          let emphasisSettled = true;
          if (stage.reducedMotion) snap(state.drawn, state.goal);
          else emphasisSettled = easeEmphasis(state.drawn, state.goal, amount);
          moving = !(cameraSettled && emphasisSettled);

          const camera = state.camera ?? fitCamera(state.model.extent, state.view);
          renderer.draw({
            camera,
            view: state.view,
            width: size.width,
            height: size.height,
            emphasis: state.drawn,
          });

          if (overlay && overlayCtx) {
            const focus = state.selected >= 0 ? state.selected : state.hovered;
            const priority: number[] = [];
            if (focus >= 0) priority.push(focus, ...(state.model.neighbours[focus] ?? []));
            if (state.matches) priority.push(...[...state.matches].slice(0, 40));
            if (state.hovered >= 0 && state.hovered !== focus) priority.unshift(state.hovered);
            const labels = placeLabels(state.model, camera, state.view, {
              priority,
              focus,
              alpha: state.drawn.nodeAlpha,
              scale: state.drawn.nodeScale,
              measure,
            });
            drawLabels(overlay, overlayCtx, size, labels);
          }
          if (!moving) state.lastFrame = 0;
        },
        animate: () => moving,
        cleanup: () => {
          renderer?.dispose();
          renderer = null;
          state.stage = null;
        },
      };
    },
    [mode],
  );

  useCanvasStage(canvasRef, STAGE_CONFIG, setup);

  // Pointer input: hover, click to select, drag to pan, wheel and pinch to zoom.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const state = live.current;
    const pointers = new Map<number, Pointer>();
    let pressed: { x: number; y: number; moved: boolean } | null = null;
    let pinch: number | null = null;

    const local = (event: { clientX: number; clientY: number }): Pointer => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const pickable = (index: number) => state.presence[index] === Presence.Shown;
    const pick = (point: Pointer) =>
      state.camera ? nodeAt(state.model, state.camera, state.view, point.x, point.y, pickable) : -1;
    const setCamera = (camera: Camera) => {
      state.camera = clampCamera(
        camera,
        state.model.extent,
        zoomLimits(state.model.extent, state.view),
      );
      state.target = null;
      state.stage?.request();
    };
    const setHover = (index: number) => {
      if (index === state.hovered) return;
      state.hovered = index;
      setHovered(index);
      canvas.style.cursor = index >= 0 ? 'pointer' : 'grab';
      refreshGoal();
    };

    const onDown = (event: PointerEvent) => {
      const point = local(event);
      pointers.set(event.pointerId, point);
      canvas.setPointerCapture?.(event.pointerId);
      if (pointers.size === 1) pressed = { ...point, moved: false };
      else pressed = null;
      pinch = null;
    };
    const onMove = (event: PointerEvent) => {
      const point = local(event);
      const previous = pointers.get(event.pointerId);
      if (!previous) {
        if (event.pointerType === 'mouse') setHover(pick(point));
        return;
      }
      pointers.set(event.pointerId, point);
      if (!state.camera) return;
      if (pointers.size >= 2) {
        const [a, b] = [...pointers.values()] as [Pointer, Pointer];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch !== null && distance > 0) {
          const limits = zoomLimits(state.model.extent, state.view);
          setCamera(
            zoomAround(
              state.camera,
              state.view,
              (a.x + b.x) / 2,
              (a.y + b.y) / 2,
              distance / pinch,
              limits,
            ),
          );
        }
        pinch = distance;
        return;
      }
      if (
        pressed &&
        !pressed.moved &&
        Math.hypot(point.x - pressed.x, point.y - pressed.y) > CLICK_SLOP
      ) {
        pressed.moved = true;
        canvas.style.cursor = 'grabbing';
      }
      if (pressed?.moved)
        setCamera(panBy(state.camera, point.x - previous.x, point.y - previous.y));
    };
    const onUp = (event: PointerEvent) => {
      const point = local(event);
      pointers.delete(event.pointerId);
      if (pressed && !pressed.moved && pointers.size === 0) {
        const index = pick(point);
        onSelectRef.current(index === state.selected ? -1 : index);
      }
      if (pointers.size === 0) {
        pressed = null;
        pinch = null;
        canvas.style.cursor = state.hovered >= 0 ? 'pointer' : 'grab';
      }
    };
    const onLeave = () => {
      if (pointers.size === 0) setHover(-1);
    };
    const onWheel = (event: WheelEvent) => {
      if (!state.camera) return;
      event.preventDefault();
      const point = local(event);
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      const limits = zoomLimits(state.model.extent, state.view);
      setCamera(
        zoomAround(state.camera, state.view, point.x, point.y, Math.exp(-delta * 0.0015), limits),
      );
    };

    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [mode, refreshGoal]);

  const zoomBy = useCallback((factor: number) => {
    const state = live.current;
    if (!state.camera) return;
    const limits = zoomLimits(state.model.extent, state.view);
    state.target = zoomAround(
      state.target ?? state.camera,
      state.view,
      state.view.width / 2,
      state.view.height / 2,
      factor,
      limits,
    );
    state.stage?.request();
  }, []);

  const fit = useCallback(() => {
    const state = live.current;
    state.target = fitCamera(state.model.extent, state.view);
    state.stage?.request();
  }, []);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLCanvasElement>) => {
      const state = live.current;
      if (!state.camera) return;
      const pan = (dx: number, dy: number) => {
        state.target = panBy(state.target ?? state.camera!, dx, dy);
        state.stage?.request();
      };
      switch (event.key) {
        case 'ArrowLeft':
          pan(KEY_PAN, 0);
          break;
        case 'ArrowRight':
          pan(-KEY_PAN, 0);
          break;
        case 'ArrowUp':
          pan(0, KEY_PAN);
          break;
        case 'ArrowDown':
          pan(0, -KEY_PAN);
          break;
        case '+':
        case '=':
          zoomBy(1.4);
          break;
        case '-':
        case '_':
          zoomBy(1 / 1.4);
          break;
        case '0':
          fit();
          break;
        case 'Escape':
          if (state.selected < 0) return;
          onSelect(-1);
          break;
        default:
          return;
      }
      event.preventDefault();
    },
    [fit, onSelect, zoomBy],
  );

  const zoomIn = useCallback(() => zoomBy(1.5), [zoomBy]);
  const zoomOut = useCallback(() => zoomBy(1 / 1.5), [zoomBy]);
  const hoveredNode = hovered >= 0 ? model.nodes[hovered] : undefined;
  return (
    <div
      className="relative h-full min-h-[420px] w-full overflow-hidden rounded-xl border border-zinc-800 bg-[#090909]"
      data-testid="catalog-map-canvas"
      data-renderer={rendererKind}
    >
      <canvas
        key={mode}
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="absolute inset-0 h-full w-full touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-300"
      />
      <canvas
        ref={overlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="absolute right-2 top-2 flex flex-col gap-1">
        <MapButton label="Zoom in" icon={Plus} onClick={zoomIn} />
        <MapButton label="Zoom out" icon={Minus} onClick={zoomOut} />
        <MapButton label="Fit the whole map" icon={Maximize2} onClick={fit} />
      </div>
      <p className="pointer-events-none absolute bottom-2 left-3 text-xs text-zinc-400">
        {hoveredNode ? `${hoveredNode.title} · ${hoveredNode.degree} links` : ''}
      </p>
    </div>
  );
}

function MapButton({
  label,
  icon: Icon,
  onClick,
}: {
  label: string;
  icon: typeof Plus;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid h-9 w-9 place-items-center rounded-md border border-zinc-700 bg-black/70 text-zinc-200 transition hover:border-zinc-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-orange-300"
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}
