import { describe, expect, it } from 'vitest';

import episode04Json from '../../episodes/episode-04/scenes.json';
import { EpisodeProductionSchema } from '../schemas/production';

import {
  canonicalJson,
  diffProductions,
  hashProduction,
  isEmptyDiff,
  productionsEqual,
} from './productionCompare';

import type { EpisodeProduction, ProductionScene } from '../data/production';

function scene(id: string, overrides: Partial<ProductionScene> = {}): ProductionScene {
  return {
    id,
    order: 1,
    title: `Scene ${id}`,
    timestamp: '00:00:00',
    description: '',
    status: 'suggested',
    addedAt: '2026-08-01T00:00:00Z',
    lastEditedAt: '2026-08-01T00:00:00Z',
    history: [],
    ...overrides,
  };
}

function production(scenes: ProductionScene[] = [scene('a')]): EpisodeProduction {
  return {
    episode: '02',
    title: 'Weeks on Fire - Episode 02',
    lastUpdated: '2026-08-01T00:00:00Z',
    scenes,
    episodeHistory: [],
  };
}

describe('canonicalJson', () => {
  it('ignores key order, at every depth, and keeps array order', () => {
    expect(canonicalJson({ b: 1, a: { d: 1, c: 2 } })).toBe(
      canonicalJson({ a: { c: 2, d: 1 }, b: 1 }),
    );
    expect(canonicalJson([1, 2])).not.toBe(canonicalJson([2, 1]));
  });

  it('treats an undefined key as absent, as JSON does', () => {
    expect(canonicalJson({ a: 1, b: undefined })).toBe(canonicalJson({ a: 1 }));
  });
});

describe('productionsEqual', () => {
  it('is true for the same data with its keys in another order', () => {
    const a = production([scene('a', { cutawayId: 'x' })]);
    // The same scene, keys written the way scenes.json 04 writes them: `cutawayId` before `status`.
    const { status, id, ...rest } = a.scenes[0]!;
    const b = production([{ id, cutawayId: 'x', status, ...rest }]);
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
    expect(productionsEqual(a, b)).toBe(true);
  });

  it('is false when a value differs, a scene is added, or a scene moves', () => {
    const base = production([scene('a'), scene('b', { order: 2 })]);
    expect(
      productionsEqual(base, production([scene('a'), scene('b', { order: 2, title: 'x' })])),
    ).toBe(false);
    expect(productionsEqual(base, production([scene('a')]))).toBe(false);
    expect(productionsEqual(base, production([scene('b', { order: 2 }), scene('a')]))).toBe(false);
  });

  it('reads the pre-unification "draft" status as "suggested", as the stored copy does', () => {
    const draft = production([{ ...scene('a'), status: 'draft' as never }]);
    expect(productionsEqual(draft, production([scene('a')]))).toBe(true);
  });
});

describe('episode 04 round trip', () => {
  it('is the same data after Zod, though JSON.stringify says otherwise', () => {
    const committed = episode04Json as unknown as EpisodeProduction;
    const stored = EpisodeProductionSchema.parse(episode04Json);
    // This is the bug: Zod re-orders keys, so the stringified copies differ.
    expect(JSON.stringify(stored)).not.toBe(JSON.stringify(committed));
    expect(productionsEqual(stored, committed)).toBe(true);
    expect(hashProduction(stored)).toBe(hashProduction(committed));
  });
});

describe('hashProduction', () => {
  it('is stable for the same data and changes with any edit', () => {
    expect(hashProduction(production())).toBe(hashProduction(production()));
    expect(hashProduction(production())).toMatch(/^[0-9a-f]{14}$/);
    expect(hashProduction(production())).not.toBe(
      hashProduction(production([scene('a', { description: 'edited' })])),
    );
  });
});

describe('diffProductions', () => {
  it('reports nothing for equal productions', () => {
    expect(isEmptyDiff(diffProductions(production(), production()))).toBe(true);
  });

  it('lists scenes only on one side, scenes that differ (with the fields), and episode fields', () => {
    const local = {
      ...production([
        scene('a', { title: 'Mine', status: 'in-edit' }),
        scene('mine', { order: 3 }),
      ]),
      title: 'Local title',
    };
    const committed = production([scene('a'), scene('theirs', { order: 2 })]);

    const diff = diffProductions(local, committed);

    expect(diff.onlyLocal).toEqual([{ id: 'mine', title: 'Scene mine' }]);
    expect(diff.onlyCommitted).toEqual([{ id: 'theirs', title: 'Scene theirs' }]);
    expect(diff.changed).toEqual([{ id: 'a', title: 'Mine', fields: ['status', 'title'] }]);
    expect(diff.episodeFields).toEqual(['title']);
    expect(isEmptyDiff(diff)).toBe(false);
  });
});
