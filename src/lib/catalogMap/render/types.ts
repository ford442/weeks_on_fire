import type { Camera, Viewport } from '../camera';
import type { Emphasis } from '../emphasis';
import type { MapModel } from '../model';

/** One frame of the map: what to draw and from where. */
export interface MapScene {
  camera: Camera;
  /** css px. */
  view: Viewport;
  /** Drawing-buffer size in device px. */
  width: number;
  height: number;
  emphasis: Emphasis;
}

export type MapRendererKind = 'webgl2' | 'webgl' | '2d';

export interface MapRenderer {
  readonly kind: MapRendererKind;
  readonly model: MapModel;
  draw(scene: MapScene): void;
  dispose(): void;
}
