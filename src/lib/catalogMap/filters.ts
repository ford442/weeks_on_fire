// Which records the map shows, and how that is written in the URL. Everything is in the query
// string, so a filtered view (or a selected record) is a link: /show/map?kind=song&episode=03.
import { PRODUCTION_STATUSES, type ProductionStatus } from '../status';

import { MAP_KINDS } from './style';

import type { CatalogNodeType, MapModel, MapNode } from './model';

export interface MapFilter {
  /** Null: every kind. */
  kinds: ReadonlySet<CatalogNodeType> | null;
  status: ProductionStatus | null;
  /** Episode id. */
  episode: string | null;
  /** Hide records added after this day (YYYY-MM-DD). Records with no date are always there. */
  until: string | null;
}

export const NO_FILTER: MapFilter = { kinds: null, status: null, episode: null, until: null };

export type MapView = 'map' | 'list';

export interface MapUrlState {
  view: MapView;
  filter: MapFilter;
  query: string;
  /** Selected node key. */
  selected: string | null;
}

export function filterActive(filter: MapFilter): boolean {
  return (
    filter.kinds !== null ||
    filter.status !== null ||
    filter.episode !== null ||
    filter.until !== null
  );
}

/** Kept by the kind, status and episode filters (the time scrubber is separate). */
export function passesFilter(node: MapNode, filter: MapFilter): boolean {
  if (filter.kinds && !filter.kinds.has(node.type)) return false;
  if (filter.status && node.status !== filter.status) return false;
  if (filter.episode && !node.episodes.includes(filter.episode)) return false;
  return true;
}

/** Already added on the scrubber's day. */
export function presentAt(node: MapNode, until: string | null): boolean {
  return until === null || node.added === undefined || node.added <= until;
}

export const Presence = {
  /** Not yet added at the scrubber's day: not drawn at all. */
  Absent: 0,
  /** Filtered out: a faint ghost, so the shape of the catalog stays. */
  Ghost: 1,
  Shown: 2,
} as const;

export function presence(model: MapModel, filter: MapFilter): Uint8Array {
  const out = new Uint8Array(model.nodes.length);
  for (const node of model.nodes) {
    out[node.index] = !presentAt(node, filter.until)
      ? Presence.Absent
      : passesFilter(node, filter)
        ? Presence.Shown
        : Presence.Ghost;
  }
  return out;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function parseMapParams(params: URLSearchParams, model: MapModel): MapUrlState {
  const kinds = (params.get('kind') ?? '')
    .split(',')
    .filter((kind): kind is CatalogNodeType => (MAP_KINDS as readonly string[]).includes(kind));
  const status = params.get('status');
  const episode = params.get('episode');
  const until = params.get('until');
  const selected = params.get('node');
  return {
    view: params.get('view') === 'list' ? 'list' : 'map',
    filter: {
      kinds: kinds.length > 0 ? new Set(kinds) : null,
      status:
        status && (PRODUCTION_STATUSES as readonly string[]).includes(status)
          ? (status as ProductionStatus)
          : null,
      episode: episode && model.episodes.some((node) => node.id === episode) ? episode : null,
      until: until && DATE.test(until) ? until : null,
    },
    query: params.get('q') ?? '',
    selected: selected && model.byKey.has(selected) ? selected : null,
  };
}

/** Writes `state` over `params`, leaving any other keys alone. Defaults are left out. */
export function writeMapParams(params: URLSearchParams, state: MapUrlState): URLSearchParams {
  const next = new URLSearchParams(params);
  const put = (key: string, value: string | null) => {
    if (value) next.set(key, value);
    else next.delete(key);
  };
  put('view', state.view === 'list' ? 'list' : null);
  put(
    'kind',
    state.filter.kinds ? MAP_KINDS.filter((kind) => state.filter.kinds?.has(kind)).join(',') : null,
  );
  put('status', state.filter.status);
  put('episode', state.filter.episode);
  put('until', state.filter.until);
  put('q', state.query.trim() || null);
  put('node', state.selected);
  return next;
}
