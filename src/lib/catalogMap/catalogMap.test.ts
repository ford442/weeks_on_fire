import { describe, expect, it } from 'vitest';

import { catalogGraph } from '../../data/generated/catalog-graph';

import {
  clampCamera,
  fitCamera,
  focusCamera,
  mixCamera,
  panBy,
  sameCamera,
  screenToWorld,
  worldToScreen,
  zoomAround,
  zoomLimits,
} from './camera';
import { approach, computeEmphasis, createEmphasis, easeEmphasis, GHOST_ALPHA } from './emphasis';
import {
  filterActive,
  NO_FILTER,
  parseMapParams,
  presence,
  Presence,
  writeMapParams,
} from './filters';
import { buildMapModel, catalogMapModel, nodeRadius } from './model';
import { clipLabel, discPx, MIN_DISC_PX, nodeAt, placeLabels } from './picking';
import { hexToRgb, KIND_META, MAP_KINDS } from './style';

import type { CatalogGraph } from '../../data/generated/catalog-graph';
import type { CatalogMap } from '../../data/generated/catalog-map';

/**
 *   song:a ── cutaway:a ── character:x
 *                 │
 *             episode:01 ── song:b (added later)
 *   cartoon:z (bench)
 */
const graph: CatalogGraph = {
  nodes: [
    { key: 'song:a', type: 'song', id: 'a', title: 'Song A', path: '/show/songs/a' },
    { key: 'song:b', type: 'song', id: 'b', title: 'Song B', path: '/show/songs/b' },
    { key: 'cutaway:a', type: 'cutaway', id: 'a', title: 'Cut A', path: '/show/suggestions/a' },
    { key: 'episode:01', type: 'episode', id: '01', title: 'Pilot', path: '/show/episodes/01' },
    { key: 'character:x', type: 'character', id: 'x', title: 'X', path: '/show/characters/x' },
    { key: 'cartoon:z', type: 'cartoon', id: 'z', title: 'Zed', path: '/show/cartoons/z' },
  ],
  edges: [
    { from: 'cutaway:a', to: 'song:a', rel: 'song' },
    { from: 'cutaway:a', to: 'character:x', rel: 'character' },
    { from: 'cutaway:a', to: 'episode:01', rel: 'episode' },
    { from: 'episode:01', to: 'cutaway:a', rel: 'insert' },
    { from: 'song:b', to: 'episode:01', rel: 'episode' },
  ],
};

const layout: CatalogMap = {
  version: 1,
  extent: 200,
  nodes: [
    { key: 'song:a', x: -100, y: 0, degree: 1, status: 'final', added: '2026-01-01' },
    {
      key: 'song:b',
      x: 100,
      y: 50,
      degree: 1,
      status: 'generated',
      added: '2026-03-01',
      episodes: ['01'],
    },
    {
      key: 'cutaway:a',
      x: 0,
      y: 0,
      degree: 3,
      status: 'in-edit',
      added: '2026-01-01',
      episodes: ['01'],
    },
    { key: 'episode:01', x: 50, y: 50, degree: 2, episodes: ['01'] },
    { key: 'character:x', x: 0, y: -80, degree: 1 },
    {
      key: 'cartoon:z',
      x: 0,
      y: 180,
      degree: 0,
      bench: true,
      status: 'suggested',
      added: '2026-02-01',
    },
  ],
};

const model = buildMapModel(graph, layout);
const index = (key: string) => model.byKey.get(key)!.index;

describe('buildMapModel', () => {
  it('joins the layout to the graph and dedupes links that run both ways', () => {
    expect(model.nodes).toHaveLength(6);
    expect(model.edges).toHaveLength(4);
    expect(model.neighbours[index('cutaway:a')]?.map((i) => model.nodes[i]!.key).sort()).toEqual([
      'character:x',
      'episode:01',
      'song:a',
    ]);
    expect(model.nodes[index('cutaway:a')]).toMatchObject({
      radius: nodeRadius(3),
      status: 'in-edit',
      episodes: ['01'],
      bench: false,
    });
    expect(model.nodes[index('cartoon:z')]?.bench).toBe(true);
  });

  it('lists added dates once each, ascending, and the episodes', () => {
    expect(model.dates).toEqual(['2026-01-01', '2026-02-01', '2026-03-01']);
    expect(model.episodes.map((node) => node.key)).toEqual(['episode:01']);
  });

  it('refuses a layout from another catalog', () => {
    expect(() => buildMapModel(graph, { ...layout, nodes: layout.nodes.slice(1) })).toThrow(
      /npm run codegen/,
    );
    const swapped = [layout.nodes[1]!, layout.nodes[0]!, ...layout.nodes.slice(2)];
    expect(() => buildMapModel(graph, { ...layout, nodes: swapped })).toThrow(/npm run codegen/);
  });

  it('models the real catalog', () => {
    const real = catalogMapModel();
    expect(real.nodes).toHaveLength(catalogGraph.nodes.length);
    expect(real.episodes.length).toBeGreaterThan(0);
    for (const node of real.nodes) {
      expect(Math.abs(node.x) + node.radius).toBeLessThanOrEqual(real.extent);
      expect(node.bench).toBe(node.degree === 0);
    }
  });
});

describe('filters and the URL', () => {
  it('ghosts filtered records and leaves out ones not added yet', () => {
    const shown = presence(model, { ...NO_FILTER, kinds: new Set(['song']), until: '2026-02-15' });
    expect(shown[index('song:a')]).toBe(Presence.Shown);
    expect(shown[index('song:b')]).toBe(Presence.Absent);
    expect(shown[index('cutaway:a')]).toBe(Presence.Ghost);
    // No date: always there.
    expect(shown[index('character:x')]).toBe(Presence.Ghost);
  });

  it('filters by status and by episode', () => {
    const byStatus = presence(model, { ...NO_FILTER, status: 'final' });
    expect(byStatus[index('song:a')]).toBe(Presence.Shown);
    expect(byStatus[index('cutaway:a')]).toBe(Presence.Ghost);
    const byEpisode = presence(model, { ...NO_FILTER, episode: '01' });
    expect(
      model.nodes.filter((n) => byEpisode[n.index] === Presence.Shown).map((n) => n.key),
    ).toEqual(['song:b', 'cutaway:a', 'episode:01']);
  });

  it('reads and writes the query string, ignoring values that are not real', () => {
    const state = parseMapParams(
      new URLSearchParams(
        'view=list&kind=song,nope,cutaway&status=final&episode=01&until=2026-02-01&q=marble&node=song:a&keep=1',
      ),
      model,
    );
    expect(state.view).toBe('list');
    expect([...(state.filter.kinds ?? [])]).toEqual(['song', 'cutaway']);
    expect(state.filter).toMatchObject({ status: 'final', episode: '01', until: '2026-02-01' });
    expect(state.query).toBe('marble');
    expect(state.selected).toBe('song:a');
    expect(filterActive(state.filter)).toBe(true);

    const written = writeMapParams(new URLSearchParams('keep=1'), state);
    expect(written.get('kind')).toBe('cutaway,song');
    expect(written.get('keep')).toBe('1');
    expect(parseMapParams(written, model)).toEqual(state);

    const junk = parseMapParams(
      new URLSearchParams('status=done&episode=99&until=soon&node=song:nope&view=grid'),
      model,
    );
    expect(junk).toEqual({ view: 'map', filter: NO_FILTER, query: '', selected: null });
    expect(filterActive(junk.filter)).toBe(false);
    expect([...writeMapParams(new URLSearchParams('view=list&q=x'), junk).keys()]).toEqual([]);
  });
});

describe('camera', () => {
  const view = { width: 800, height: 600 };

  it('fits the map and maps screen and world both ways', () => {
    const camera = fitCamera(200, view, 20);
    expect(camera.zoom).toBeCloseTo(560 / 400);
    const [sx, sy] = worldToScreen(camera, view, 100, -50);
    expect(screenToWorld(camera, view, sx, sy)).toEqual([100, -50]);
    expect(worldToScreen(camera, view, 0, 0)).toEqual([400, 300]);
  });

  it('zooms around the pointer without moving the point under it', () => {
    const camera = fitCamera(200, view);
    const limits = zoomLimits(200, view);
    const zoomed = zoomAround(camera, view, 600, 120, 2, limits);
    expect(zoomed.zoom).toBeCloseTo(camera.zoom * 2);
    const before = screenToWorld(camera, view, 600, 120);
    const after = screenToWorld(zoomed, view, 600, 120);
    expect(after[0]).toBeCloseTo(before[0]);
    expect(after[1]).toBeCloseTo(before[1]);
    expect(zoomAround(camera, view, 0, 0, 1e6, limits).zoom).toBe(limits.max);
    expect(zoomAround(camera, view, 0, 0, 1e-6, limits).zoom).toBe(limits.min);
  });

  it('pans, clamps and eases', () => {
    const camera = { x: 0, y: 0, zoom: 2 };
    expect(panBy(camera, 20, -10)).toEqual({ x: -10, y: 5, zoom: 2 });
    expect(clampCamera({ x: 900, y: -900, zoom: 99 }, 200, { min: 1, max: 4 })).toEqual({
      x: 200,
      y: -200,
      zoom: 4,
    });
    const target = { x: 100, y: 50, zoom: 8 };
    expect(mixCamera(camera, target, 0)).toEqual(camera);
    expect(mixCamera(camera, target, 1).zoom).toBeCloseTo(8);
    expect(mixCamera(camera, target, 0.5).zoom).toBeCloseTo(4); // log space
    expect(sameCamera(target, { ...target, x: 100.00001 })).toBe(true);
    expect(sameCamera(camera, target)).toBe(false);
  });

  it('frames a record with everything it links to', () => {
    const limits = { min: 0.01, max: 100 };
    const hub = { x: 0, y: 0, radius: 10 };
    const camera = focusCamera(view, hub, [{ x: 300, y: 0, radius: 10 }], limits, 40);
    expect(camera).toMatchObject({ x: 0, y: 0 });
    expect(camera.zoom).toBeCloseTo(360 / 310);
    // Alone, it stops at about a seventh of the view.
    expect(focusCamera(view, hub, [], limits, 40).zoom).toBeCloseTo(260 / 70);
  });
});

describe('emphasis', () => {
  const all = presence(model, NO_FILTER);

  it('shows every present record at full strength with nothing focused', () => {
    const out = computeEmphasis(
      model,
      { presence: all, focus: -1, matches: null },
      createEmphasis(model),
    );
    expect([...out.nodeAlpha]).toEqual(model.nodes.map(() => 1));
    expect([...out.edgeFocus]).toEqual(model.edges.map(() => 0));
  });

  it('lights a focused record and its links, and dims the rest', () => {
    const focus = index('cutaway:a');
    const out = computeEmphasis(
      model,
      { presence: all, focus, matches: null },
      createEmphasis(model),
    );
    expect(out.nodeScale[focus]).toBeGreaterThan(1.3);
    expect(out.nodeAlpha[index('song:a')]).toBe(1);
    expect(out.nodeAlpha[index('cartoon:z')]).toBeLessThan(0.5);
    model.edges.forEach((edge, e) => {
      const touches = edge.from === focus || edge.to === focus;
      expect(out.edgeFocus[e]).toBe(touches ? 1 : 0);
    });
  });

  it('keeps a ghosted neighbour readable, and grows search hits', () => {
    const songsOnly = presence(model, { ...NO_FILTER, kinds: new Set(['song']) });
    const focus = index('song:a');
    const out = computeEmphasis(
      model,
      { presence: songsOnly, focus, matches: new Set([index('song:b')]) },
      createEmphasis(model),
    );
    expect(out.nodeAlpha[index('cutaway:a')]).toBeGreaterThan(0.5);
    expect(out.nodeAlpha[index('cartoon:z')]).toBeCloseTo(GHOST_ALPHA * 0.28);
    expect(out.nodeScale[index('song:b')]).toBeCloseTo(1.3);
  });

  it('draws nothing for a record not added yet, and grows it in', () => {
    const early = presence(model, { ...NO_FILTER, until: '2026-01-15' });
    const goal = computeEmphasis(
      model,
      { presence: early, focus: -1, matches: null },
      createEmphasis(model),
    );
    const b = index('song:b');
    expect(goal.nodeAlpha[b]).toBe(0);
    expect(goal.nodeScale[b]).toBe(0);
    const drawn = createEmphasis(model);
    let settled = false;
    for (let frame = 0; frame < 200 && !settled; frame += 1)
      settled = easeEmphasis(drawn, goal, 0.2);
    expect(settled).toBe(true);
    expect([...drawn.nodeAlpha]).toEqual([...goal.nodeAlpha]);
  });

  it('approach eases toward the target and snaps once close', () => {
    const current = new Float32Array([0, 1]);
    const target = new Float32Array([1, 1]);
    expect(approach(current, target, 0.5)).toBe(false);
    expect(current[0]).toBeCloseTo(0.5);
    for (let i = 0; i < 20; i += 1) approach(current, target, 0.5);
    expect(approach(current, target, 0.5)).toBe(true);
    expect(current[0]).toBe(1);
  });
});

describe('picking and labels', () => {
  const view = { width: 400, height: 400 };
  const camera = { x: 0, y: 0, zoom: 1 };

  it('never draws a disc below the minimum', () => {
    expect(discPx(6, 0.01)).toBe(MIN_DISC_PX);
    expect(discPx(10, 2, 1.5)).toBe(30);
  });

  it('finds the disc under the pointer, nearest first, only among pickable ones', () => {
    const cut = index('cutaway:a');
    expect(nodeAt(model, camera, view, 200, 200, () => true)).toBe(cut);
    expect(nodeAt(model, camera, view, 203, 198, () => true)).toBe(cut);
    expect(nodeAt(model, camera, view, 200, 200, (i) => i !== cut)).toBe(-1);
    expect(nodeAt(model, camera, view, 5, 5, () => true)).toBe(-1);
  });

  it('places labels by priority without overlaps, and skips faint or offscreen discs', () => {
    const alpha = new Float32Array(model.nodes.length).fill(1);
    alpha[index('character:x')] = 0.1;
    const scale = new Float32Array(model.nodes.length).fill(1);
    const labels = placeLabels(model, camera, view, {
      priority: [index('song:b')],
      focus: index('song:b'),
      alpha,
      scale,
      measure: (text) => text.length * 7,
    });
    expect(labels[0]).toMatchObject({ index: index('song:b'), strong: true });
    const keys = labels.map((label) => model.nodes[label.index]!.key);
    expect(keys).not.toContain('character:x');
    for (const a of labels) {
      for (const b of labels) {
        if (a === b) continue;
        const overlap =
          a.x < b.x + b.width &&
          b.x < a.x + a.width &&
          a.y < b.y + b.height &&
          b.y < a.y + a.height;
        expect(overlap).toBe(false);
      }
    }
    const far = placeLabels(model, { x: 5000, y: 5000, zoom: 1 }, view, {
      priority: [index('song:b')],
      focus: -1,
      alpha,
      scale,
      measure: () => 10,
    });
    expect(far).toEqual([]);
  });

  it('clips long titles', () => {
    expect(clipLabel('Short')).toBe('Short');
    const long = clipLabel('Rinse Cycle (Fifteen Minutes, Do Not Blink) Extended');
    expect(long.length).toBeLessThanOrEqual(34);
    expect(long.endsWith('…')).toBe(true);
  });
});

describe('style', () => {
  it('has a colour and labels for every kind', () => {
    expect(MAP_KINDS).toHaveLength(Object.keys(KIND_META).length);
    expect(hexToRgb('#ff8000')).toEqual([1, 128 / 255, 0]);
  });
});
