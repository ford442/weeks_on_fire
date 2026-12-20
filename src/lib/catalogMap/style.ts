// Colours for the catalog map. Fill = record kind; ring = production status, in the same hue as
// the hub's status badge (`productionStatusMeta[status].color`).
import { productionStatusMeta, type ProductionStatus } from '../status';

import type { CatalogNodeType } from './model';

/** Draw and legend order. */
export const MAP_KINDS: readonly CatalogNodeType[] = [
  'episode',
  'character',
  'cutaway',
  'song',
  'scene',
  'sequence',
  'cartoon',
  'still',
];

export const KIND_META: Record<CatalogNodeType, { label: string; plural: string; color: string }> =
  {
    episode: { label: 'Episode', plural: 'Episodes', color: '#f5f5f4' },
    character: { label: 'Character', plural: 'Characters', color: '#2dd4bf' },
    cutaway: { label: 'Suggestion', plural: 'Suggestions', color: '#facc15' },
    song: { label: 'Song', plural: 'Songs', color: '#f472b6' },
    scene: { label: 'Scene', plural: 'Scenes', color: '#a3e635' },
    sequence: { label: '3D sequence', plural: '3D sequences', color: '#60a5fa' },
    cartoon: { label: 'Cartoon', plural: 'Cartoons', color: '#c084fc' },
    still: { label: 'Still', plural: 'Stills', color: '#94a3b8' },
  };

/** The page background; both renderers clear to it. */
export const MAP_BACKGROUND = '#090909';
export const EDGE_COLOR = '#a1a1aa';
export const EDGE_FOCUS_COLOR = '#fdba74';

export type Rgb = readonly [number, number, number];

/** `#rrggbb` → 0..1 channels. */
export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.replace(/^#/, ''), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

export function kindRgb(type: CatalogNodeType): Rgb {
  return hexToRgb(KIND_META[type].color);
}

/** Null where the record has no production stage (episodes, characters, sequences). */
export function statusRgb(status: ProductionStatus | undefined): Rgb | null {
  return status ? hexToRgb(productionStatusMeta[status].color) : null;
}
