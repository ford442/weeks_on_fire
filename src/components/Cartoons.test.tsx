import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import Cartoons from './Cartoons';

vi.mock('../data/cartoons', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../data/cartoons')>();
  const base = { premise: 'Premise', visual: 'Visual', status: 'seed', tags: [] };
  return {
    ...actual,
    cartoons: [
      { ...base, id: 'still', title: 'Still only', stillUrl: '/still.jpg' },
      {
        ...base,
        id: 'clip',
        title: 'Clip with still',
        stillUrl: '/poster.jpg',
        clipUrl: 'https://example.com/clip.mp4',
      },
      { ...base, id: 'local', title: 'Local clip', clipUrl: '/cartoons/local.mp4' },
      { ...base, id: 'empty', title: 'No media' },
    ],
  };
});

function renderCartoons() {
  return render(
    <MemoryRouter initialEntries={['/show/cartoons']}>
      <Routes>
        <Route path="/show/cartoons" element={<Cartoons />} />
        <Route path="/show/cartoons/:id" element={<Cartoons />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('cartoon media', () => {
  it('only renders a video for an explicit clip and falls back to the still on error', () => {
    const { container } = renderCartoons();
    const workspace = screen.getByRole('complementary');
    expect(container.querySelector('video')).toBeNull();
    expect(within(workspace).getByRole('presentation').getAttribute('src')).toBe('/still.jpg');

    fireEvent.click(screen.getByRole('button', { name: /Clip with still/ }));
    const video = container.querySelector('video');
    expect(video?.getAttribute('src')).toBe('https://example.com/clip.mp4');
    expect(video?.getAttribute('poster')).toBe('/poster.jpg');
    expect(video?.autoplay).toBe(true);
    expect(video?.muted).toBe(true);
    expect(video?.loop).toBe(true);
    expect(video?.controls).toBe(true);

    fireEvent.error(video!);
    expect(container.querySelector('video')).toBeNull();
    expect(within(workspace).getByRole('presentation').getAttribute('src')).toBe('/poster.jpg');

    fireEvent.click(screen.getByRole('button', { name: /Local clip/ }));
    expect(container.querySelector('video')?.getAttribute('src')).toBe('/cartoons/local.mp4');
    fireEvent.error(container.querySelector('video')!);
    expect(container.querySelector('video')).toBeNull();
    expect(within(workspace).queryByRole('presentation')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Clip with still/ }));
    expect(container.querySelector('video')?.getAttribute('src')).toBe(
      'https://example.com/clip.mp4',
    );
    fireEvent.click(screen.getByRole('button', { name: /No media/ }));
    expect(container.querySelector('video')).toBeNull();
    expect(within(workspace).queryByRole('presentation')).toBeNull();
  });
});
