import { beforeEach, describe, expect, it, vi } from 'vitest';

import episode04Json from '../../episodes/episode-04/scenes.json';
import { PRODUCTION_STORAGE_SCHEMA_VERSION } from '../schemas/production';

import {
  clearStored,
  loadStored,
  loadStoredCopy,
  productionsEqual,
  saveStored,
} from './productionStorage';

import type { EpisodeProduction } from '../data/production';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => (store.has(key) ? (store.get(key) ?? null) : null),
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

function fixtureProduction(): EpisodeProduction {
  return {
    episode: '02',
    title: 'Weeks on Fire - Episode 02',
    lastUpdated: '2026-08-01T00:00:00Z',
    scenes: [],
    episodeHistory: [],
  };
}

beforeEach(() => {
  globalThis.localStorage = createMemoryStorage();
});

describe('production storage', () => {
  it('round-trips a production through save and load', () => {
    const production = fixtureProduction();
    saveStored('02', production);
    expect(loadStored('02')).toEqual(production);
  });

  it('never stores a session take: a blob: URL is dead after a reload', () => {
    const scene = {
      id: 'scene-001',
      order: 1,
      title: 'Feed up',
      timestamp: '00:00:00',
      description: '',
      mediaUrl: 'blob:http://localhost:5173/take',
      status: 'in-edit' as const,
      addedAt: '2026-08-31T12:00:00Z',
      lastEditedAt: '2026-11-19T12:00:00Z',
      history: [],
    };
    saveStored('02', { ...fixtureProduction(), scenes: [scene] });
    expect(localStorage.getItem('wof:production:episode-02')).not.toContain('blob:');
    expect(loadStored('02')?.scenes[0]?.mediaUrl).toBe('');
  });

  it('round-trips catalog refs through save and load', () => {
    const production = fixtureProduction();
    const [scene] = [
      {
        id: 'scene-003',
        order: 2,
        title: '911 for the Wrong Shade of Blue',
        timestamp: '00:01:30',
        description: 'See content/cutaways/911-wrong-shade.json.',
        status: 'suggested' as const,
        addedAt: '2026-08-31T12:00:00Z',
        lastEditedAt: '2026-11-19T12:00:00Z',
        history: [],
        cutawayId: '911-wrong-shade',
        characterIds: ['lillith', 'rubella'],
      },
    ];
    const linked = { ...production, scenes: scene ? [scene] : [] };

    saveStored('04', linked);

    expect(loadStored('04')).toEqual(linked);
    const raw = localStorage.getItem('wof:production:episode-04') ?? '';
    expect(JSON.parse(raw)).toMatchObject({ schemaVersion: 1 });
    expect(raw).toContain('"cutawayId":"911-wrong-shade"');
  });

  it('loads a v1 document written before the catalog refs existed', () => {
    const legacy = {
      schemaVersion: 1,
      savedAt: '2026-08-01T00:00:00Z',
      production: {
        ...fixtureProduction(),
        scenes: [
          {
            id: 'scene-001',
            order: 1,
            title: 'Opening',
            timestamp: '00:00:01',
            description: 'In-progress edit saved before refs existed.',
            prompt: '',
            mediaUrl: '',
            status: 'suggested',
            addedAt: '2026-06-15T10:00:00Z',
            lastEditedAt: '2026-07-04T16:20:00Z',
            history: [{ date: '2026-06-15T10:00:00Z', action: 'added', note: 'Initial concept' }],
          },
        ],
      },
    };
    localStorage.setItem('wof:production:episode-02', JSON.stringify(legacy));

    const loaded = loadStored('02');
    expect(loaded?.scenes.map((scene) => scene.description)).toEqual([
      'In-progress edit saved before refs existed.',
    ]);
    expect(loaded?.scenes[0]).not.toHaveProperty('songId');
  });

  it('rejects a stored scene whose ref is blank', () => {
    localStorage.setItem(
      'wof:production:episode-02',
      JSON.stringify({
        schemaVersion: PRODUCTION_STORAGE_SCHEMA_VERSION,
        savedAt: new Date().toISOString(),
        production: {
          ...fixtureProduction(),
          scenes: [{ id: 'scene-001', songId: '' }],
        },
      }),
    );

    expect(loadStored('02')).toBeNull();
  });

  it('returns null when nothing is stored', () => {
    expect(loadStored('03')).toBeNull();
  });

  it('rejects an unknown schema version', () => {
    localStorage.setItem(
      'wof:production:episode-02',
      JSON.stringify({
        schemaVersion: PRODUCTION_STORAGE_SCHEMA_VERSION + 1,
        savedAt: new Date().toISOString(),
        production: fixtureProduction(),
      }),
    );

    expect(loadStored('02')).toBeNull();
  });

  it('rejects malformed JSON', () => {
    localStorage.setItem('wof:production:episode-02', '{not json');
    expect(loadStored('02')).toBeNull();
  });

  it('rejects a stored production missing required fields', () => {
    localStorage.setItem(
      'wof:production:episode-02',
      JSON.stringify({
        schemaVersion: PRODUCTION_STORAGE_SCHEMA_VERSION,
        savedAt: new Date().toISOString(),
        production: { episode: '02' },
      }),
    );

    expect(loadStored('02')).toBeNull();
  });

  it('clearStored removes a saved production', () => {
    saveStored('04', fixtureProduction());
    clearStored('04');
    expect(loadStored('04')).toBeNull();
  });

  it('productionsEqual compares by value, not identity', () => {
    const a = fixtureProduction();
    const b = { ...a, scenes: [] };
    expect(productionsEqual(a, b)).toBe(true);
    expect(productionsEqual(a, { ...a, title: 'Different' })).toBe(false);
  });
});

describe('production storage: base fingerprint', () => {
  it('stores the committed version the copy was edited against', () => {
    saveStored('02', fixtureProduction(), 'abc123');
    expect(loadStoredCopy('02')).toMatchObject({
      production: fixtureProduction(),
      baseHash: 'abc123',
    });
    expect(JSON.parse(localStorage.getItem('wof:production:episode-02') ?? '')).toMatchObject({
      schemaVersion: PRODUCTION_STORAGE_SCHEMA_VERSION,
      baseHash: 'abc123',
    });
  });

  it('reads a copy saved before the fingerprint existed, with its base unknown', () => {
    saveStored('02', fixtureProduction());
    expect(loadStoredCopy('02')?.baseHash).toBeNull();
    expect(loadStored('02')).toEqual(fixtureProduction());
  });
});

describe('production storage: storage that refuses', () => {
  it('saveStored reports false instead of throwing when the quota is full', () => {
    const storage = createMemoryStorage();
    storage.setItem = () => {
      throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    };
    globalThis.localStorage = storage;
    expect(saveStored('02', fixtureProduction())).toBe(false);
  });

  it('saveStored reports false when storage is blocked outright', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('SecurityError');
      },
      removeItem: () => {
        throw new Error('SecurityError');
      },
    });
    expect(saveStored('02', fixtureProduction())).toBe(false);
    expect(loadStored('02')).toBeNull();
    expect(clearStored('02')).toBe(false);
    vi.unstubAllGlobals();
  });

  it('saveStored and clearStored report true when they work', () => {
    expect(saveStored('02', fixtureProduction())).toBe(true);
    expect(clearStored('02')).toBe(true);
  });
});

describe('production storage: episode 04 round trip', () => {
  it('an unedited committed episode 04 saved and loaded back is not "local edits"', () => {
    const committed = episode04Json as unknown as EpisodeProduction;
    saveStored('04', committed);
    const stored = loadStored('04');
    expect(stored).not.toBeNull();
    // Zod put `cutawayId` after `status` on the third scene, so stringify no longer matches...
    expect(JSON.stringify(stored)).not.toBe(JSON.stringify(committed));
    // ...but the data does.
    expect(productionsEqual(stored!, committed)).toBe(true);
  });
});
