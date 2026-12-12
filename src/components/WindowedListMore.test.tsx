import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useWindowedList } from '../hooks/useWindowedList';
import { FakeIntersectionObserver, installObservers } from '../test/observers';

import WindowedListMore from './WindowedListMore';

function List({
  total,
  minimum = 0,
  filter = '',
}: {
  total: number;
  minimum?: number;
  filter?: string;
}) {
  const { setListElement, ...pageWindow } = useWindowedList(total, minimum, filter);
  return (
    <>
      <input aria-label="Filter" />
      <p>Rendered {pageWindow.count}</p>
      <div ref={setListElement}>
        {Array.from({ length: pageWindow.count }, (_, index) => (
          <div key={index}>
            <button type="button">Item {index + 1}</button>
          </div>
        ))}
      </div>
      <WindowedListMore {...pageWindow} total={total} />
    </>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('windowed list', () => {
  it('loads near the viewport and disconnects stale observers', () => {
    installObservers();
    const { unmount } = render(<List total={100} />);
    expect(screen.getByText('Rendered 32')).toBeTruthy();
    const first = FakeIntersectionObserver.instances.at(-1)!;
    act(() => first.report(false));
    expect(screen.getByText('Rendered 32')).toBeTruthy();
    act(() => first.report(true));
    expect(screen.getByText('Rendered 64')).toBeTruthy();
    act(() => first.report(true));
    expect(screen.getByText('Rendered 64')).toBeTruthy();
    const last = FakeIntersectionObserver.instances.at(-1)!;
    unmount();
    act(() => last.report(true));
  });

  it('supports keyboard loading and focuses the first newly shown item', () => {
    installObservers();
    render(<List total={40} />);
    const button = screen.getByRole('button', { name: 'Show more (8 remaining)' });
    button.focus();
    fireEvent.click(button);
    expect(screen.getByText('Rendered 40')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Item 33' })).toBe(document.activeElement);
    expect(screen.queryByRole('button', { name: /Show more/ })).toBeNull();
  });

  it('renders all items without IntersectionObserver and includes a selected item', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { rerender } = render(<List total={100} />);
    expect(screen.getByText('Rendered 100')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Show more/ })).toBeNull();
    installObservers();
    rerender(<List total={100} minimum={70} />);
    expect(screen.getByText('Rendered 70')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show more (30 remaining)' }));
    expect(screen.getByText('Rendered 100')).toBeTruthy();
  });

  it('resets the batch when filters change even if the result count does not', () => {
    installObservers();
    const { rerender } = render(<List total={100} filter="one" />);
    fireEvent.click(screen.getByRole('button', { name: 'Show more (68 remaining)' }));
    expect(screen.getByText('Rendered 64')).toBeTruthy();
    rerender(<List total={100} filter="two" />);
    expect(screen.getByText('Rendered 32')).toBeTruthy();
  });

  it('does not restore old item focus when a filter is changed away and back', async () => {
    installObservers();
    const { rerender } = render(<List total={100} filter="one" />);
    fireEvent.click(screen.getByRole('button', { name: 'Show more (68 remaining)' }));
    expect(screen.getByRole('button', { name: 'Item 33' })).toBe(document.activeElement);
    await act(async () => {
      await Promise.resolve();
    });
    const input = screen.getByRole('textbox', { name: 'Filter' });
    input.focus();
    rerender(<List total={100} filter="two" />);
    rerender(<List total={100} filter="one" minimum={64} />);
    expect(document.activeElement).toBe(input);
  });
});
