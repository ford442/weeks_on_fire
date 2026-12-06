import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import SongAudioPlayer from './SongAudioPlayer';

vi.mock('../hooks/useCoordinatedAudio', () => ({ useCoordinatedAudio: vi.fn() }));
vi.mock('../lib/songAudio', () => ({
  songAudioUrl: (filename: string) =>
    filename === 'missing.mp3' ? undefined : `/audio/${filename}`,
}));

describe('SongAudioPlayer', () => {
  it('updates the visible audio source immediately when the filename changes', () => {
    const { container, rerender } = render(<SongAudioPlayer audioFile="one.mp3" title="One" />);
    expect(container.querySelector('audio')?.getAttribute('src')).toBe('/audio/one.mp3');
    rerender(<SongAudioPlayer audioFile="two.mp3" title="Two" />);
    expect(container.querySelector('audio')?.getAttribute('src')).toBe('/audio/two.mp3');
    rerender(<SongAudioPlayer audioFile="missing.mp3" title="Missing" />);
    expect(container.querySelector('audio')?.getAttribute('src')).toBeNull();
    expect(screen.getByRole('button', { name: 'Play Missing' }).hasAttribute('disabled')).toBe(
      true,
    );
  });

  it('defers setting a compact player source until playback', () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const { container } = render(<SongAudioPlayer audioFile="one.mp3" title="One" compact />);
    const audio = container.querySelector('audio');
    expect(audio?.getAttribute('src')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Play One' }));
    expect(audio?.getAttribute('src')).toBe('/audio/one.mp3');
    expect(play).toHaveBeenCalledOnce();
  });
});
