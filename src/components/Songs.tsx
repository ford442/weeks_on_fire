import { useDeferredValue, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Headphones, Search, SlidersHorizontal } from 'lucide-react';

import { linkedAudioFilenames, prefetchSong, songs, type SongSummary } from '../data/songs';
import { episodeWithSlot } from '../data/taxonomy';
import { crewPath } from '../routes/paths';
import { episodeOptions, genreOptions, optionValues } from '../lib/filterOptions';
import { firstCatalogItem } from '../lib/catalog';
import { getUnlistedTracks } from '../lib/songAudio';
import { formatSongDate } from '../lib/songDate';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useUrlFlag, useUrlParam } from '../hooks/useUrlState';
import { useWindowedList } from '../hooks/useWindowedList';
import {
  countByStatus,
  PRODUCTION_STATUSES,
  statusOptions,
  type ProductionStatus,
} from '../lib/status';

import FilterSelect, { allValue } from './FilterSelect';
import SongAudioPlayer from './SongAudioPlayer';
import SongDetail from './SongDetail';
import StatusBadge from './StatusBadge';
import VisualizerLink from './VisualizerLink';
import WorkspaceLayout from './WorkspaceLayout';
import WindowedListMore from './WindowedListMore';

const songStatusOptions = statusOptions(countByStatus(songs));
const songSearchText = new Map(
  songs.map((song) => [
    song.id,
    [
      song.title,
      song.genre,
      song.subgenre ?? '',
      song.description,
      episodeWithSlot(song.episode, song.slot),
      song.tags.join(' '),
    ]
      .join(' ')
      .toLowerCase(),
  ]),
);

type SongSort = 'added-desc' | 'added-asc' | 'title';

const hasAddedDates = songs.some((song) => Boolean(song.added));

const sortOptions: Array<{ value: SongSort; label: string; needsDate: boolean }> = [
  { value: 'added-desc', label: 'Date added, newest', needsDate: true },
  { value: 'added-asc', label: 'Date added, oldest', needsDate: true },
  { value: 'title', label: 'Title A–Z', needsDate: false },
];

export default function Songs() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();
  // Start on the linked song so a deep link never fetches the first song's record as well.
  const [selected, setSelected] = useState<SongSummary>(
    () => songs.find((song) => song.id === id) ?? firstCatalogItem(songs, 'songs'),
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useUrlParam('q', '');
  const episodes = useMemo(() => episodeOptions(songs.map((song) => song.episode)), []);
  const genres = useMemo(() => genreOptions(songs.map((song) => song.genre)), []);
  const [episode, setEpisode] = useUrlParam('episode', allValue, [
    allValue,
    ...optionValues(episodes),
  ]);
  const [genre, setGenre] = useUrlParam('genre', allValue, [allValue, ...optionValues(genres)]);
  const [status, setStatus] = useUrlParam<typeof allValue | ProductionStatus>('status', allValue, [
    allValue,
    ...PRODUCTION_STATUSES,
  ]);
  const [hasAudio, setHasAudio] = useUrlFlag('audio');
  const [instrumentalOnly, setInstrumentalOnly] = useUrlFlag('instrumental');
  const [sort, setSort] = useUrlParam<SongSort>(
    'sort',
    hasAddedDates ? 'added-desc' : 'title',
    sortOptions.map((option) => option.value),
  );
  const { copiedKey, copy: copyToClipboard } = useCopyToClipboard();
  const deferredQuery = useDeferredValue(query);
  const deferredEpisode = useDeferredValue(episode);
  const deferredGenre = useDeferredValue(genre);
  const deferredStatus = useDeferredValue(status);
  const deferredAudio = useDeferredValue(hasAudio);
  const deferredInstrumental = useDeferredValue(instrumentalOnly);
  const deferredSort = useDeferredValue(sort);

  const unlistedTracks = useMemo(() => getUnlistedTracks(linkedAudioFilenames), []);

  useEffect(() => {
    if (id) {
      const song = songs.find((entry) => entry.id === id);
      if (song) {
        setSelected(song);
        return;
      }
      void navigate(crewPath('/songs'), { replace: true });
      return;
    }

    if (songs[0]) {
      setSelected(songs[0]);
    }
  }, [id, navigate]);

  const filtered = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();

    const matches = songs.filter((song) => {
      const matchesSearch =
        normalizedQuery.length === 0 ||
        (songSearchText.get(song.id) ?? '').includes(normalizedQuery);

      return (
        matchesSearch &&
        (deferredEpisode === allValue || song.episode === deferredEpisode) &&
        (deferredGenre === allValue || song.genre === deferredGenre) &&
        (deferredStatus === allValue || song.status === deferredStatus) &&
        (!deferredAudio || Boolean(song.audioFile)) &&
        (!deferredInstrumental || song.instrumental)
      );
    });

    return matches.sort((a, b) => compareSongs(a, b, deferredSort));
  }, [
    deferredEpisode,
    deferredGenre,
    deferredAudio,
    deferredInstrumental,
    deferredQuery,
    deferredSort,
    deferredStatus,
  ]);

  const { setListElement, ...pageWindow } = useWindowedList(
    filtered.length,
    id ? filtered.findIndex((song) => song.id === selected.id) + 1 : 0,
    JSON.stringify([
      deferredQuery,
      deferredEpisode,
      deferredGenre,
      deferredStatus,
      deferredAudio,
      deferredInstrumental,
      deferredSort,
    ]),
  );

  const selectSong = (song: SongSummary) => {
    setSelected(song);
    setSheetOpen(true);
    void navigate({ pathname: crewPath(`/songs/${song.id}`), search });
  };

  return (
    <WorkspaceLayout
      storageKey="wof:songs-panel-width"
      sheetOpen={sheetOpen}
      onSheetClose={() => setSheetOpen(false)}
      label={
        <>
          <SlidersHorizontal size={17} aria-hidden="true" />
          Song workspace
        </>
      }
      panel={<SongDetail song={selected} copiedKey={copiedKey} onCopy={copyToClipboard} />}
      list={
        <div className="min-w-0 space-y-5">
          <div className="max-h-[60vh] overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-950 lg:max-h-[calc(100vh-7rem)]">
            <div className="sticky top-0 z-10 space-y-3 border-b border-zinc-800 bg-zinc-950 p-4">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
                <label className="relative block">
                  <span className="sr-only">Search songs, genres, and tags</span>
                  <Search
                    aria-hidden="true"
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search songs, genres, tags..."
                    className="h-11 w-full rounded-md border border-zinc-800 bg-black/70 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-zinc-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                  />
                </label>
                <label className="block">
                  <span className="sr-only">Sort</span>
                  <select
                    value={sort}
                    onChange={(event) => setSort(event.target.value as SongSort)}
                    className="h-11 w-full rounded-md border border-zinc-800 bg-black/70 px-3 text-sm text-white outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                  >
                    {sortOptions
                      .filter((option) => hasAddedDates || !option.needsDate)
                      .map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                  </select>
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <FilterSelect
                  label="Episode"
                  value={episode}
                  options={episodes}
                  onChange={setEpisode}
                />
                <FilterSelect label="Genre" value={genre} options={genres} onChange={setGenre} />
                <FilterSelect
                  label="Status"
                  value={status}
                  options={songStatusOptions}
                  onChange={(value) => setStatus(value as typeof allValue | ProductionStatus)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <FilterToggle pressed={hasAudio} onToggle={() => setHasAudio(!hasAudio)}>
                  <Headphones size={14} aria-hidden="true" />
                  Has audio
                </FilterToggle>
                <FilterToggle
                  pressed={instrumentalOnly}
                  onToggle={() => setInstrumentalOnly(!instrumentalOnly)}
                >
                  Instrumental
                </FilterToggle>
                <VisualizerLink />
                <p className="ml-auto text-sm tabular-nums text-zinc-400" aria-live="polite">
                  {filtered.length} of {songs.length}
                </p>
              </div>
            </div>

            {filtered.length > 0 ? (
              <>
                <ul ref={setListElement} className="divide-y divide-zinc-900">
                  {filtered.slice(0, pageWindow.count).map((song) => {
                    const isSelected = selected.id === song.id;
                    return (
                      <li
                        key={song.id}
                        className="flex items-center"
                        style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 48px' }}
                      >
                        <button
                          type="button"
                          onClick={() => selectSong(song)}
                          onPointerEnter={() => prefetchSong(song.id)}
                          onFocus={() => prefetchSong(song.id)}
                          aria-current={isSelected ? 'true' : undefined}
                          className={`flex min-w-0 flex-1 items-center gap-3 border-l-2 px-4 py-2.5 text-left text-sm transition focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-300 ${
                            isSelected
                              ? 'border-orange-400 bg-orange-500/10'
                              : 'border-transparent hover:bg-zinc-900'
                          }`}
                        >
                          <span
                            className={`min-w-0 flex-1 truncate font-medium ${
                              isSelected ? 'text-orange-100' : 'text-white'
                            }`}
                          >
                            {song.title}
                          </span>
                          <span className="hidden min-w-0 flex-1 truncate text-zinc-400 sm:block">
                            {song.subgenre ?? song.genre}
                          </span>
                          <StatusBadge status={song.status} size="xs" />
                          <time
                            dateTime={song.added}
                            className="w-24 shrink-0 text-right text-xs tabular-nums text-zinc-400"
                          >
                            {formatSongDate(song.added)}
                          </time>
                          <span className="flex w-4 shrink-0 justify-center text-orange-300">
                            {song.audioFile && (
                              <Headphones size={14} aria-label="Has audio" role="img" />
                            )}
                          </span>
                        </button>
                        <span className="w-10 shrink-0">
                          {song.audioFile && <VisualizerLink song={song} compact />}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <WindowedListMore {...pageWindow} total={filtered.length} />
              </>
            ) : (
              <div className="p-10 text-center text-zinc-400">
                No songs match the current filters.
              </div>
            )}
          </div>

          {unlistedTracks.length > 0 && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-white">Unlisted audio</h2>
                <p className="mt-1 text-sm text-zinc-400">
                  MP3 files in songs/ not yet linked to a catalog entry.
                </p>
              </div>
              <div className="grid gap-3">
                {unlistedTracks.map((track) => (
                  <article
                    key={track.id}
                    className="rounded-lg border border-zinc-800 bg-zinc-950 p-4"
                  >
                    <div className="mb-3 min-w-0">
                      <h3 className="truncate text-base font-semibold text-white">{track.title}</h3>
                      <p className="mt-1 text-xs text-zinc-400">{track.filename}</p>
                    </div>
                    <SongAudioPlayer audioFile={track.filename} title={track.title} />
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      }
    />
  );
}

interface FilterToggleProps {
  pressed: boolean;
  onToggle: () => void;
  children: ReactNode;
}

function FilterToggle({ pressed, onToggle, children }: FilterToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-orange-300 ${
        pressed
          ? 'border-orange-400 bg-orange-500/15 text-orange-100'
          : 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
      }`}
    >
      {children}
    </button>
  );
}

function compareSongs(a: SongSummary, b: SongSummary, sort: SongSort) {
  if (sort !== 'title') {
    const byDate = a.added.localeCompare(b.added);
    if (byDate !== 0) return sort === 'added-desc' ? -byDate : byDate;
  }
  return a.title.localeCompare(b.title);
}
