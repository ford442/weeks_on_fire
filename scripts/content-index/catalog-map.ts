import { CATALOG_NODE_TYPES, nodeKey } from './catalog-graph';

import type { CatalogGraph, CatalogNodeType } from './catalog-graph';
import type { CartoonRecord, ProductionStatus } from './schemas';

/**
 * The catalog map (`/show/map`): a layout of the catalog graph, computed here so the page paints
 * at once and the picture is the same on every build of the same content.
 *
 * Linked records are laid out by a force simulation (repulsion between every pair, springs along
 * edges, gravity toward the middle, then a pass that pushes overlapping discs apart). Records with
 * no link at all wait on "the bench": rings around the core, grouped by kind and sorted by title,
 * so the unused songs and seeds read as a set instead of drifting to the edge of the picture.
 *
 * Reproducible by construction:
 * - each node starts where a hash of its key puts it (adding one record barely moves the rest);
 * - nodes are processed in key order, whatever order the catalog lists them in;
 * - only `+ - * /` and `Math.sqrt` touch coordinates. Those are exactly rounded IEEE operations,
 *   while `Math.sin` / `Math.cos` may differ between engines, so the bench rings use the series
 *   below instead;
 * - coordinates are rounded to a tenth of a unit.
 * `codegen:check` fails when the committed layout is not the one this function returns.
 */

export const MAP_LAYOUT_VERSION = 1;

export interface CatalogMapNodeMeta {
  status?: ProductionStatus;
  /** YYYY-MM-DD. */
  added?: string;
}

export interface CatalogMapNode {
  /** Same key, same order as `catalogGraph.nodes`. */
  key: string;
  x: number;
  y: number;
  /** Links to distinct records, either direction. */
  degree: number;
  /** On the bench: no links yet. */
  bench?: true;
  status?: ProductionStatus;
  added?: string;
  /** Episode ids this record links to (or is, for an episode). */
  episodes?: string[];
}

export interface CatalogMap {
  version: number;
  /** Every node lies within [-extent, extent] on both axes, radii included. */
  extent: number;
  nodes: CatalogMapNode[];
}

/** World units. A node's disc radius; the runtime draws the same size. */
export function nodeRadius(degree: number): number {
  return 6 + 3 * Math.sqrt(degree);
}

const SEED = 0x5eed_2026;
/** Ideal spring length between linked records. */
const SPRING = 46;
const ITERATIONS = 700;
const GRAVITY = 0.035;
const COLLISION_PASSES = 60;
const COLLISION_PAD = 5;
const BENCH_GAP = 60;
const BENCH_ROW = 20;
const BENCH_SPACING = 17;
/** Gap between packed components; also the spiral's pitch per radian. */
const PACK_PAD = 32;

/** FNV-1a over UTF-16 code units: a stable 32-bit seed per key. */
export function hashKey(key: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** mulberry32: integer-only, so the same seed gives the same stream everywhere. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = 6.283185307179586;
const PI = 3.141592653589793;

/**
 * sin and cos from a Taylor series on [-π, π]: arithmetic only, so every engine gets the same
 * bits (`Math.sin` is only required to be close). 14 terms is below 1e-15 error on the range.
 */
export function sinCos(angle: number): [number, number] {
  let a = angle % TAU;
  if (a > PI) a -= TAU;
  if (a < -PI) a += TAU;
  const a2 = a * a;
  let sin = 0;
  let cos = 0;
  let sinTerm = a;
  let cosTerm = 1;
  for (let n = 0; n < 14; n += 1) {
    sin += sinTerm;
    cos += cosTerm;
    sinTerm *= -a2 / ((2 * n + 2) * (2 * n + 3));
    cosTerm *= -a2 / ((2 * n + 1) * (2 * n + 2));
  }
  return [sin, cos];
}

const round1 = (value: number) => {
  const rounded = Math.round(value * 10) / 10;
  return rounded === 0 ? 0 : rounded; // no -0 in the emitted file
};

const typeOrder = new Map<CatalogNodeType, number>(
  CATALOG_NODE_TYPES.map((type, index) => [type, index]),
);

interface Body {
  index: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  mass: number;
  radius: number;
}

/** Force layout of the linked records, in place. `bodies` and `links` are in key order. */
function relax(bodies: Body[], links: ReadonlyArray<[number, number]>): void {
  const n = bodies.length;
  const k2 = SPRING * SPRING;
  const start = SPRING * 2.5;
  for (let iteration = 0; iteration < ITERATIONS; iteration += 1) {
    const temperature = start * (1 - iteration / ITERATIONS) + 0.5;
    for (const body of bodies) {
      body.dx = 0;
      body.dy = 0;
    }
    for (let i = 0; i < n; i += 1) {
      const a = bodies[i]!;
      for (let j = i + 1; j < n; j += 1) {
        const b = bodies[j]!;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy + 0.01;
        // Heavier (busier) records push harder, so hubs get room around them.
        const push = (k2 * a.mass * b.mass) / d2;
        a.dx += dx * push;
        a.dy += dy * push;
        b.dx -= dx * push;
        b.dy -= dy * push;
      }
    }
    for (const [from, to] of links) {
      const a = bodies[from]!;
      const b = bodies[to]!;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d = Math.sqrt(dx * dx + dy * dy) + 0.01;
      const pull = d / SPRING;
      a.dx -= dx * pull;
      a.dy -= dy * pull;
      b.dx += dx * pull;
      b.dy += dy * pull;
    }
    for (const body of bodies) {
      body.dx -= body.x * GRAVITY * body.mass;
      body.dy -= body.y * GRAVITY * body.mass;
      const length = Math.sqrt(body.dx * body.dx + body.dy * body.dy);
      if (length > 0) {
        const step = Math.min(length, temperature) / length;
        body.x += body.dx * step;
        body.y += body.dy * step;
      }
    }
  }

  // Discs must not overlap: push each overlapping pair apart along the line between them.
  for (let pass = 0; pass < COLLISION_PASSES; pass += 1) {
    let moved = false;
    for (let i = 0; i < n; i += 1) {
      const a = bodies[i]!;
      for (let j = i + 1; j < n; j += 1) {
        const b = bodies[j]!;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const min = a.radius + b.radius + COLLISION_PAD;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min) continue;
        const d = Math.sqrt(d2) || 0.01;
        const shift = (min - d) / 2 / d;
        const ux = d2 === 0 ? 0.01 : dx;
        a.x += ux * shift;
        a.y += dy * shift;
        b.x -= ux * shift;
        b.y -= dy * shift;
        moved = true;
      }
    }
    if (!moved) break;
  }
}

/** Connected components of the linked nodes, largest first (ties: smallest key index first). */
function components(linked: readonly number[], neighbours: ReadonlyArray<Set<number>>): number[][] {
  const seen = new Set<number>();
  const found: number[][] = [];
  for (const start of linked) {
    if (seen.has(start)) continue;
    const members: number[] = [];
    const queue = [start];
    seen.add(start);
    while (queue.length > 0) {
      const index = queue.shift()!;
      members.push(index);
      for (const other of [...neighbours[index]!].sort((a, b) => a - b)) {
        if (seen.has(other)) continue;
        seen.add(other);
        queue.push(other);
      }
    }
    found.push(members.sort((a, b) => a - b));
  }
  return found.sort((a, b) => b.length - a.length || a[0]! - b[0]!);
}

/** Force layout of one component, centred on its centroid. */
function layoutComponent(
  members: readonly number[],
  byKey: ReadonlyArray<{ key: string }>,
  neighbours: ReadonlyArray<Set<number>>,
  degree: readonly number[],
): Array<{ index: number; x: number; y: number }> {
  // Spread the starting square with the number of bodies so the first iterations are not a crush.
  const half = SPRING * Math.sqrt(members.length) * 0.8;
  const bodies: Body[] = members.map((index) => {
    const random = mulberry32(hashKey(byKey[index]!.key) ^ SEED);
    return {
      index,
      x: (random() * 2 - 1) * half,
      y: (random() * 2 - 1) * half,
      dx: 0,
      dy: 0,
      mass: 1 + Math.sqrt(degree[index]!) * 0.3,
      radius: nodeRadius(degree[index]!),
    };
  });
  const bodyOf = new Map(bodies.map((body, position) => [body.index, position]));
  const links: Array<[number, number]> = [];
  for (const index of members) {
    for (const other of [...neighbours[index]!].sort((a, b) => a - b)) {
      if (other > index) links.push([bodyOf.get(index)!, bodyOf.get(other)!]);
    }
  }
  relax(bodies, links);

  let cx = 0;
  let cy = 0;
  for (const body of bodies) {
    cx += body.x;
    cy += body.y;
  }
  cx /= bodies.length;
  cy /= bodies.length;
  return bodies.map((body) => ({ index: body.index, x: body.x - cx, y: body.y - cy }));
}

interface Disc {
  x: number;
  y: number;
  r: number;
}

/**
 * Where to put a component: the first point on an outward spiral (from the middle) where each of
 * its discs clears every disc already down. Disc-by-disc rather than bounding circles, so a small
 * component can tuck into the bay of a long, thin one.
 */
function findSpot(discs: readonly Disc[], placed: readonly Disc[]): { x: number; y: number } {
  if (placed.length === 0) return { x: 0, y: 0 };
  for (let step = 0; ; step += 1) {
    const angle = step * 0.08;
    const distance = PACK_PAD * angle;
    const [sin, cos] = sinCos(angle);
    const x = distance * cos;
    const y = distance * sin;
    const clear = discs.every((disc) =>
      placed.every((other) => {
        const dx = x + disc.x - other.x;
        const dy = y + disc.y - other.y;
        const min = disc.r + other.r + PACK_PAD;
        return dx * dx + dy * dy >= min * min;
      }),
    );
    if (clear) return { x, y };
  }
}

export interface CatalogMapInput {
  graph: CatalogGraph;
  /** Status and `added` per node key, where the record has them. */
  meta: ReadonlyMap<string, CatalogMapNodeMeta>;
}

export function buildCatalogMap({ graph, meta }: CatalogMapInput): CatalogMap {
  const byKey = [...graph.nodes].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  const slot = new Map(byKey.map((node, index) => [node.key, index]));

  // Degree counts distinct neighbours: an episode that inserts a cutaway the cutaway also names is
  // one link, not two.
  const neighbours = byKey.map(() => new Set<number>());
  const episodes = byKey.map(() => new Set<string>());
  for (const edge of graph.edges) {
    const from = slot.get(edge.from);
    const to = slot.get(edge.to);
    if (from === undefined || to === undefined || from === to) continue;
    neighbours[from]!.add(to);
    neighbours[to]!.add(from);
    const fromNode = byKey[from]!;
    const toNode = byKey[to]!;
    if (toNode.type === 'episode') episodes[from]!.add(toNode.id);
    if (fromNode.type === 'episode') episodes[to]!.add(fromNode.id);
  }
  byKey.forEach((node, index) => {
    if (node.type === 'episode') episodes[index]!.add(node.id);
  });

  const degree = neighbours.map((set) => set.size);
  const linked = byKey.flatMap((_, index) => (degree[index]! > 0 ? [index] : []));
  const benched = byKey.flatMap((_, index) => (degree[index] === 0 ? [index] : []));

  // Each connected component is laid out on its own, then the components are packed: the largest
  // in the middle, the rest placed along a spiral at the first spot clear of those already down.
  const position = byKey.map(() => ({ x: 0, y: 0 }));
  const placed: Disc[] = [];
  let core = 0;
  for (const component of components(linked, neighbours)) {
    const local = layoutComponent(component, byKey, neighbours, degree);
    const discs = local.map(({ index, x, y }) => ({ x, y, r: nodeRadius(degree[index]!) }));
    const spot = findSpot(discs, placed);
    local.forEach(({ index, x, y }, i) => {
      const px = x + spot.x;
      const py = y + spot.y;
      const r = discs[i]!.r;
      position[index] = { x: px, y: py };
      placed.push({ x: px, y: py, r });
      core = Math.max(core, Math.sqrt(px * px + py * py) + r);
    });
  }

  // The bench: rings outside the core, filled in kind order then title, starting at twelve o'clock.
  benched.sort((a, b) => {
    const nodeA = byKey[a]!;
    const nodeB = byKey[b]!;
    const byType = (typeOrder.get(nodeA.type) ?? 0) - (typeOrder.get(nodeB.type) ?? 0);
    if (byType !== 0) return byType;
    // Code-unit order, not localeCompare: collation tables differ between ICU builds.
    const titleA = nodeA.title.toLowerCase();
    const titleB = nodeB.title.toLowerCase();
    if (titleA !== titleB) return titleA < titleB ? -1 : 1;
    return nodeA.key < nodeB.key ? -1 : 1;
  });
  let ring = core + BENCH_GAP;
  let seated = 0;
  while (seated < benched.length) {
    const capacity = Math.max(1, Math.floor((TAU * ring) / BENCH_SPACING));
    const count = Math.min(capacity, benched.length - seated);
    for (let i = 0; i < count; i += 1) {
      // Spread a part-filled last ring over the whole circle.
      const [sin, cos] = sinCos((TAU * i) / count - PI / 2);
      position[benched[seated + i]!] = { x: ring * cos, y: ring * sin };
    }
    seated += count;
    ring += BENCH_ROW;
  }

  let extent = 0;
  byKey.forEach((_, index) => {
    const { x, y } = position[index]!;
    const r = nodeRadius(degree[index]!);
    extent = Math.max(extent, Math.abs(x) + r, Math.abs(y) + r);
  });

  const nodes = graph.nodes.map((node): CatalogMapNode => {
    const index = slot.get(node.key)!;
    const { x, y } = position[index]!;
    const own = meta.get(node.key);
    const linkedEpisodes = [...episodes[index]!].sort();
    return {
      key: node.key,
      x: round1(x),
      y: round1(y),
      degree: degree[index]!,
      ...(degree[index] === 0 ? { bench: true as const } : {}),
      ...(own?.status ? { status: own.status } : {}),
      ...(own?.added ? { added: own.added } : {}),
      ...(linkedEpisodes.length > 0 ? { episodes: linkedEpisodes } : {}),
    };
  });

  return { version: MAP_LAYOUT_VERSION, extent: Math.ceil(extent + 10), nodes };
}

/**
 * A cartoon seed's lane status, on the production scale the map rings use. Promotion is the
 * cartoon lane's sign-off (the winner moves on to Suggestions), so it reads as approved.
 */
export function cartoonProductionStatus(
  status: 'seed' | 'sketched' | 'ready-to-generate' | 'promoted',
): ProductionStatus {
  switch (status) {
    case 'seed':
    case 'sketched':
      return 'suggested';
    case 'ready-to-generate':
      return 'ready-to-generate';
    case 'promoted':
      return 'approved';
  }
}

export interface CatalogMapMetaSources {
  songs: ReadonlyArray<{ id: string; status: ProductionStatus; added: string }>;
  cutaways: ReadonlyArray<{ id: string; status: ProductionStatus; added?: string }>;
  sceneBoards: ReadonlyArray<{ id: string; status: ProductionStatus }>;
  gallery: ReadonlyArray<{ id: string; status: ProductionStatus; added?: string }>;
  cartoons: ReadonlyArray<Pick<CartoonRecord, 'id' | 'status' | 'added'>>;
  sequences: ReadonlyArray<{ id: string; added?: string }>;
}

/**
 * Status and `added` per graph key. Episodes and characters carry neither (an episode's status
 * is its own vocabulary, not a production stage); sequences have a date but no stage.
 */
export function catalogMapMeta(sources: CatalogMapMetaSources): Map<string, CatalogMapNodeMeta> {
  const meta = new Map<string, CatalogMapNodeMeta>();
  for (const song of sources.songs) {
    meta.set(nodeKey('song', song.id), { status: song.status, added: song.added });
  }
  for (const cutaway of sources.cutaways) {
    meta.set(nodeKey('cutaway', cutaway.id), { status: cutaway.status, added: cutaway.added });
  }
  for (const board of sources.sceneBoards) {
    meta.set(nodeKey('scene', board.id), { status: board.status });
  }
  for (const still of sources.gallery) {
    meta.set(nodeKey('still', still.id), { status: still.status, added: still.added });
  }
  for (const cartoon of sources.cartoons) {
    meta.set(nodeKey('cartoon', cartoon.id), {
      status: cartoonProductionStatus(cartoon.status),
      added: cartoon.added,
    });
  }
  for (const sequence of sources.sequences) {
    meta.set(nodeKey('sequence', sequence.id), { added: sequence.added });
  }
  return meta;
}
