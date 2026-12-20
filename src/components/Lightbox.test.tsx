import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { filmScenes } from '../data/films';

import Lightbox from './Lightbox';

// Real archive records, so the prompt card and caption render as they do in the app.
const scenes = filmScenes.filter((item) => item.imageUrl).slice(0, 3);
const [alpha, bravo, charlie] = scenes.map((item) => item.title) as [string, string, string];
const title = (name: string) =>
  new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} — still`);

function Harness({ onClose = () => {} }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  return (
    <MemoryRouter>
      <button type="button" onClick={() => setOpen(true)}>
        Open still
      </button>
      {open && (
        <Lightbox
          scenes={scenes}
          index={index}
          onIndexChange={setIndex}
          copiedKey={null}
          onCopy={() => {}}
          onClose={() => {
            onClose();
            setOpen(false);
          }}
        />
      )}
    </MemoryRouter>
  );
}

const shownTitle = () => screen.getByRole('dialog').getAttribute('aria-label');
const stage = () => screen.getByTestId('lightbox-stage');
const image = () => stage().querySelector('img')!;

function pointer(type: 'pointerDown' | 'pointerMove' | 'pointerUp', x: number, y = 100, id = 1) {
  fireEvent[type](stage(), {
    pointerId: id,
    clientX: x,
    clientY: y,
    button: 0,
    pointerType: 'touch',
  });
}

describe('Lightbox', () => {
  it('steps with the arrow keys, wrapping at both ends', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByText('Open still'));
    expect(shownTitle()).toMatch(title(alpha));
    await user.keyboard('{ArrowRight}');
    expect(shownTitle()).toMatch(title(bravo));
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(shownTitle()).toMatch(title(charlie));
    await user.keyboard('{ArrowRight}');
    expect(shownTitle()).toMatch(title(alpha));
  });

  it('closes on Escape and returns focus to the opener', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness onClose={onClose} />);
    const opener = screen.getByText('Open still');
    await user.click(opener);
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('keeps Tab inside the dialog', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByText('Open still'));
    for (let i = 0; i < 20; i++) {
      await user.tab();
      expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);
    }
  });

  it('swipes left for the next still and right for the previous', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByText('Open still'));
    pointer('pointerDown', 300);
    pointer('pointerMove', 200);
    pointer('pointerUp', 200);
    expect(shownTitle()).toMatch(title(bravo));
    pointer('pointerDown', 100);
    pointer('pointerMove', 220);
    pointer('pointerUp', 220);
    expect(shownTitle()).toMatch(title(alpha));
  });

  it('ignores a short or mostly vertical drag', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByText('Open still'));
    pointer('pointerDown', 300, 100);
    pointer('pointerUp', 280, 100);
    pointer('pointerDown', 300, 100);
    pointer('pointerUp', 240, 300);
    expect(shownTitle()).toMatch(title(alpha));
  });

  it('zooms with a double tap, pinch and keys, and a new still resets to 1×', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByText('Open still'));
    pointer('pointerDown', 200);
    pointer('pointerUp', 200);
    pointer('pointerDown', 202);
    pointer('pointerUp', 202);
    expect(image().style.transform).toContain('scale(2.5)');

    // Zoomed, a horizontal drag pans instead of swiping.
    pointer('pointerDown', 300);
    pointer('pointerMove', 200);
    pointer('pointerUp', 200);
    expect(shownTitle()).toMatch(title(alpha));
    expect(image().style.transform).toContain('translate3d(-100px');

    await user.keyboard('0');
    expect(image().style.transform).toContain('scale(1)');

    pointer('pointerDown', 100, 100, 1);
    pointer('pointerDown', 200, 100, 2);
    pointer('pointerMove', 300, 100, 2);
    expect(image().style.transform).toContain('scale(2)');
    pointer('pointerUp', 300, 100, 2);
    pointer('pointerUp', 100, 100, 1);

    await user.keyboard('{ArrowRight}');
    expect(shownTitle()).toMatch(title(bravo));
    expect(image().style.transform).toContain('scale(1)');
  });

  it('preloads the neighbours', async () => {
    const created: string[] = [];
    const RealImage = window.Image;
    window.Image = function SpyImage() {
      const image = {
        decoding: '',
        set src(value: string) {
          created.push(value);
        },
      };
      return image;
    } as unknown as typeof Image;
    try {
      const user = userEvent.setup();
      render(<Harness />);
      await act(() => user.click(screen.getByText('Open still')));
      expect(created).toEqual(expect.arrayContaining([scenes[1]!.imageUrl, scenes[2]!.imageUrl]));
    } finally {
      window.Image = RealImage;
    }
  });

  it('shows the status badge and the position in the caption', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByText('Open still'));
    const caption = screen.getByRole('dialog').querySelector('figcaption')!;
    expect(caption.querySelector('[title]')).not.toBeNull();
    expect(caption.textContent).toContain('1 / 3');
  });
});
