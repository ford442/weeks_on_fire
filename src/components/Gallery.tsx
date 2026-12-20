import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Copy,
  ImageIcon,
  PanelRightClose,
  PanelRightOpen,
  Search,
} from 'lucide-react';

import { filmScenes, imageKindMeta, type FilmScene, type ImageKind } from '../data/films';
import { cutawaySuggestions } from '../data/suggestions';
import { episodeWithSlot, toolLabel } from '../data/taxonomy';
import { firstCatalogItem } from '../lib/catalog';
import { pluralize } from '../lib/plural';
import { stillTransitionName } from '../lib/viewTransition';
import { episodeOptions, optionValues, themeOptions, toolOptions } from '../lib/filterOptions';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useStillParam } from '../hooks/useStillParam';
import { useUrlParam } from '../hooks/useUrlState';
import { useWindowedList } from '../hooks/useWindowedList';
import { crewPath } from '../routes/paths';
import {
  countByStatus,
  PRODUCTION_STATUSES,
  productionStatusMeta,
  statusOptions,
  type ProductionStatus,
} from '../lib/status';

import FilterChip from './FilterChip';
import FilterSelect, { allValue } from './FilterSelect';
import Lightbox from './Lightbox';
import PromptCard from './PromptCard';
import StatusBadge from './StatusBadge';
import Still from './Still';
import WindowedListMore from './WindowedListMore';

const statusCounts = countByStatus(filmScenes);
const sceneSearchText = new Map(
  filmScenes.map((scene) => [
    scene.id,
    [
      scene.title,
      episodeWithSlot(scene.episode, scene.slot),
      scene.tool ? toolLabel(scene.tool) : '',
      scene.prompt,
      scene.description,
      scene.theme,
      scene.musicCue,
      scene.musicStyle,
      imageKindMeta[scene.imageKind].label,
      productionStatusMeta[scene.status].label,
      scene.tags.join(' '),
    ]
      .join(' ')
      .toLowerCase(),
  ]),
);

export default function Gallery() {
  const [selected, setSelected] = useState<FilmScene>(firstCatalogItem(filmScenes, 'gallery'));
  const [query, setQuery] = useUrlParam('q', '');
  const filters = useMemo(
    () => ({
      episodes: episodeOptions(filmScenes.map((scene) => scene.episode)),
      themes: themeOptions(filmScenes.map((scene) => scene.theme)),
      tools: toolOptions(filmScenes.flatMap((scene) => (scene.tool ? [scene.tool] : []))),
    }),
    [],
  );
  const [episode, setEpisode] = useUrlParam('episode', allValue, [
    allValue,
    ...optionValues(filters.episodes),
  ]);
  const [theme, setTheme] = useUrlParam('theme', allValue, [
    allValue,
    ...optionValues(filters.themes),
  ]);
  const [tool, setTool] = useUrlParam('tool', allValue, [allValue, ...optionValues(filters.tools)]);
  const [imageKind, setImageKind] = useUrlParam<typeof allValue | ImageKind>('kind', allValue, [
    allValue,
    ...(Object.keys(imageKindMeta) as ImageKind[]),
  ]);
  const [status, setStatus] = useUrlParam<typeof allValue | ProductionStatus>('status', allValue, [
    allValue,
    ...PRODUCTION_STATUSES,
  ]);
  const [showWorkspace, setShowWorkspace] = useState(false);
  const { copiedKey, copy: copyToClipboard } = useCopyToClipboard();
  const deferredQuery = useDeferredValue(query);
  const deferredEpisode = useDeferredValue(episode);
  const deferredTheme = useDeferredValue(theme);
  const deferredTool = useDeferredValue(tool);
  const deferredKind = useDeferredValue(imageKind);
  const deferredStatus = useDeferredValue(status);

  const kindCounts = useMemo(() => {
    const counts: Record<ImageKind, number> = { scene: 0, test: 0, character: 0 };
    for (const scene of filmScenes) {
      counts[scene.imageKind] += 1;
    }
    return counts;
  }, []);

  // Carry a typed search over, so "gyre" in the archive opens Suggestions already filtered.
  const suggestionsSearch = query.trim() ? `?${new URLSearchParams({ q: query.trim() })}` : '';

  const filtered = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();

    return filmScenes.filter((scene) => {
      const matchesSearch =
        normalizedQuery.length === 0 ||
        (sceneSearchText.get(scene.id) ?? '').includes(normalizedQuery);

      return (
        matchesSearch &&
        (deferredEpisode === allValue || scene.episode === deferredEpisode) &&
        (deferredTheme === allValue || scene.theme === deferredTheme) &&
        (deferredTool === allValue || scene.tool === deferredTool) &&
        (deferredKind === allValue || scene.imageKind === deferredKind) &&
        (deferredStatus === allValue || scene.status === deferredStatus)
      );
    });
  }, [deferredEpisode, deferredKind, deferredQuery, deferredStatus, deferredTheme, deferredTool]);
  const lightbox = useStillParam(filtered, filmScenes);

  const { setListElement, ...pageWindow } = useWindowedList(
    filtered.length,
    0,
    JSON.stringify([
      deferredQuery,
      deferredEpisode,
      deferredTheme,
      deferredTool,
      deferredKind,
      deferredStatus,
    ]),
  );

  const openItem = (scene: FilmScene) => {
    setSelected(scene);
    if (scene.imageUrl) {
      lightbox.open(scene.id);
    } else {
      setShowWorkspace(true);
    }
  };

  return (
    <>
      <section
        className={`mx-auto grid max-w-[1600px] gap-5 px-4 py-5 sm:px-6 lg:px-8 ${
          showWorkspace ? 'xl:grid-cols-[minmax(0,1fr)_340px]' : ''
        }`}
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-800/90 bg-zinc-950/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-zinc-400">
                {filtered.length} of {pluralize(filmScenes.length, 'item')}
                <span className="mx-2 text-zinc-700">·</span>
                {filmScenes.filter((s) => s.imageUrl).length} with image
                {filmScenes.filter((s) => s.imageUrl).length === 1 ? '' : 's'}
              </p>
              <button
                type="button"
                onClick={() => setShowWorkspace((open) => !open)}
                className="inline-flex items-center gap-2 rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition hover:border-orange-500/50 hover:text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                {showWorkspace ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
                {showWorkspace ? 'Hide prompts' : 'Show prompts'}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <FilterChip active={imageKind === allValue} onClick={() => setImageKind(allValue)}>
                All ({filmScenes.length})
              </FilterChip>
              {(Object.keys(imageKindMeta) as ImageKind[]).map((kind) => (
                <FilterChip
                  key={kind}
                  active={imageKind === kind}
                  accentClass={imageKindMeta[kind].accent}
                  onClick={() => setImageKind(kind)}
                >
                  {imageKindMeta[kind].label} ({kindCounts[kind]})
                </FilterChip>
              ))}
              {/* Cutaway and gag ideas live once, in Suggestions; the archive only points there. */}
              <Link
                to={{ pathname: crewPath('/suggestions'), search: suggestionsSearch }}
                title="Cutaway, gag and scene ideas live in Suggestions"
                className="inline-flex items-center gap-1 rounded-md border border-dashed border-violet-500/40 px-2.5 py-1 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/10 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                Suggestions ({cutawaySuggestions.length})
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <div
              className={`mt-3 grid gap-3 ${
                filters.tools.length > 0
                  ? 'lg:grid-cols-[minmax(200px,1fr)_170px_170px_170px_170px]'
                  : 'lg:grid-cols-[minmax(200px,1fr)_170px_170px_170px]'
              }`}
            >
              <label className="relative block">
                <span className="sr-only">Search prompts, titles, and tags</span>
                <Search
                  aria-hidden="true"
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search prompts, scenes, tags..."
                  className="h-10 w-full rounded-md border border-zinc-800 bg-black/70 pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-zinc-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
                />
              </label>
              <FilterSelect
                label="Episode"
                value={episode}
                options={filters.episodes}
                onChange={setEpisode}
                heightClass="h-10"
              />
              <FilterSelect
                label="Status"
                value={status}
                options={statusOptions(statusCounts)}
                onChange={(value) => setStatus(value as typeof allValue | ProductionStatus)}
                heightClass="h-10"
              />
              <FilterSelect
                label="Theme"
                value={theme}
                options={filters.themes}
                onChange={setTheme}
                heightClass="h-10"
              />
              {filters.tools.length > 0 && (
                <FilterSelect
                  label="Tool"
                  value={tool}
                  options={filters.tools}
                  onChange={setTool}
                  heightClass="h-10"
                />
              )}
            </div>
          </div>

          <div
            ref={setListElement}
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5"
          >
            {filtered.slice(0, pageWindow.count).map((scene) => (
              <GalleryCard
                key={scene.id}
                scene={scene}
                selected={selected.id === scene.id}
                transitionName={
                  lightbox.lastOpenedId === scene.id ? stillTransitionName(scene.id) : undefined
                }
                copiedKey={copiedKey}
                onOpen={() => openItem(scene)}
                onSelect={() => setSelected(scene)}
                onCopy={copyToClipboard}
              />
            ))}
          </div>
          <WindowedListMore {...pageWindow} total={filtered.length} />

          {filtered.length === 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-10 text-center text-zinc-400">
              No items match the current filters.
            </div>
          )}
        </div>

        {showWorkspace && (
          <div className="xl:sticky xl:top-4 xl:self-start">
            <PromptCard scene={selected} copiedKey={copiedKey} onCopy={copyToClipboard} />
          </div>
        )}
      </section>

      {lightbox.index >= 0 && (
        <Lightbox
          scenes={lightbox.stills}
          index={lightbox.index}
          onIndexChange={lightbox.show}
          copiedKey={copiedKey}
          onClose={lightbox.close}
          onCopy={copyToClipboard}
        />
      )}
    </>
  );
}

interface GalleryCardProps {
  scene: FilmScene;
  selected: boolean;
  /** Set on the card the lightbox opened from, so the view transition morphs between them. */
  transitionName?: string;
  copiedKey: string | null;
  onOpen: () => void;
  onSelect: () => void;
  onCopy: (text: string, label: string, key: string) => void;
}

function GalleryCard({
  scene,
  selected,
  transitionName,
  copiedKey,
  onOpen,
  onSelect,
  onCopy,
}: GalleryCardProps) {
  const kind = imageKindMeta[scene.imageKind];

  return (
    <article
      style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 400px' }}
      className={`group flex flex-col overflow-hidden rounded-lg border bg-zinc-950 transition ${
        selected
          ? 'border-orange-500/60 ring-1 ring-orange-500/25'
          : 'border-zinc-800 hover:border-zinc-600'
      }`}
    >
      <button
        type="button"
        onClick={() => {
          onSelect();
          onOpen();
        }}
        className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-300"
      >
        {scene.imageUrl ? (
          <div className="relative aspect-[4/5] overflow-hidden bg-black">
            <Still
              src={scene.imageUrl}
              picture={scene.imagePicture}
              sizes="(min-width: 1536px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              alt={scene.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              loading="lazy"
              style={transitionName ? { viewTransitionName: transitionName } : undefined}
            />
            <span
              className={`absolute left-2 top-2 rounded border px-1.5 py-0.5 text-xs font-semibold ${kind.accent}`}
            >
              {kind.label}
            </span>
          </div>
        ) : (
          <div className="relative flex aspect-[4/5] flex-col justify-between bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-3">
            <span
              className={`self-start rounded border px-1.5 py-0.5 text-xs font-semibold ${kind.accent}`}
            >
              {kind.label}
            </span>
            <div className="flex flex-1 flex-col justify-center gap-2">
              <ImageIcon size={22} className="text-zinc-400" aria-hidden="true" />
              <p className="line-clamp-4 text-sm leading-6 text-zinc-400">{scene.prompt}</p>
            </div>
            <p className="text-xs font-semibold text-violet-300/80">Prompt only</p>
          </div>
        )}

        <div className="space-y-2 p-3">
          <StatusBadge status={scene.status} size="xs" />
          <p className="text-xs font-semibold text-orange-300/90">
            {episodeWithSlot(scene.episode, scene.slot)}
            {scene.tool && <span className="text-zinc-400"> · {toolLabel(scene.tool)}</span>}
          </p>
          <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-white">
            {scene.title}
          </h2>
          <p className="line-clamp-2 text-sm leading-6 text-zinc-400">{scene.description}</p>
        </div>
      </button>

      <div className="mt-auto grid grid-cols-2 border-t border-zinc-800">
        <button
          type="button"
          onClick={() => onCopy(scene.prompt, 'Prompt', `${scene.id}:card-prompt`)}
          className="flex items-center justify-center gap-1.5 px-2 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-zinc-900 hover:text-orange-200"
        >
          <Copy size={14} />
          {copiedKey === `${scene.id}:card-prompt` ? 'Copied' : 'Prompt'}
        </button>
        <button
          type="button"
          onClick={() => {
            onSelect();
            onOpen();
          }}
          className="border-l border-zinc-800 px-2 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-zinc-900 hover:text-orange-200"
        >
          {scene.imageUrl ? 'Open' : 'Details'}
        </button>
      </div>
    </article>
  );
}
