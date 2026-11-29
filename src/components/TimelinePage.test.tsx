import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import episode02Json from '../../episodes/episode-02/scenes.json';
import { AVAILABLE_EPISODES } from '../data/production';
import { hashProduction } from '../lib/productionCompare';
import { loadStoredCopy, saveStored } from '../lib/productionStorage';
import { EpisodeProductionSchema } from '../schemas/production';
import { renderApp } from '../test/renderApp';

import type { EpisodeProduction } from '../data/production';

const committed02 = EpisodeProductionSchema.parse(episode02Json);

/** The file as it was when the viewer began editing: one scene fewer than today's. */
function olderBase(): EpisodeProduction {
  return { ...committed02, scenes: committed02.scenes.slice(1) };
}

/** A local edit made on top of the older base: one scene retitled. */
function editedCopy(): EpisodeProduction {
  const base = olderBase();
  const [first, ...rest] = base.scenes;
  return { ...base, scenes: [{ ...first!, title: 'My local retitle' }, ...rest] };
}

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('wof:edit-mode', '1');
});

describe('Timeline: the episode is in the URL', () => {
  it('opens the episode named by ?episode=', async () => {
    renderApp('/show/timeline?episode=03');
    expect(await screen.findByDisplayValue('Episode 03', {}, { timeout: 5000 })).toBeTruthy();
  });

  it('falls back to the first episode for one that does not exist', async () => {
    renderApp('/show/timeline?episode=99');
    expect(
      await screen.findByDisplayValue(`Episode ${AVAILABLE_EPISODES[0]}`, {}, { timeout: 5000 }),
    ).toBeTruthy();
  });

  it('writes the episode to the URL when the select changes', async () => {
    renderApp('/show/timeline');
    const select = await screen.findByDisplayValue('Episode 01', {}, { timeout: 5000 });
    await userEvent.selectOptions(select, '04');
    await waitFor(() => expect(screen.getByTestId('search').textContent).toBe('?episode=04'));
  });
});

describe('Timeline: the committed file moved on under a local copy', () => {
  it('warns, blocks export, and offers keep / take committed / compare', async () => {
    saveStored('02', editedCopy(), hashProduction(olderBase()));
    renderApp('/show/timeline?episode=02');

    const notice = await screen.findByRole(
      'region',
      { name: 'Committed file changed' },
      { timeout: 5000 },
    );
    expect(notice.textContent).toMatch(/scenes\.json changed since you started editing/);
    expect(screen.getByRole('button', { name: /Export JSON/ })).toHaveProperty('disabled', true);
    expect(screen.getByRole('button', { name: /Export to clip_stacker/ })).toHaveProperty(
      'disabled',
      true,
    );

    await userEvent.click(within(notice).getByRole('button', { name: 'Compare' }));
    const differences = within(notice).getByRole('list', { name: 'Differences' });
    expect(differences.textContent).toMatch(/Only in the committed file/);
    expect(differences.textContent).toMatch(/My local retitle/);
  });

  it('"Keep my edits" lifts the block and stores today\'s file as the base', async () => {
    saveStored('02', editedCopy(), hashProduction(olderBase()));
    renderApp('/show/timeline?episode=02');
    const notice = await screen.findByRole(
      'region',
      { name: 'Committed file changed' },
      { timeout: 5000 },
    );

    await userEvent.click(within(notice).getByRole('button', { name: 'Keep my edits' }));

    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'Committed file changed' })).toBeNull(),
    );
    expect(screen.getByRole('button', { name: /Export JSON/ })).toHaveProperty('disabled', false);
    expect(loadStoredCopy('02')?.baseHash).toBe(hashProduction(committed02));
    expect(loadStoredCopy('02')?.production.scenes[0]?.title).toBe('My local retitle');
  });

  it('"Take the committed file" shows the committed scenes and clears the copy', async () => {
    saveStored('02', editedCopy(), hashProduction(olderBase()));
    renderApp('/show/timeline?episode=02');
    const notice = await screen.findByRole(
      'region',
      { name: 'Committed file changed' },
      { timeout: 5000 },
    );

    await userEvent.click(within(notice).getByRole('button', { name: 'Take the committed file' }));

    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'Committed file changed' })).toBeNull(),
    );
    expect(screen.queryByText('My local retitle')).toBeNull();
    expect(loadStoredCopy('02')).toBeNull();
    expect(screen.getByText('Matches committed file')).toBeTruthy();
  });

  it('shows no warning when the copy is on the current file', async () => {
    saveStored('02', editedCopy(), hashProduction(committed02));
    renderApp('/show/timeline?episode=02');
    expect(await screen.findByText(/Unsaved local edits/, {}, { timeout: 5000 })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Committed file changed' })).toBeNull();
    expect(screen.getByRole('button', { name: /Export JSON/ })).toHaveProperty('disabled', false);
  });

  it('does not show the warning outside edit mode', async () => {
    window.localStorage.removeItem('wof:edit-mode');
    saveStored('02', editedCopy(), hashProduction(olderBase()));
    renderApp('/show/timeline?episode=02');
    await screen.findByText(/SCENES \(/, {}, { timeout: 5000 });
    expect(screen.queryByRole('region', { name: 'Committed file changed' })).toBeNull();
  });
});

describe('Timeline: a stored copy of episode 04', () => {
  it('is not shown as "Unsaved local edits" when nothing was changed', async () => {
    const committed04 = (await import('../../episodes/episode-04/scenes.json')).default;
    saveStored('04', committed04 as unknown as EpisodeProduction, 'stale');
    renderApp('/show/timeline?episode=04');
    expect(await screen.findByText('Matches committed file', {}, { timeout: 5000 })).toBeTruthy();
    expect(screen.queryByText(/Unsaved local edits/)).toBeNull();
  });
});
