// The map's 2D camera: which world point sits at the middle of the canvas, and how many css px a
// world unit covers. Screen coordinates are css px from the canvas's top-left corner.

export interface Camera {
  x: number;
  y: number;
  /** css px per world unit. */
  zoom: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface ZoomLimits {
  min: number;
  max: number;
}

/** The whole square [-extent, extent]² in view, with `padding` px to spare. */
export function fitCamera(extent: number, view: Viewport, padding = 16): Camera {
  const room = Math.max(1, Math.min(view.width, view.height) - padding * 2);
  return { x: 0, y: 0, zoom: room / (2 * Math.max(extent, 1)) };
}

/** From "fits the whole map" out a little, in to where a single disc fills a good part of the view. */
export function zoomLimits(extent: number, view: Viewport): ZoomLimits {
  const fit = fitCamera(extent, view).zoom;
  return { min: fit * 0.6, max: Math.max(fit * 40, 6) };
}

export function worldToScreen(
  camera: Camera,
  view: Viewport,
  x: number,
  y: number,
): [number, number] {
  return [
    (x - camera.x) * camera.zoom + view.width / 2,
    (y - camera.y) * camera.zoom + view.height / 2,
  ];
}

export function screenToWorld(
  camera: Camera,
  view: Viewport,
  sx: number,
  sy: number,
): [number, number] {
  return [
    (sx - view.width / 2) / camera.zoom + camera.x,
    (sy - view.height / 2) / camera.zoom + camera.y,
  ];
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Zoom by `factor` keeping the world point under (sx, sy) where it is (wheel, pinch, buttons). */
export function zoomAround(
  camera: Camera,
  view: Viewport,
  sx: number,
  sy: number,
  factor: number,
  limits: ZoomLimits,
): Camera {
  const zoom = clamp(camera.zoom * factor, limits.min, limits.max);
  const [wx, wy] = screenToWorld(camera, view, sx, sy);
  return {
    zoom,
    x: wx - (sx - view.width / 2) / zoom,
    y: wy - (sy - view.height / 2) / zoom,
  };
}

/** Move by a screen-space drag. */
export function panBy(camera: Camera, dx: number, dy: number): Camera {
  return { ...camera, x: camera.x - dx / camera.zoom, y: camera.y - dy / camera.zoom };
}

/** Keep the camera's centre over the map. */
export function clampCamera(camera: Camera, extent: number, limits: ZoomLimits): Camera {
  return {
    zoom: clamp(camera.zoom, limits.min, limits.max),
    x: clamp(camera.x, -extent, extent),
    y: clamp(camera.y, -extent, extent),
  };
}

/** Zoom interpolates in log space, so a long zoom feels even. */
export function mixCamera(from: Camera, to: Camera, t: number): Camera {
  const k = clamp(t, 0, 1);
  return {
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k,
    zoom: Math.exp(Math.log(from.zoom) + (Math.log(to.zoom) - Math.log(from.zoom)) * k),
  };
}

export function sameCamera(a: Camera, b: Camera, epsilon = 1e-3): boolean {
  return (
    Math.abs(a.x - b.x) * a.zoom < epsilon * 100 &&
    Math.abs(a.y - b.y) * a.zoom < epsilon * 100 &&
    Math.abs(a.zoom - b.zoom) / b.zoom < epsilon
  );
}

interface Disc {
  x: number;
  y: number;
  radius: number;
}

/**
 * Centre on a disc, zoomed so it and every disc around it (its links) fit with `padding` px to
 * spare. Never closer than a lone disc needs (about a seventh of the view across).
 */
export function focusCamera(
  view: Viewport,
  point: Disc,
  around: readonly Disc[],
  limits: ZoomLimits,
  padding = 48,
): Camera {
  let reachX = point.radius * 7;
  let reachY = point.radius * 7;
  for (const disc of around) {
    reachX = Math.max(reachX, Math.abs(disc.x - point.x) + disc.radius);
    reachY = Math.max(reachY, Math.abs(disc.y - point.y) + disc.radius);
  }
  const zoom = Math.min(
    Math.max(view.width / 2 - padding, 1) / reachX,
    Math.max(view.height / 2 - padding, 1) / reachY,
  );
  return { x: point.x, y: point.y, zoom: clamp(zoom, limits.min, limits.max) };
}
