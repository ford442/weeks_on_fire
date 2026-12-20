import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { filmScenes } from '../data/films';

import Gallery from './Gallery';

const stills = filmScenes.filter((scene) => scene.imageUrl);
const target = stills[1]!;

function Search() {
  return <output data-testid="search">{useLocation().search}</output>;
}

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Gallery />
      <Search />
    </MemoryRouter>,
  );
}

describe('Gallery lightbox deep link', () => {
  it('opens the still named by ?still= and keeps the URL in step', async () => {
    const user = userEvent.setup();
    renderAt(`/show/archive?still=${target.id}`);
    expect(screen.getByRole('dialog').getAttribute('aria-label')).toContain(target.title);

    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('search').textContent).toBe(
      `?still=${encodeURIComponent(stills[2]!.id)}`,
    );

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByTestId('search').textContent).toBe('');
  });

  it('ignores an unknown still id', () => {
    renderAt('/show/archive?still=nope');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
