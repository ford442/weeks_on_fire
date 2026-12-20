// The catalog map's data: the codegen'd graph (`catalog-graph.ts`: titles, paths, edges) joined with
// its codegen'd layout (`catalog-map.ts`: positions, degree, status, added, episodes). Pure, so the
// view, the list and the tests share one model.
import { catalogGraph } from '../../data/generated/catalog-graph';
import { catalogMap } from '../../data/generated/catalog-map';

import type { CatalogGraph, CatalogNodeType, CatalogRel } from '../../data/generated/catalog-graph';
import type { CatalogMap } from '../../data/generated/catalog-map';
import type { ProductionStatus } from '../status';

export type { CatalogNodeType, CatalogRel };

export interface MapNode {
  index: number;
  key: string;
  type: CatalogNodeType;
  id: string;
  title: string;
  /** Router path (no basename). */
  path: string;
  /** World units. */
  x: number;
  y: number;
  radius: number;
  degree: number;
  /** No links yet (drawn on the outer bench rings). */
  bench: boolean;
  status?: ProductionStatus;
  /** YYYY-MM-DD. */
  added?: string;
  /** Episode ids the record links to (or is). */
  episodes: readonly string[];
}

export interface MapEdge {
  from: number;
  to: number;
  /** The first relation listed for the pair (a pair can be linked both ways). */
  rel: CatalogRel;
}

export interface MapModel {
  nodes: readonly MapNode[];
  /** One per linked pair of records. */
  edges: readonly MapEdge[];
  /** Distinct neighbour indices per node. */
  neighbours: readonly (readonly number[])[];
  /** Edge indices per node. */
  incident: readonly (readonly number[])[];
  byKey: ReadonlyMap<string, MapNode>;
  /** Half-width of the square every disc lies in. */
  extent: number;
  /** Every `added` date, ascending, once each. */
  dates: readonly string[];
  /** Episode nodes, in catalog order. */
  episodes: readonly MapNode[];
}

/** World radius of a node's disc. Must match `nodeRadius` in scripts/content-index/catalog-map.ts. */
export function nodeRadius(degree: number): number {
  return 6 + 3 * Math.sqrt(degree);
}

export function buildMapModel(graph: CatalogGraph, map: CatalogMap): MapModel {
  if (graph.nodes.length !== map.nodes.length) {
    throw new Error('catalog map: layout and graph disagree; run npm run codegen');
  }
  const nodes = graph.nodes.map((node, index): MapNode => {
    const place = map.nodes[index]!;
    if (place.key !== node.key) {
      throw new Error(
        `catalog map: layout key ${place.key} is not ${node.key}; run npm run codegen`,
      );
    }
    return {
      index,
      key: node.key,
      type: node.type,
      id: node.id,
      title: node.title,
      path: node.path,
      x: place.x,
      y: place.y,
      radius: nodeRadius(place.degree),
      degree: place.degree,
      bench: place.bench === true,
      ...(place.status ? { status: place.status } : {}),
      ...(place.added ? { added: place.added } : {}),
      episodes: place.episodes ?? [],
    };
  });
  const byKey = new Map(nodes.map((node) => [node.key, node]));

  const edges: MapEdge[] = [];
  const seen = new Set<string>();
  const neighbours = nodes.map(() => [] as number[]);
  const incident = nodes.map(() => [] as number[]);
  for (const edge of graph.edges) {
    const from = byKey.get(edge.from)?.index;
    const to = byKey.get(edge.to)?.index;
    if (from === undefined || to === undefined || from === to) continue;
    const pair = from < to ? `${from}|${to}` : `${to}|${from}`;
    if (seen.has(pair)) continue;
    seen.add(pair);
    incident[from]!.push(edges.length);
    incident[to]!.push(edges.length);
    edges.push({ from, to, rel: edge.rel });
    neighbours[from]!.push(to);
    neighbours[to]!.push(from);
  }

  const dates = [...new Set(nodes.flatMap((node) => (node.added ? [node.added] : [])))].sort();

  return {
    nodes,
    edges,
    neighbours,
    incident,
    byKey,
    extent: map.extent,
    dates,
    episodes: nodes.filter((node) => node.type === 'episode'),
  };
}

let shared: MapModel | undefined;

/** The app's catalog, modelled once. */
export function catalogMapModel(): MapModel {
  shared ??= buildMapModel(catalogGraph, catalogMap);
  return shared;
}
