import {
  ChevronDown,
  ChevronUp,
  Link2,
  Loader2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  X,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { Link, useHref } from 'react-router-dom';

import { useSongRecord } from '../../data/songs';
import { currentId, upcomingIds, type RepeatMode } from '../../lib/playerQueue';
import { formatTimeParam, formatTimecode } from '../../lib/timecode';

import PlayerLyrics from './PlayerLyrics';
import { usePlayer, usePlayerSnapshot } from './PlayerContext';
import { resolveTrack } from './tracks';
import WaveformScrubber from './WaveformScrubber';

import type { PlayerTrack } from './playerEngine';

/** No display class: each use adds `inline-flex` or `hidden sm:inline-flex` (they would clash). */
const iconButton =
  'items-center justify-center rounded-full p-2 text-zinc-300 transition hover:text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-300 disabled:opacity-40';

/**
 * The persistent player: a bar pinned to the bottom of every public page, and an expanded view
 * (artwork, waveform, lyrics, queue). Lazy: its chunk loads the first time something is queued.
 */
export default function MiniPlayer() {
  const engine = usePlayer();
  const { track, queue, playing, loading, time, duration, error } = usePlayerSnapshot();
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const { record } = useSongRecord(track?.id);
  const peaks = record?.waveform?.peaks;

  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  if (!track || !queue) return null;
  const seek = (value: number) => engine.seek(value);

  return (
    <>
      {/* Keeps the footer clear of the fixed bar. */}
      <div aria-hidden="true" className="h-24" />
      <section
        aria-label="Music player"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-fuchsia-900/60 bg-[#0e0914]/95 shadow-[0_-12px_32px_rgba(0,0,0,0.5)] backdrop-blur"
      >
        {expanded && (
          <div
            id={panelId}
            className="mx-auto max-h-[70vh] max-w-5xl overflow-y-auto border-b border-zinc-900 px-4 py-5 sm:px-6"
          >
            <ExpandedView
              track={track}
              time={time}
              duration={duration}
              peaks={peaks}
              onSeek={seek}
            />
          </div>
        )}

        {!expanded && (
          <div
            aria-hidden="true"
            className="h-0.5 bg-fuchsia-400 sm:hidden"
            style={{ width: `${duration > 0 ? (time / duration) * 100 : 0}%` }}
          />
        )}

        <div className="mx-auto flex max-w-5xl items-center gap-3 px-3 py-2 sm:px-6">
          <Artwork track={track} className="h-12 w-12 shrink-0" />
          <div className="min-w-0 flex-1 sm:max-w-[14rem]">
            <Link
              to={`/listen/${track.id}`}
              className="block truncate text-sm font-semibold text-white hover:underline focus:outline-none focus:ring-2 focus:ring-fuchsia-300"
            >
              {track.title}
            </Link>
            <p className="truncate text-xs text-zinc-400">
              {error ? 'Couldn’t load this track' : track.artist}
            </p>
          </div>

          <div className="flex items-center">
            <button
              type="button"
              onClick={() => engine.previous()}
              aria-label="Previous track"
              className={`${iconButton} hidden sm:inline-flex`}
            >
              <SkipBack size={18} />
            </button>
            <button
              type="button"
              onClick={() => engine.toggle()}
              aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-fuchsia-700 text-white transition hover:bg-fuchsia-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-200"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin motion-reduce:animate-none" />
              ) : playing ? (
                <Pause size={18} />
              ) : (
                <Play size={18} className="ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => engine.next()}
              aria-label="Next track"
              className={`${iconButton} inline-flex`}
            >
              <SkipForward size={18} />
            </button>
          </div>

          {!expanded && (
            <div className="hidden flex-1 items-center gap-2 text-xs tabular-nums text-zinc-400 sm:flex">
              <span>{formatTimecode(time)}</span>
              <WaveformScrubber
                peaks={peaks}
                time={time}
                duration={duration}
                onSeek={seek}
                label={`Seek ${track.title}`}
                className="h-8 flex-1"
              />
              <span>{formatTimecode(duration)}</span>
            </div>
          )}

          <div className="ml-auto flex items-center sm:ml-0">
            <button
              type="button"
              onClick={() => engine.setShuffle(!queue.shuffle)}
              aria-pressed={queue.shuffle}
              aria-label="Shuffle"
              className={`${iconButton} hidden sm:inline-flex ${queue.shuffle ? 'text-fuchsia-300' : ''}`}
            >
              <Shuffle size={16} />
            </button>
            <RepeatButton
              repeat={queue.repeat}
              onClick={() => engine.cycleRepeat()}
              className="hidden sm:inline-flex"
            />
            <button
              type="button"
              onClick={() => setExpanded((open) => !open)}
              aria-expanded={expanded}
              aria-controls={expanded ? panelId : undefined}
              aria-label={expanded ? 'Collapse player' : 'Expand player: lyrics and queue'}
              className={`${iconButton} inline-flex`}
            >
              {expanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </button>
            <button
              type="button"
              onClick={() => engine.stop()}
              aria-label="Close player"
              className={`${iconButton} inline-flex`}
            >
              <X size={16} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

const REPEAT_LABELS: Record<RepeatMode, string> = {
  off: 'Repeat off',
  all: 'Repeat all',
  one: 'Repeat one',
};

function RepeatButton({
  repeat,
  onClick,
  className = 'inline-flex',
}: {
  repeat: RepeatMode;
  onClick: () => void;
  className?: string;
}) {
  const Icon = repeat === 'one' ? Repeat1 : Repeat;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${REPEAT_LABELS[repeat]}. Change repeat mode`}
      className={`${iconButton} ${className} ${repeat !== 'off' ? 'text-fuchsia-300' : ''}`}
    >
      <Icon size={16} />
    </button>
  );
}

function Artwork({ track, className }: { track: PlayerTrack; className: string }) {
  return track.artwork ? (
    <img src={track.artwork} alt="" className={`${className} rounded-md object-cover`} />
  ) : (
    <div
      aria-hidden="true"
      className={`${className} rounded-md bg-gradient-to-br from-fuchsia-700 via-fuchsia-950 to-orange-700`}
    />
  );
}

function ExpandedView({
  track,
  time,
  duration,
  peaks,
  onSeek,
}: {
  track: PlayerTrack;
  time: number;
  duration: number;
  peaks?: readonly number[];
  onSeek: (time: number) => void;
}) {
  const engine = usePlayer();
  const { queue } = usePlayerSnapshot();
  const [copied, setCopied] = useState(false);
  const shareHref = useHref(`/listen/${track.id}?t=${formatTimeParam(time)}`);

  const copyLink = () => {
    const url = new URL(shareHref, window.location.href).href;
    void navigator.clipboard?.writeText(url).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      },
      () => setCopied(false),
    );
  };

  const upNext = queue ? upcomingIds(queue) : [];
  const current = queue ? currentId(queue) : undefined;

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,16rem)_1fr]">
      <div>
        <Artwork track={track} className="aspect-square w-full max-w-[16rem]" />
        <p className="mt-3 text-xs uppercase tracking-[0.2em] text-fuchsia-300">{track.artist}</p>
        <h2 className="text-xl font-black text-white">{track.title}</h2>
        {queue?.context && (
          <p className="mt-1 text-xs text-zinc-400">
            Playing from{' '}
            <Link to={queue.context.path} className="text-orange-300 hover:underline">
              {queue.context.label}
            </Link>
          </p>
        )}
        <button
          type="button"
          onClick={copyLink}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-300 hover:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-300"
        >
          <Link2 size={14} />
          {copied ? 'Link copied' : `Copy link at ${formatTimecode(time)}`}
        </button>
        <span role="status" className="sr-only">
          {copied ? 'Link copied' : ''}
        </span>
      </div>

      <div className="min-w-0 space-y-6">
        <div className="flex items-center gap-3 text-xs tabular-nums text-zinc-400">
          <span>{formatTimecode(time)}</span>
          <WaveformScrubber
            peaks={peaks}
            time={time}
            duration={duration}
            onSeek={onSeek}
            label={`Seek ${track.title}`}
            className="h-14 flex-1"
          />
          <span>{formatTimecode(duration)}</span>
        </div>

        {queue && (
          // The bar hides these on phones; the expanded view always has them.
          <div className="flex items-center gap-1 sm:hidden">
            <button
              type="button"
              onClick={() => engine.previous()}
              aria-label="Previous track"
              className={`${iconButton} inline-flex`}
            >
              <SkipBack size={18} />
            </button>
            <button
              type="button"
              onClick={() => engine.setShuffle(!queue.shuffle)}
              aria-pressed={queue.shuffle}
              aria-label="Shuffle"
              className={`${iconButton} inline-flex ${queue.shuffle ? 'text-fuchsia-300' : ''}`}
            >
              <Shuffle size={16} />
            </button>
            <RepeatButton repeat={queue.repeat} onClick={() => engine.cycleRepeat()} />
          </div>
        )}

        <section aria-label="Lyrics">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
            Lyrics
          </h3>
          <PlayerLyrics songId={track.id} time={time} onSeek={onSeek} />
        </section>

        <section aria-label="Queue">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
            Up next
          </h3>
          {upNext.length === 0 ? (
            <p className="text-sm text-zinc-400">
              {queue?.repeat === 'one' ? 'Repeating this track.' : 'End of the queue.'}
            </p>
          ) : (
            <ol className="divide-y divide-zinc-900 rounded-lg border border-zinc-900">
              {upNext.map((id) => {
                const item = resolveTrack(id);
                if (!item || id === current) return null;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => engine.jumpTo(id)}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-zinc-900/70 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-fuchsia-300"
                    >
                      <span className="min-w-0 truncate text-zinc-200">{item.title}</span>
                      <span className="shrink-0 text-xs tabular-nums text-zinc-400">
                        {item.duration ? formatTimecode(item.duration) : ''}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
