import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import TimelineNotices from './TimelineNotices';

describe('TimelineNotices', () => {
  const base = {
    baseStatus: 'current' as const,
    production: null,
    committed: null,
    saveError: null,
    onKeepLocal: () => undefined,
    onTakeCommitted: () => undefined,
  };

  it('shows nothing when all is well', () => {
    const { container } = render(<TimelineNotices {...base} />);
    expect(container.textContent).toBe('');
  });

  it('says "not saved" as an alert when storage refused the edit', () => {
    render(<TimelineNotices {...base} saveError="Not saved: storage is full." />);
    expect(screen.getByRole('alert').textContent).toBe('Not saved: storage is full.');
  });

  it('explains an unknown base differently from a changed one', () => {
    const { rerender } = render(<TimelineNotices {...base} baseStatus="unknown" />);
    expect(screen.getByRole('region').textContent).toMatch(/may be out of date/);
    rerender(<TimelineNotices {...base} baseStatus="changed" />);
    expect(screen.getByRole('region').textContent).toMatch(/changed since you started editing/);
  });
});
