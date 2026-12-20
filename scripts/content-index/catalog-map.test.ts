import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { catalogGraph } from '../../src/data/generated/catalog-graph';
import { catalogMap } from '../../src/data/generated/catalog-map';

import { buildCatalogGraph } from './catalog-graph';
import {
  buildCatalogMap,
  cartoonProductionStatus,
  catalogMapMeta,
  hashKey,
  mulberry32,
  nodeRadius,
  sinCos,
  type CatalogMap,
} from './catalog-map';
import {
  loadCartoons,
  loadCharacters,
  loadCutaways,
  loadEpisodes,
  loadGallery,
  loadProductions,
  loadSceneBoards,
  loadSequences,
  loadSongs,
} from './load';

import type { CatalogGraph, CatalogNodeType } from './catalog-graph';

/** A small catalog: one hub episode, a promoted cartoon, a two-record island and a bench. */
function fixtureGraph(): CatalogGraph {
  const node = (type: CatalogNodeType, id: string, title = id) => ({
    key: `${type}:${id}`,
    type,
    id,
    title,
    path: `/show/${type}/${id}`,
  });
  return {
    nodes: [
      node('song', 'torch', 'Torch'),
      node('song', 'unused-b', 'B side'),
      node('song', 'unused-a', 'A side'),
      node('song', 'island', 'Island'),
      node('cutaway', 'well-fall', 'Well Fall'),
      node('cutaway', 'island', 'Island'),
      node('cutaway', 'lonely', 'Lonely'),
      node('episode', '03', 'Laser Serpent Skirmish'),
      node('character', 'rubella', 'Rubella Vale'),
      node('character', 'lillith', 'Lillith Vale'),
      node('cartoon', 'hold-music', 'Hold Music'),
      node('cartoon', 'seed', 'Seed'),
      node('sequence', 'lattice', 'Lattice'),
    ],
    edges: [
      { from: 'cutaway:well-fall', to: 'song:torch', rel: 'song' },
      { from: 'cutaway:well-fall', to: 'character:rubella', rel: 'character' },
      { from: 'cutaway:well-fall', to: 'episode:03', rel: 'episode' },
      // The same pair twice (a cutaway names its episode; the episode inserts it): one link.
      { from: 'episode:03', to: 'cutaway:well-fall', rel: 'insert' },
      { from: 'song:torch', to: 'episode:03', rel: 'episode' },
      { from: 'episode:03', to: 'character:lillith', rel: 'character' },
      { from: 'cartoon:hold-music', to: 'cutaway:well-fall', rel: 'promotion' },
      { from: 'sequence:lattice', to: 'cutaway:well-fall', rel: 'related' },
      { from: 'cutaway:island', to: 'song:island', rel: 'song' },
    ],
  };
}

const fixtureMeta = new Map([
  ['song:torch', { status: 'final' as const, added: '2026-01-02' }],
  ['cutaway:well-fall', { status: 'in-edit' as const }],
  ['cartoon:hold-music', { status: 'approved' as const, added: '2026-03-04' }],
]);

const byKey = (map: CatalogMap) => new Map(map.nodes.map((node) => [node.key, node]));

describe('deterministic helpers', () => {
  it('sinCos matches Math.sin / Math.cos to within 1e-12 on and off the principal range', () => {
    for (const angle of [-7.5, -Math.PI, -1, 0, 0.3, 1.5707963267948966, 3, Math.PI, 6.2, 40]) {
      const [sin, cos] = sinCos(angle);
      expect(Math.abs(sin - Math.sin(angle))).toBeLessThan(1e-12);
      expect(Math.abs(cos - Math.cos(angle))).toBeLessThan(1e-12);
    }
  });

  it('hashKey and mulberry32 give fixed streams', () => {
    expect(hashKey('song:torch')).toBe(hashKey('song:torch'));
    expect(hashKey('song:torch')).not.toBe(hashKey('song:torcH'));
    const a = mulberry32(42);
    const b = mulberry32(42);
    const first = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(first);
    for (const value of first) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('maps cartoon lane statuses onto production stages', () => {
    expect(cartoonProductionStatus('seed')).toBe('suggested');
    expect(cartoonProductionStatus('sketched')).toBe('suggested');
    expect(cartoonProductionStatus('ready-to-generate')).toBe('ready-to-generate');
    expect(cartoonProductionStatus('promoted')).toBe('approved');
  });
});

describe('buildCatalogMap', () => {
  const map = buildCatalogMap({ graph: fixtureGraph(), meta: fixtureMeta });
  const nodes = byKey(map);

  it('keeps the graph node order and keys', () => {
    expect(map.nodes.map((node) => node.key)).toEqual(fixtureGraph().nodes.map((n) => n.key));
  });

  it('is reproducible: same input, same positions (snapshot)', () => {
    expect(buildCatalogMap({ graph: fixtureGraph(), meta: fixtureMeta })).toEqual(map);
    expect(map.nodes.map(({ key, x, y }) => `${key} ${x} ${y}`)).toMatchSnapshot();
    expect(map.extent).toMatchSnapshot();
  });

  it('does not depend on the order the catalog lists records or edges in', () => {
    const graph = fixtureGraph();
    const shuffled = buildCatalogMap({
      graph: { nodes: [...graph.nodes].reverse(), edges: [...graph.edges].reverse() },
      meta: fixtureMeta,
    });
    const positions = (m: CatalogMap) =>
      Object.fromEntries(m.nodes.map((node) => [node.key, [node.x, node.y]]));
    expect(positions(shuffled)).toEqual(positions(map));
  });

  it('counts distinct neighbours as degree and benches records with none', () => {
    expect(nodes.get('cutaway:well-fall')?.degree).toBe(5);
    expect(nodes.get('episode:03')?.degree).toBe(3);
    expect(nodes.get('song:unused-a')).toMatchObject({ degree: 0, bench: true });
    expect(nodes.get('cutaway:well-fall')?.bench).toBeUndefined();
  });

  it('carries status, added and linked episodes', () => {
    expect(nodes.get('song:torch')).toMatchObject({
      status: 'final',
      added: '2026-01-02',
      episodes: ['03'],
    });
    expect(nodes.get('episode:03')?.episodes).toEqual(['03']);
    expect(nodes.get('character:lillith')?.episodes).toEqual(['03']);
    expect(nodes.get('character:rubella')?.episodes).toBeUndefined();
    expect(nodes.get('sequence:lattice')?.status).toBeUndefined();
  });

  it('never overlaps two discs, and keeps every disc inside the extent', () => {
    for (const a of map.nodes) {
      const ra = nodeRadius(a.degree);
      expect(Math.abs(a.x) + ra).toBeLessThanOrEqual(map.extent);
      expect(Math.abs(a.y) + ra).toBeLessThanOrEqual(map.extent);
      for (const b of map.nodes) {
        if (a === b) continue;
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        expect(distance).toBeGreaterThan(ra + nodeRadius(b.degree));
      }
    }
  });

  it('seats the bench outside every linked record, in kind then title order', () => {
    const linkedReach = Math.max(
      ...map.nodes.filter((n) => !n.bench).map((n) => Math.hypot(n.x, n.y)),
    );
    const bench = map.nodes.filter((node) => node.bench);
    for (const node of bench) expect(Math.hypot(node.x, node.y)).toBeGreaterThan(linkedReach);
    // Clockwise from twelve o'clock: songs by title (A side before B side), then cutaways, ...
    const angle = (n: { x: number; y: number }) =>
      (Math.atan2(n.y, n.x) + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
    const seated = [...bench].sort((a, b) => angle(a) - angle(b)).map((n) => n.key);
    expect(seated).toEqual(['song:unused-a', 'song:unused-b', 'cutaway:lonely', 'cartoon:seed']);
  });
});

describe('the committed catalog map', () => {
  it('lines up with the catalog graph, node for node', () => {
    expect(catalogMap.nodes.map((node) => node.key)).toEqual(
      catalogGraph.nodes.map((node) => node.key),
    );
  });

  it('is the layout codegen builds from content/ today', () => {
    const repoRoot = join(import.meta.dirname, '../..');
    const songs = loadSongs(repoRoot);
    const cutaways = loadCutaways(repoRoot);
    const sceneBoards = loadSceneBoards(repoRoot);
    const gallery = loadGallery(repoRoot);
    const cartoons = loadCartoons(repoRoot);
    const sequences = loadSequences(repoRoot);
    const graph = buildCatalogGraph({
      songs,
      cutaways,
      sceneBoards,
      gallery,
      episodes: loadEpisodes(repoRoot),
      characters: loadCharacters(repoRoot),
      cartoons,
      sequences,
      productions: loadProductions(repoRoot),
    });
    const built = buildCatalogMap({
      graph,
      meta: catalogMapMeta({ songs, cutaways, sceneBoards, gallery, cartoons, sequences }),
    });
    expect(built).toEqual(catalogMap);
  });
});
