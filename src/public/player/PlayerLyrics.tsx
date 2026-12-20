import { useEffect, useRef } from 'react';

import { useSongRecord } from '../../data/songs';
import { prefersReducedMotion } from '../../lib/canvasStage';

import { activeLyricIndex } from './lyrics';

/**
 * The current song's lyrics. Timed lines (`[m:ss]` in the song file) follow the playhead, scroll
 * themselves into view and seek when clicked; untimed lyrics are a plain scrolling block.
 */
export default function PlayerLyrics({
  songId,
  time,
  onSeek,
}: {
  songId: string;
  time: number;
  onSeek: (time: number) => void;
}) {
  const { record, status } = useSongRecord(songId);
  const timed = record?.timedLyrics;
  const active = timed ? activeLyricIndex(timed, time) : -1;
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const line = active >= 0 ? (list?.children[active] as HTMLElement | undefined) : undefined;
    if (!list || !line) return;
    list.scrollTo?.({
      top: line.offsetTop - list.clientHeight / 2 + line.clientHeight / 2,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }, [active]);

  if (status === 'loading') return <p className="text-sm text-zinc-400">Loading lyrics…</p>;
  if (status === 'error')
    return <p className="text-sm text-zinc-400">Lyrics unavailable offline.</p>;
  if (record.instrumental || !record.lyrics?.trim()) {
    return <p className="text-sm text-zinc-400">Instrumental.</p>;
  }

  if (!timed || timed.length === 0) {
    return (
      <pre
        tabIndex={0}
        className="max-h-72 overflow-y-auto whitespace-pre-wrap font-sans text-sm leading-6 text-zinc-300 focus:outline-none focus:ring-2 focus:ring-fuchsia-300"
      >
        {record.lyrics}
      </pre>
    );
  }

  return (
    <ol
      ref={listRef}
      className="relative max-h-72 space-y-1 overflow-y-auto pr-1"
      aria-label="Timed lyrics"
    >
      {timed.map((line, index) => (
        <li key={`${line.t}-${index}`}>
          <button
            type="button"
            onClick={() => onSeek(line.t)}
            aria-current={index === active ? 'true' : undefined}
            className={`w-full rounded px-2 py-0.5 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-fuchsia-300 motion-reduce:transition-none ${
              index === active
                ? 'bg-fuchsia-500/15 font-semibold text-white'
                : index < active
                  ? 'text-zinc-400'
                  : 'text-zinc-300 hover:text-white'
            }`}
          >
            {line.text || '♪'}
          </button>
        </li>
      ))}
    </ol>
  );
}
