import { ChevronLeft, ChevronRight, Loader2, Pause, Play, Shuffle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useSongRecord } from '../data/songs';
import { formatTimecode } from '../lib/timecode';

import { artistFor, hasPublicAudio } from './catalog';
import { usePlayer, usePlayerSnapshot } from './player/PlayerContext';

import type { QueueContext } from '../lib/playerQueue';
import type { SongSummary as Song } from '../data/types';

/**
 * A page's track list and its "Now playing" card. Playback itself belongs to the site-wide player
 * (`player/PlayerProvider`), so it keeps going when the visitor leaves the page; this view starts
 * a queue from its own list and follows the player while it plays that list.
 */
export default function TrackPlayer({
  playable,
  upcoming,
  trackId,
  trackPath,
  trackHeading: Heading = 'h1',
  context,
  startAt,
}: {
  playable: Song[];
  upcoming: Song[];
  trackId?: string;
  trackPath: (id: string) => string;
  trackHeading?: 'h1' | 'h2';
  /** Where a queue started here comes from ("Playing from …" in the player). */
  context: QueueContext;
  /** Seconds from a `?t=` link: cue the selected track there. */
  startAt?: number;
}) {
  const navigate = useNavigate();
  const player = usePlayer();
  const snapshot = usePlayerSnapshot();

  const selected =
    playable.find((song) => song.id === trackId) ??
    upcoming.find((song) => song.id === trackId) ??
    playable[0] ??
    upcoming[0];
  const index = selected ? playable.findIndex((song) => song.id === selected.id) : -1;
  const canPlay = selected && hasPublicAudio(selected);
  const ids = playable.map((song) => song.id);
  const isCurrent = Boolean(selected && snapshot.track?.id === selected.id);
  const isPlaying = isCurrent && snapshot.playing;
  const playingId = snapshot.playing ? snapshot.track?.id : undefined;

  // `?t=`: cue the linked track at that time, unless the visitor is already listening to something.
  const cued = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (startAt === undefined || !selected || !canPlay) return;
    const key = `${selected.id}@${startAt}`;
    if (cued.current === key) return;
    cued.current = key;
    if (player.getSnapshot().track?.id === selected.id) player.seek(startAt);
    else if (!player.getSnapshot().playing) {
      player.playQueue(ids, selected.id, { context, startAt, autoplay: false });
    }
  }, [canPlay, context, ids, player, selected, startAt]);

  // Follow the player: when the track shown here ends and the queue moves on within this list,
  // show the new one (as the page used to when it owned the audio).
  const lastTrack = useRef(snapshot.track?.id);
  useEffect(() => {
    const previous = lastTrack.current;
    const now = snapshot.track?.id;
    lastTrack.current = now;
    if (!now || now === previous || previous !== selected?.id) return;
    if (playable.some((song) => song.id === now)) void navigate(trackPath(now), { replace: true });
  }, [navigate, playable, selected?.id, snapshot.track?.id, trackPath]);

  const playFrom = (song: Song, shuffle = false) =>
    player.playQueue(ids, shuffle ? undefined : song.id, { context, shuffle });

  const toggle = () => {
    if (!selected) return;
    if (isCurrent) player.toggle();
    else playFrom(selected);
  };

  /** Step through this list; while the player is on it, step the player instead. */
  const go = (offset: number) => {
    if (playable.length === 0) return;
    if (isCurrent) {
      if (offset > 0) player.next();
      else player.previous();
      return;
    }
    const next = playable[(Math.max(index, 0) + offset + playable.length) % playable.length];
    if (next) void navigate(trackPath(next.id));
  };

  return (
    <>
      {selected && (
        <section
          aria-label="Now playing"
          className="mb-8 rounded-2xl border border-fuchsia-900/50 bg-gradient-to-br from-fuchsia-950/40 via-zinc-950 to-orange-950/30 p-5 sm:p-7"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-fuchsia-300">
            {artistFor(selected)}
          </p>
          <Heading className="mt-1 text-3xl font-black text-white sm:text-4xl">
            {selected.title}
          </Heading>
          <p className="mt-1 text-sm text-zinc-400">
            {selected.subgenre ?? selected.genre}
            {selected.durationSec ? ` · ${formatTimecode(selected.durationSec)}` : ''}
          </p>
          <p className="mt-3 max-w-2xl text-zinc-300">{selected.description}</p>

          {canPlay ? (
            <div className="mt-5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous track"
                  className="rounded-full p-2 text-zinc-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-300"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={isPlaying ? `Pause ${selected.title}` : `Play ${selected.title}`}
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-fuchsia-700 text-white shadow-lg shadow-fuchsia-900/50 transition hover:bg-fuchsia-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-200"
                >
                  {isCurrent && snapshot.loading ? (
                    <Loader2 size={24} className="animate-spin motion-reduce:animate-none" />
                  ) : isPlaying ? (
                    <Pause size={24} />
                  ) : (
                    <Play size={24} className="ml-1" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next track"
                  className="rounded-full p-2 text-zinc-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-300"
                >
                  <ChevronRight size={22} />
                </button>
              </div>
              {isCurrent && (
                <label className="flex items-center gap-3 text-xs tabular-nums text-zinc-400">
                  <span>{formatTimecode(snapshot.time)}</span>
                  <input
                    type="range"
                    min={0}
                    max={snapshot.duration || 0}
                    step={0.1}
                    value={Math.min(snapshot.time, snapshot.duration || 0)}
                    onChange={(event) => player.seek(Number(event.target.value))}
                    aria-label={`Seek ${selected.title}`}
                    className="flex-1 accent-fuchsia-400"
                  />
                  <span>{formatTimecode(snapshot.duration)}</span>
                </label>
              )}
            </div>
          ) : (
            <p className="mt-5 inline-block rounded-full border border-zinc-700 px-3 py-1 text-sm text-zinc-400">
              Audio coming soon
            </p>
          )}

          {!selected.instrumental && <TrackLyrics songId={selected.id} />}
        </section>
      )}

      {playable.length > 0 && (
        <TrackList
          title="Tracks"
          songs={playable}
          selectedId={selected?.id}
          playingId={playingId}
          trackPath={trackPath}
          onPlayFrom={(song) => playFrom(song)}
          actions={
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => playable[0] && playFrom(playable[0])}
                className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-700 px-3 py-1 text-xs font-semibold text-white hover:bg-fuchsia-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-200"
              >
                <Play size={14} /> Play all
              </button>
              <button
                type="button"
                onClick={() => playable[0] && playFrom(playable[0], true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 px-3 py-1 text-xs font-semibold text-zinc-200 hover:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-200"
              >
                <Shuffle size={14} /> Shuffle
              </button>
            </div>
          }
        />
      )}
      {upcoming.length > 0 && (
        <TrackList
          title="Audio coming soon"
          songs={upcoming}
          selectedId={selected?.id}
          trackPath={trackPath}
          muted
        />
      )}
    </>
  );
}

function TrackList({
  title,
  songs: list,
  selectedId,
  playingId,
  trackPath,
  onPlayFrom,
  actions,
  muted = false,
}: {
  title: string;
  songs: Song[];
  selectedId?: string;
  playingId?: string;
  trackPath: (id: string) => string;
  onPlayFrom?: (song: Song) => void;
  actions?: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <section className="mb-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-400">{title}</h2>
        {actions}
      </div>
      <ol className="divide-y divide-zinc-900 overflow-hidden rounded-xl border border-zinc-900">
        {list.map((song, i) => {
          const active = song.id === selectedId;
          return (
            <li key={song.id} className={`flex items-center ${active ? 'bg-fuchsia-950/30' : ''}`}>
              <Link
                to={trackPath(song.id)}
                aria-current={active ? 'true' : undefined}
                className="flex min-w-0 flex-1 items-center gap-4 px-4 py-3 transition hover:bg-zinc-900/70 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-fuchsia-300"
              >
                <span className="w-6 text-right text-sm tabular-nums text-zinc-400">
                  {song.id === playingId ? '♪' : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block truncate font-semibold ${muted ? 'text-zinc-400' : 'text-zinc-100'}`}
                  >
                    {song.title}
                  </span>
                  <span className="block truncate text-xs text-zinc-400">
                    {artistFor(song)} · {song.subgenre ?? song.genre}
                  </span>
                </span>
                {song.durationSec ? (
                  <span className="text-xs tabular-nums text-zinc-400">
                    {formatTimecode(song.durationSec)}
                  </span>
                ) : null}
              </Link>
              {onPlayFrom && (
                <button
                  type="button"
                  onClick={() => onPlayFrom(song)}
                  aria-label={`Play from ${song.title}`}
                  className="mr-2 rounded-full p-2 text-zinc-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-300"
                >
                  <Play size={16} />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Lyrics live in the per-song record; fetched when a track is shown, not with the album. */
function TrackLyrics({ songId }: { songId: string }) {
  const { record } = useSongRecord(songId);
  if (!record?.lyrics?.trim()) return null;
  return (
    <details className="mt-6">
      <summary className="cursor-pointer text-sm font-semibold text-fuchsia-200">Lyrics</summary>
      <pre
        tabIndex={0}
        className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap font-sans text-sm leading-6 text-zinc-300"
      >
        {record.lyrics}
      </pre>
    </details>
  );
}
