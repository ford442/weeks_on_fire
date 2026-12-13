import { fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { describe, expect, it } from 'vitest';

import { useModalFocus } from './useModalFocus';

function Harness() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open
      </button>
      {open && <Dialog dialogRef={ref} onClose={() => setOpen(false)} />}
    </>
  );
}

function Dialog({
  dialogRef,
  onClose,
}: {
  dialogRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
}) {
  useModalFocus(dialogRef);
  return (
    <div ref={dialogRef} role="dialog" aria-label="Test">
      <button type="button">First</button>
      <button type="button" onClick={onClose}>
        Last
      </button>
    </div>
  );
}

describe('useModalFocus', () => {
  it('focuses in, wraps Tab, and restores focus to the opener', () => {
    render(<Harness />);
    const opener = screen.getByRole('button', { name: 'Open' });
    opener.focus();
    fireEvent.click(opener);

    const first = screen.getByRole('button', { name: 'First' });
    const last = screen.getByRole('button', { name: 'Last' });
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(document.activeElement).toBe(first);

    fireEvent.click(last);
    expect(document.activeElement).toBe(opener);
  });
});
