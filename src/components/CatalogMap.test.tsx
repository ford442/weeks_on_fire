import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { catalogMapModel } from '../lib/catalogMap/model';

import CatalogMap from './CatalogMap';

function LocationProbe() {
  const location = useLocation();
  return <output data-testid="location">{location.pathname + location.search}</output>;
}

function renderMap(url = '/show/map') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route
          path="/show/map"
          element={
            <>
              <CatalogMap />
              <LocationProbe />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

const search = () => new URLSearchParams(screen.getByTestId('location').textContent.split('?')[1]);

/** jsdom has no canvas: hand out a 2D context that records calls (and no WebGL). */
let calls: string[] = [];
beforeEach(() => {
  calls = [];
  const context = new Proxy(
    {},
    {
      get: (_target, prop) =>
        prop === 'measureText'
          ? (text: string) => ({ width: text.length * 6 })
          : (...args: unknown[]) => {
              calls.push(`${String(prop)}(${args.length})`);
            },
      set: () => true,
    },
  ) as CanvasRenderingContext2D;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((type: string) =>
    type === '2d' ? context : null) as HTMLCanvasElement['getContext']);
});

describe('the catalog map view', () => {
  it('falls back to the 2D renderer without WebGL and draws the discs', async () => {
    renderMap();
    const frame = screen.getByTestId('catalog-map-canvas');
    await waitFor(() => expect(frame.dataset.renderer).toBe('2d'));
    await act(async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    expect(calls.filter((call) => call.startsWith('arc(')).length).toBeGreaterThan(0);
    expect(screen.getByRole('img', { name: /Catalog map: .* records/ })).toBeTruthy();
  });

  it('opens on the legend, and a "most linked" pick selects that record', async () => {
    renderMap();
    expect(screen.getByRole('heading', { name: 'Colour is the kind' })).toBeTruthy();
    const pick = screen.getAllByRole('button', { name: /Rubella Vale/ })[0]!;
    fireEvent.click(pick);
    await waitFor(() => expect(search().get('node')).toBe('character:rubella'));
    expect(screen.getByRole('heading', { name: 'Rubella Vale' })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Open page/ }).getAttribute('href')).toBe(
      '/show/characters/rubella',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close record' }));
    await waitFor(() => expect(search().get('node')).toBeNull());
  });

  it('lists the same records as text, grouped by kind, under the same filters', () => {
    renderMap('/show/map?view=list&episode=03');
    const list = screen.getByTestId('catalog-map-list');
    const headings = within(list)
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(headings[0]).toMatch(/^Episodes/);
    expect(within(list).getByRole('link', { name: 'Laser Serpent Skirmish' })).toBeTruthy();
    // Every listed record is in Episode 03.
    const model = catalogMapModel();
    const inEpisode = model.nodes.filter((node) => node.episodes.includes('03')).length;
    const total = headings.reduce(
      (sum, text) => sum + Number(/\((\d+)\)/.exec(text ?? '')?.[1]),
      0,
    );
    expect(total).toBe(inEpisode);
  });

  it('narrows the list by kind and sends "Show on map" back to the map, selected', async () => {
    renderMap('/show/map?view=list');
    fireEvent.click(screen.getByRole('button', { name: /^Episodes$/, pressed: false }));
    await waitFor(() => expect(search().get('kind')).toBe('episode'));
    const list = screen.getByTestId('catalog-map-list');
    expect(within(list).getAllByRole('heading', { level: 2 })).toHaveLength(1);

    fireEvent.click(within(list).getAllByRole('button', { name: /^Show on map: / })[0]!);
    await waitFor(() => expect(search().get('view')).toBeNull());
    expect(search().get('node')).toMatch(/^episode:/);
    expect(screen.getByTestId('catalog-map-canvas')).toBeTruthy();
  });

  it('scrubs the timeline back to the first day', async () => {
    renderMap('/show/map?view=list');
    const model = catalogMapModel();
    const slider = screen.getByRole('slider', { name: 'Timeline' });
    fireEvent.change(slider, { target: { value: '0' } });
    await waitFor(() => expect(search().get('until')).toBe(model.dates[0]));
    expect(screen.getByText(new RegExp(`As of ${model.dates[0]}`))).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(search().get('until')).toBeNull());
  });
});
