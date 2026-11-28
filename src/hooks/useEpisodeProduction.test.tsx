import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { loadEpisodeProduction } from '../data/production';
import { hashProduction } from '../lib/productionCompare';
import { loadStoredCopy, saveStored } from '../lib/productionStorage';

import { SAVE_FAILED_MESSAGE, useEpisodeProduction } from './useEpisodeProduction';

import type { EpisodeProduction, ProductionScene } from '../data/production';

vi.mock('../data/production', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../data/production')>()),
  loadEpisodeProduction: vi.fn(),
}));

const load = vi.mocked(loadEpisodeProduction);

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

function episode(scenes: ProductionScene[], episodeId = '02'): EpisodeProduction {
  return {
    episode: episodeId,
    title: `Weeks on Fire - Episode ${episodeId}`,
    lastUpdated: '2026-08-01T00:00:00Z',
    scenes,
    episodeHistory: [],
  };
}

/** The committed file when the viewer started editing, and the same file after a later commit. */
const oldCommitted = episode([scene('a')]);
const newCommitted = episode([scene('a'), scene('b', { order: 2, title: 'Added upstream' })]);
const localEdit = episode([scene('a', { title: 'My edit' })]);

const KEY = 'wof:production:episode-02';

beforeEach(() => {
  window.localStorage.clear();
  load.mockReset();
});

async function mount(episodeId = '02') {
  const view = renderHook(({ id }) => useEpisodeProduction(id), {
    initialProps: { id: episodeId },
  });
  await waitFor(() => expect(view.result.current.isLoading).toBe(false));
  return view;
}

describe('useEpisodeProduction: loading', () => {
  it('shows the committed file when nothing is stored, and writes nothing', async () => {
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    expect(result.current.production).toEqual(newCommitted);
    expect(result.current.syncStatus).toBe('synced');
    expect(result.current.baseStatus).toBe('current');
    expect(result.current.loadError).toBeNull();
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it('ends in an error, not in "loading", when the episode chunk fails to import', async () => {
    load.mockRejectedValueOnce(new TypeError('Failed to fetch dynamically imported module'));
    const { result } = await mount();
    expect(result.current.production).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.loadError).toMatch(/Episode 02 could not be loaded/);
    expect(result.current.loadError).toMatch(/Failed to fetch dynamically imported module/);
    expect(result.current.syncStatus).toBe('synced');
  });

  it('loads on retry, after a failed import', async () => {
    load.mockRejectedValueOnce(new Error('offline'));
    load.mockResolvedValueOnce(structuredClone(newCommitted));
    const { result } = await mount();
    expect(result.current.loadError).not.toBeNull();

    act(() => result.current.retryLoad());
    expect(result.current.isLoading).toBe(true);
    expect(result.current.loadError).toBeNull();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.production).toEqual(newCommitted);
    expect(result.current.loadError).toBeNull();
  });

  it('reports an episode with no valid scenes.json as an error', async () => {
    load.mockResolvedValue(null);
    const { result } = await mount();
    expect(result.current.loadError).toMatch(/no valid scenes\.json/);
  });

  it('ignores a load that finishes after the viewer switched episodes', async () => {
    let finishFirst: (value: EpisodeProduction) => void = () => undefined;
    load.mockImplementation((id) =>
      id === '01'
        ? new Promise<EpisodeProduction>((resolve) => {
            finishFirst = resolve;
          })
        : Promise.resolve(episode([scene('only-02')], '02')),
    );
    const view = renderHook(({ id }) => useEpisodeProduction(id), { initialProps: { id: '01' } });
    view.rerender({ id: '02' });
    await waitFor(() => expect(view.result.current.production?.episode).toBe('02'));

    finishFirst(episode([scene('late-01')], '01'));
    await act(async () => {
      await Promise.resolve();
    });
    expect(view.result.current.production?.episode).toBe('02');
  });
});

describe('useEpisodeProduction: a stored copy against a committed file that moved on', () => {
  it('flags a copy built on an older committed file, and shows the local copy', async () => {
    saveStored('02', localEdit, hashProduction(oldCommitted));
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    expect(result.current.baseStatus).toBe('changed');
    expect(result.current.syncStatus).toBe('local-edits');
    expect(result.current.production).toEqual(localEdit);
    expect(result.current.committed).toEqual(newCommitted);
  });

  it('does not flag a copy built on the current committed file', async () => {
    saveStored('02', localEdit, hashProduction(newCommitted));
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    expect(result.current.baseStatus).toBe('current');
    expect(result.current.syncStatus).toBe('local-edits');
  });

  it('does not flag a copy whose data is the committed file, whatever base it names', async () => {
    saveStored('02', structuredClone(newCommitted), hashProduction(oldCommitted));
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    expect(result.current.baseStatus).toBe('current');
    expect(result.current.syncStatus).toBe('synced');
  });

  it('calls a copy with no recorded base "unknown" when it differs from the committed file', async () => {
    saveStored('02', localEdit);
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    expect(result.current.baseStatus).toBe('unknown');
  });

  it('keeps the old base while the conflict is open, so an edit does not hide it', async () => {
    saveStored('02', localEdit, hashProduction(oldCommitted));
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();

    act(() => result.current.setProduction((prev) => ({ ...prev, title: 'Edited again' })));
    await waitFor(() => expect(loadStoredCopy('02')?.production.title).toBe('Edited again'));
    expect(loadStoredCopy('02')?.baseHash).toBe(hashProduction(oldCommitted));
    expect(result.current.baseStatus).toBe('changed');

    // After a reload the choice is still waiting.
    load.mockResolvedValue(structuredClone(newCommitted));
    const again = await mount();
    expect(again.result.current.baseStatus).toBe('changed');
  });

  it('"keep my edits" rebases the copy on today\'s file and stores that', async () => {
    saveStored('02', localEdit, hashProduction(oldCommitted));
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();

    act(() => result.current.keepLocalCopy());

    expect(result.current.baseStatus).toBe('current');
    expect(result.current.production).toEqual(localEdit);
    expect(loadStoredCopy('02')?.baseHash).toBe(hashProduction(newCommitted));
    load.mockResolvedValue(structuredClone(newCommitted));
    const again = await mount();
    expect(again.result.current.baseStatus).toBe('current');
    expect(again.result.current.production).toEqual(localEdit);
  });

  it('"take the committed file" drops the copy and clears the stored one', async () => {
    saveStored('02', localEdit, hashProduction(oldCommitted));
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();

    act(() => result.current.resetToCommitted());

    expect(result.current.baseStatus).toBe('current');
    expect(result.current.syncStatus).toBe('synced');
    expect(result.current.production).toEqual(newCommitted);
    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it('records the committed file as the base of an edit made on a clean load', async () => {
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    act(() => result.current.setProduction((prev) => ({ ...prev, title: 'First edit' })));
    await waitFor(() => expect(loadStoredCopy('02')).not.toBeNull());
    expect(loadStoredCopy('02')?.baseHash).toBe(hashProduction(newCommitted));
    expect(result.current.syncStatus).toBe('local-edits');
  });
});

describe('useEpisodeProduction: storage that refuses', () => {
  function breakStorage() {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    });
  }

  it('keeps the edit, and says it is not saved, instead of throwing out of the update', async () => {
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    breakStorage();

    act(() => result.current.setProduction((prev) => ({ ...prev, title: 'Edit while full' })));

    expect(result.current.production?.title).toBe('Edit while full');
    expect(result.current.saveError).toBe(SAVE_FAILED_MESSAGE);
    expect(result.current.syncStatus).toBe('local-edits');
  });

  it('clears the warning once a save goes through', async () => {
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    breakStorage();
    act(() => result.current.setProduction((prev) => ({ ...prev, title: 'one' })));
    expect(result.current.saveError).not.toBeNull();

    vi.restoreAllMocks();
    act(() => result.current.setProduction((prev) => ({ ...prev, title: 'two' })));
    expect(result.current.saveError).toBeNull();
    expect(loadStoredCopy('02')?.production.title).toBe('two');
  });

  it('runs an update function exactly once per edit and writes once', async () => {
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const updater = vi.fn((prev: EpisodeProduction) => ({ ...prev, title: 'Once' }));

    act(() => result.current.setProduction(updater));

    expect(updater).toHaveBeenCalledTimes(1);
    expect(setItem).toHaveBeenCalledTimes(1);
  });

  it('applies two edits in the same tick, the second on top of the first', async () => {
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    act(() => {
      result.current.setProduction((prev) => ({ ...prev, title: 'First' }));
      result.current.setProduction((prev) => ({
        ...prev,
        lastUpdated: `${prev.title} then second`,
      }));
    });
    expect(result.current.production?.lastUpdated).toBe('First then second');
    expect(loadStoredCopy('02')?.production.lastUpdated).toBe('First then second');
  });

  it('says so when "take the committed file" cannot clear the stored copy', async () => {
    saveStored('02', localEdit, hashProduction(newCommitted));
    load.mockResolvedValue(structuredClone(newCommitted));
    const { result } = await mount();
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    act(() => result.current.resetToCommitted());
    expect(result.current.production).toEqual(newCommitted);
    expect(result.current.saveError).toBe(SAVE_FAILED_MESSAGE);
  });
});
