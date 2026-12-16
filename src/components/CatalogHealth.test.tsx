import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { renderApp } from '../test/renderApp';

const report = {
  schemaVersion: 1,
  generatedAt: '2026-12-15T00:00:00.000Z',
  asOfDate: '2026-12-15',
  summary: {
    total: 1,
    byCategory: { orphan: 1, gap: 0, staleness: 0, 'prompt-drift': 0 },
    bySeverity: { info: 0, warning: 1, error: 0 },
  },
  methodology: ['Local source files only.'],
  findings: [
    {
      id: 'orphan-cutaway-a',
      category: 'orphan',
      severity: 'warning',
      title: 'Unlinked cutaway',
      message: 'This cutaway is not linked from another record.',
      evidence: ['No related record points here.'],
      path: 'content/cutaways/cutaway-a.json',
      record: { kind: 'cutaway', id: 'cutaway-a', href: '/show/suggestions/cutaway-a' },
    },
  ],
};

function localJsonFile(contents: unknown): File {
  const file = new File([JSON.stringify(contents)], 'report.json', { type: 'application/json' });
  Object.defineProperty(file, 'text', {
    value: () => Promise.resolve(JSON.stringify(contents)),
  });
  return file;
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('Catalog health local report viewer', () => {
  it('lets edit-mode users load and review a local report', async () => {
    window.localStorage.setItem('wof:edit-mode', '1');
    renderApp('/show/health');

    expect(await screen.findByText(/npm run catalog:health/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /Catalog health/ })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Choose catalog-health report JSON'), {
      target: { files: [localJsonFile(report)] },
    });

    expect(
      await screen.findByText(
        'Loaded report.json. This report is available only in this browser tab.',
      ),
    ).toBeTruthy();
    expect(screen.getByText('Total findings')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Unlinked cutaway' })).toBeTruthy();
    expect(screen.getByText('Local source files only.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Open cutaway: cutaway-a' }).getAttribute('href')).toBe(
      '/show/suggestions/cutaway-a',
    );
  });

  it('rejects unsupported JSON instead of displaying partial report data', async () => {
    window.localStorage.setItem('wof:edit-mode', '1');
    renderApp('/show/health');
    const input = await screen.findByLabelText('Choose catalog-health report JSON');
    fireEvent.change(input, { target: { files: [localJsonFile({ schemaVersion: 2 })] } });

    expect(
      await screen.findByText(
        'This file is not a supported catalog-health report (schema version 1).',
      ),
    ).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Unlinked cutaway' })).toBeNull();
  });

  it('does not turn uploaded external hrefs into links', async () => {
    window.localStorage.setItem('wof:edit-mode', '1');
    renderApp('/show/health');
    const unsafe = structuredClone(report);
    const unsafeRecord = unsafe.findings[0]?.record;
    if (unsafeRecord) unsafeRecord.href = 'https://example.invalid/';
    fireEvent.change(await screen.findByLabelText('Choose catalog-health report JSON'), {
      target: { files: [localJsonFile(unsafe)] },
    });

    expect(await screen.findByRole('heading', { name: 'Unlinked cutaway' })).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Open cutaway: cutaway-a' })).toBeNull();
  });

  it('accepts a kind-matched song detail route', async () => {
    window.localStorage.setItem('wof:edit-mode', '1');
    renderApp('/show/health');
    const songReport = {
      ...report,
      findings: report.findings.map((finding) => ({
        ...finding,
        record: { kind: 'song', id: 'song-a', href: '/show/songs/song-a' },
      })),
    };
    fireEvent.change(await screen.findByLabelText('Choose catalog-health report JSON'), {
      target: { files: [localJsonFile(songReport)] },
    });

    const songLink = await screen.findByRole('link', { name: 'Open song: song-a' });
    expect(songLink.getAttribute('href')).toBe('/show/songs/song-a');
  });

  it('discards the loaded report when edit mode is disabled', async () => {
    window.localStorage.setItem('wof:edit-mode', '1');
    renderApp('/show/health');
    fireEvent.change(await screen.findByLabelText('Choose catalog-health report JSON'), {
      target: { files: [localJsonFile(report)] },
    });
    expect(await screen.findByRole('heading', { name: 'Unlinked cutaway' })).toBeTruthy();

    window.localStorage.removeItem('wof:edit-mode');
    window.dispatchEvent(new Event('storage'));

    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/show'));
    expect(screen.queryByRole('heading', { name: 'Unlinked cutaway' })).toBeNull();
  });

  it('redirects visitors without edit mode and hides the health navigation link', async () => {
    renderApp('/show/health');

    await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/show'));
    expect(screen.queryByRole('link', { name: /Catalog health/ })).toBeNull();
    expect(screen.queryByText(/npm run catalog:health/)).toBeNull();
  });
});
