import { ChevronLeft, ChevronRight, Loader2, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { useCoordinatedAudio } from '../hooks/useCoordinatedAudio';
import { loadSongAudioUrl } from '../lib/songAudio';
import { useSongRecord } from '../data/songs';

import { artistFor, hasPublicAudio } from './catalog';

import type { SongSummary as Song } from '../data/types';

export default function TrackPlayer({
  playable,
  upcoming,
  trackId,
  trackPath,
  trackHeading: Heading = 'h1',
}: {
  playable: Song[];
  upcoming: Song[];
  trackId?: string;
  trackPath: (id: string) => string;
  trackHeading?: 'h1' | 'h2';
}) {
  const navigate = useNavigate();
  const audioRef = useRef<HTMLAudioElement>(null);
  const requestedSong = useRef<string | undefined>(undefined);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadingSong, setLoadingSong] = useState<string>();
  const [progress, setProgress] = useState({ time: 0, duration: 0 });

  const selected =
    playable.find((song) => song.id === trackId) ??
    upcoming.find((song) => song.id === trackId) ??
    playable[0] ??
    upcoming[0];
  const index = selected ? playable.findIndex((song) => song.id === selected.id) : -1;
  const canPlay = selected && hasPublicAudio(selected);

  useLayoutEffect(() => {
    const audio = audioRef.current;
    if (requestedSong.current === selected?.id) return;
    requestedSong.current = undefined;
    if (audio?.hasAttribute('src')) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
  }, [selected?.id]);

  useCoordinatedAudio(
    selected?.id ?? 'public-player',
    audioRef,
    selected?.title ?? '',
    selected ? artistFor(selected) : undefined,
  );

  const playSong = useCallback(async (song: Song) => {
    const audio = audioRef.current;
    if (!audio || !song.audioFile) return;
    requestedSong.current = song.id;
    setLoadingSong(song.id);
    try {
      const url = await loadSongAudioUrl(song.audioFile);
      if (!url || audio !== audioRef.current || requestedSong.current !== song.id) return;
      if (audio.src !== new URL(url, window.location.href).href) audio.src = url;
      await audio.play();
    } catch {
      if (requestedSong.current === song.id) setIsPlaying(false);
    } finally {
      setLoadingSong((current) => (current === song.id ? undefined : current));
    }
  }, []);

  const go = useCallback(
    (offset: number, autoplay: boolean) => {
      if (playable.length === 0) return;
      const next = playable[(Math.max(index, 0) + offset + playable.length) % playable.length];
      if (!next) return;
      void navigate(trackPath(next.id));
      if (autoplay) void playSong(next);
    },
    [index, navigate, playSong, playable, trackPath],
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTime = () => setProgress({ time: audio.currentTime, duration: audio.duration || 0 });
    const onEnded = () => go(1, true);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onTime);
    audio.addEventListener('emptied', onTime);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onTime);
      audio.removeEventListener('emptied', onTime);
      audio.removeEventListener('ended', onEnded);
    };
  }, [go]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio || !selected) return;
    if (audio.paused || !audio.src) void playSong(selected);
    else audio.pause();
  };

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (audio && Number.isFinite(value)) audio.currentTime = value;
  };

  return (
    <>
      <audio ref={audioRef} preload="none" className="hidden" />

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
          <p className="mt-1 text-sm text-zinc-400">{selected.subgenre ?? selected.genre}</p>
          <p className="mt-3 max-w-2xl text-zinc-300">{selected.description}</p>

          {canPlay ? (
            <div className="mt-5 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => go(-1, isPlaying)}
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
                  {loadingSong === selected.id ? (
                    <Loader2 size={24} className="animate-spin" />
                  ) : isPlaying ? (
                    <Pause size={24} />
                  ) : (
                    <Play size={24} className="ml-1" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => go(1, isPlaying)}
                  aria-label="Next track"
                  className="rounded-full p-2 text-zinc-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-300"
                >
                  <ChevronRight size={22} />
                </button>
              </div>
              <label className="flex items-center gap-3 text-xs tabular-nums text-zinc-400">
                <span>{formatTime(progress.time)}</span>
                <input
                  type="range"
                  min={0}
                  max={progress.duration || 0}
                  step={0.1}
                  value={progress.time}
                  onChange={(event) => seek(Number(event.target.value))}
                  aria-label={`Seek ${selected.title}`}
                  className="flex-1 accent-fuchsia-400"
                />
                <span>{formatTime(progress.duration)}</span>
              </label>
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
          isPlaying={isPlaying}
          trackPath={trackPath}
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
  trackPath,
  isPlaying = false,
  muted = false,
}: {
  title: string;
  songs: Song[];
  selectedId?: string;
  trackPath: (id: string) => string;
  isPlaying?: boolean;
  muted?: boolean;
}) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-zinc-400">
        {title}
      </h2>
      <ol className="divide-y divide-zinc-900 overflow-hidden rounded-xl border border-zinc-900">
        {list.map((song, i) => {
          const active = song.id === selectedId;
          return (
            <li key={song.id}>
              <Link
                to={trackPath(song.id)}
                aria-current={active ? 'true' : undefined}
                className={`flex items-center gap-4 px-4 py-3 transition hover:bg-zinc-900/70 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-fuchsia-300 ${
                  active ? 'bg-fuchsia-950/30' : ''
                }`}
              >
                <span className="w-6 text-right text-sm tabular-nums text-zinc-400">
                  {active && isPlaying ? '♪' : i + 1}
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
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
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
