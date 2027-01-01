import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { useMediaCoordinator } from '../contexts/MediaSessionContext';
import MediaSessionProvider from '../contexts/MediaSessionProvider';
import { songs } from '../data/songs';
import { VISUALIZER_BASE } from '../lib/visualizer';

import Songs from './Songs';
import VisualizerLink from './VisualizerLink';

import type { MediaCoordinator } from '../lib/mediaCoordinator';

describe('VisualizerLink', () => {
  it('opens the kiosk in a new tab and pauses what plays here', () => {
    let coordinator: MediaCoordinator | undefined;
    function Probe() {
      coordinator = useMediaCoordinator();
      return null;
    }
    render(
      <MediaSessionProvider>
        <Probe />
        <VisualizerLink song={{ id: 'daisy-bell', title: 'Daisy Bell' }} />
      </MediaSessionProvider>,
    );
    const pause = vi.fn();
    coordinator!.activate('a', { play: vi.fn(), pause });

    const link = screen.getByRole('link', { name: 'Watch with visuals: Daisy Bell (new tab)' });
    expect(link.getAttribute('href')).toBe(`${VISUALIZER_BASE}?song=daisy-bell`);
    expect(link.getAttribute('target')).toBe('_blank');
    link.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(link);
    expect(pause).toHaveBeenCalledOnce();
  });

  it('is on the Songs page once per song with audio, and once for a random song', () => {
    const { container } = render(
      <MediaSessionProvider>
        <MemoryRouter initialEntries={['/show/songs?audio=1']}>
          <Routes>
            <Route path="/show/songs" element={<Songs />} />
          </Routes>
        </MemoryRouter>
      </MediaSessionProvider>,
    );
    const list = container.querySelector('ul')!;
    const hrefs = within(list)
      .getAllByRole('link')
      .map((link) => link.getAttribute('href'));
    const expected = songs
      .filter((song) => song.audioFile)
      .map((song) => `${VISUALIZER_BASE}?song=${song.id}`);
    expect(hrefs.sort()).toEqual(expected.sort());
    expect(
      screen.getByRole('link', { name: /a random song with visuals/ }).getAttribute('href'),
    ).toBe(VISUALIZER_BASE);
  });
});
