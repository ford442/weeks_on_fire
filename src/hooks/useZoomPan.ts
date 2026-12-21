import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from 'react';

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
/** Where a double tap (or double click) zooms to from 1×. */
export const TAP_ZOOM = 2.5;
/** Horizontal travel (CSS px) that counts as a swipe at 1×. */
export const SWIPE_DISTANCE = 50;
const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_SLOP = 30;

export interface ZoomPan {
  scale: number;
  x: number;
  y: number;
}

const RESET: ZoomPan = { scale: 1, x: 0, y: 0 };
const clampScale = (scale: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, scale));

interface Options {
  /** A horizontal swipe at 1×: -1 for left (next), +1 for right (previous). */
  onSwipe: (direction: -1 | 1) => void;
}

interface Point {
  x: number;
  y: number;
}

/**
 * Pointer-event gestures for a still: one finger swipes (at 1×) or pans (zoomed), two fingers
 * pinch, a double tap toggles 1× ↔ 2.5×. Mouse, pen and touch take the same path. Bind
 * `handlers` to the element (with `touch-action: none`) and apply `transform` to the image.
 */
export function useZoomPan({ onSwipe }: Options) {
  const [view, setView] = useState<ZoomPan>(RESET);
  const viewRef = useRef(view);
  useLayoutEffect(() => {
    viewRef.current = view;
  });
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<{
    start: Point;
    origin: ZoomPan;
    pinchDistance?: number;
    moved: boolean;
  } | null>(null);
  const lastTap = useRef<{ at: number; point: Point } | null>(null);

  const reset = useCallback(() => setView(RESET), []);
  const zoomBy = useCallback((factor: number) => {
    setView((current) => {
      const scale = clampScale(current.scale * factor);
      return scale === 1 ? RESET : { ...current, scale };
    });
  }, []);
  const toggleZoom = useCallback(() => {
    setView((current) => (current.scale > 1 ? RESET : { scale: TAP_ZOOM, x: 0, y: 0 }));
  }, []);

  const startGesture = () => {
    const points = [...pointers.current.values()];
    const [a, b] = points;
    if (!a) {
      gesture.current = null;
      return;
    }
    gesture.current = {
      start: b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : a,
      origin: viewRef.current,
      pinchDistance: b ? Math.hypot(a.x - b.x, a.y - b.y) : undefined,
      moved: false,
    };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    startGesture();
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // NotFoundError when the pointer is no longer active (and for synthetic test pointers).
      // Capture only keeps a drag that leaves the stage; the gesture works without it.
    }
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const state = gesture.current;
    if (!state) return;
    const [a, b] = [...pointers.current.values()];
    if (!a) return;
    if (b && state.pinchDistance) {
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const scale = clampScale((state.origin.scale * distance) / state.pinchDistance);
      state.moved = true;
      setView(scale === 1 ? RESET : { ...state.origin, scale });
      return;
    }
    const dx = a.x - state.start.x;
    const dy = a.y - state.start.y;
    if (Math.hypot(dx, dy) > 4) state.moved = true;
    if (state.origin.scale > 1) {
      setView({ ...state.origin, x: state.origin.x + dx, y: state.origin.y + dy });
    }
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const state = gesture.current;
    const end = { x: event.clientX, y: event.clientY };
    const wasSingle = pointers.current.size === 1;
    pointers.current.delete(event.pointerId);
    if (pointers.current.size > 0) {
      startGesture();
      return;
    }
    gesture.current = null;
    if (!state || !wasSingle || state.pinchDistance) return;

    const dx = end.x - state.start.x;
    const dy = end.y - state.start.y;
    if (state.origin.scale === 1 && Math.abs(dx) >= SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
      lastTap.current = null;
      onSwipe(dx < 0 ? -1 : 1);
      return;
    }
    if (state.moved) return;
    const now = event.timeStamp || performance.now();
    const previous = lastTap.current;
    if (
      previous &&
      now - previous.at < DOUBLE_TAP_MS &&
      Math.hypot(end.x - previous.point.x, end.y - previous.point.y) < DOUBLE_TAP_SLOP
    ) {
      lastTap.current = null;
      toggleZoom();
    } else {
      lastTap.current = { at: now, point: end };
    }
  };

  const onPointerCancel = (event: ReactPointerEvent<HTMLElement>) => {
    pointers.current.delete(event.pointerId);
    gesture.current = null;
  };

  const onWheel = (event: ReactWheelEvent<HTMLElement>) => {
    if (!event.ctrlKey && !event.metaKey) return;
    zoomBy(event.deltaY < 0 ? 1.15 : 1 / 1.15);
  };

  return {
    view,
    reset,
    zoomBy,
    toggleZoom,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onWheel },
    transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})`,
  };
}
