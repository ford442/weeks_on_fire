import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { List, Network, RotateCcw, Search } from 'lucide-react';

import { catalogMapModel } from '../lib/catalogMap/model';
import {
  filterActive,
  parseMapParams,
  presence as presenceOf,
  Presence,
  writeMapParams,
  type MapFilter,
  type MapUrlState,
} from '../lib/catalogMap/filters';
import { KIND_META, MAP_KINDS } from '../lib/catalogMap/style';
import { pluralize } from '../lib/plural';
import { statusOptions } from '../lib/status';

import FilterChip from './FilterChip';
import FilterSelect, { allValue } from './FilterSelect';
import MapCanvas from './catalogMap/MapCanvas';
import MapList from './catalogMap/MapList';
import MapPanel from './catalogMap/MapPanel';
import MapTimeline from './catalogMap/MapTimeline';

import type { CatalogNodeType } from '../lib/catalogMap/model';
import type { ProductionStatus } from '../lib/status';

/** Search hits as node indices, from the hub's MiniSearch index (loaded on the first query). */
function useSearchMatches(query: string): ReadonlySet<number> | null {
  const model = catalogMapModel();
  const deferred = useDeferredValue(query.trim());
  const [result, setResult] = useState<{ query: string; hits: ReadonlySet<number> } | null>(null);
  useEffect(() => {
    if (!deferred) return;
    let cancelled = false;
    void import('../lib/siteSearch').then(({ hubSearch }) => {
      const hits = new Set<number>();
      for (const hit of hubSearch().search(deferred, { limit: 500 })) {
        const node = model.byKey.get(hit.id);
        if (node) hits.add(node.index);
      }
      if (!cancelled) setResult({ query: deferred, hits });
    });
    return () => {
      cancelled = true;
    };
  }, [deferred, model]);
  if (!deferred) return null;
  // While a new query loads, keep the last answer rather than flashing everything back.
  return result?.hits ?? new Set();
}

export default function CatalogMap() {
  const model = catalogMapModel();
  const [params, setParams] = useSearchParams();
  const state = useMemo(() => parseMapParams(params, model), [params, model]);
  const forceRenderer = params.get('renderer') === '2d' ? ('2d' as const) : undefined;
  const [flyTo, setFlyTo] = useState<{ index: number } | null>(null);

  const update = useCallback(
    (patch: Partial<Omit<MapUrlState, 'filter'>> & { filter?: Partial<MapFilter> }) => {
      setParams(
        (previous) => {
          const current = parseMapParams(previous, model);
          return writeMapParams(previous, {
            ...current,
            ...patch,
            filter: { ...current.filter, ...patch.filter },
          });
        },
        { replace: true },
      );
    },
    [model, setParams],
  );

  const matches = useSearchMatches(state.query);
  const presence = useMemo(() => presenceOf(model, state.filter), [model, state.filter]);
  const shown = useMemo(
    () =>
      model.nodes.filter(
        (node) =>
          presence[node.index] === Presence.Shown && (matches === null || matches.has(node.index)),
      ),
    [model, presence, matches],
  );
  const present = useMemo(
    () => model.nodes.filter((node) => presence[node.index] !== Presence.Absent).length,
    [model, presence],
  );
  const selectedNode = state.selected ? model.byKey.get(state.selected) : undefined;
  const selected = selectedNode?.index ?? -1;

  const select = useCallback(
    (index: number) => update({ selected: model.nodes[index]?.key ?? null }),
    [model, update],
  );
  /** Select and fly the camera there (the panel, the list, a search pick). */
  const focus = useCallback(
    (index: number) => {
      select(index);
      setFlyTo({ index });
    },
    [select],
  );

  const toggleKind = (kind: CatalogNodeType) => {
    const kinds = new Set(state.filter.kinds ?? []);
    if (kinds.has(kind)) kinds.delete(kind);
    else kinds.add(kind);
    update({ filter: { kinds: kinds.size > 0 && kinds.size < MAP_KINDS.length ? kinds : null } });
  };

  const episodeOptions = model.episodes.map((node) => ({ value: node.id, label: node.title }));
  const searchHits = matches ? model.nodes.filter((node) => matches.has(node.index)) : [];
  const resetable = filterActive(state.filter) || state.query !== '';
  const label = `Catalog map: ${pluralize(shown.length, 'record')} drawn as discs linked by lines. The List view has the same records as text.`;

  return (
    <div className="mx-auto max-w-[1600px] space-y-3 px-4 py-5 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="View"
          className="flex rounded-md border border-zinc-800 p-0.5"
        >
          {(
            [
              ['map', 'Map', Network],
              ['list', 'List', List],
            ] as const
          ).map(([view, name, Icon]) => (
            <button
              key={view}
              type="button"
              aria-pressed={state.view === view}
              onClick={() => update({ view })}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-orange-300 ${
                state.view === view ? 'bg-orange-700 text-white' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Icon size={15} aria-hidden="true" />
              {name}
            </button>
          ))}
        </div>
        <form
          role="search"
          className="relative min-w-52 flex-1"
          onSubmit={(event) => {
            event.preventDefault();
            const first = searchHits[0];
            if (first) focus(first.index);
          }}
        >
          <label className="block">
            <span className="sr-only">Find a record on the map</span>
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="search"
              value={state.query}
              onChange={(event) => update({ query: event.target.value })}
              placeholder="Find a record, a character, a tag…"
              className="h-10 w-full rounded-md border border-zinc-800 bg-black/70 pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-zinc-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-400/30"
            />
          </label>
        </form>
        <div className="w-44">
          <FilterSelect
            label="Status"
            heightClass="h-10"
            value={state.filter.status ?? allValue}
            options={statusOptions()}
            onChange={(value) =>
              update({
                filter: { status: value === allValue ? null : (value as ProductionStatus) },
              })
            }
          />
        </div>
        <div className="w-56">
          <FilterSelect
            label="Episode"
            heightClass="h-10"
            value={state.filter.episode ?? allValue}
            options={episodeOptions}
            onChange={(value) => update({ filter: { episode: value === allValue ? null : value } })}
          />
        </div>
        {resetable && (
          <button
            type="button"
            onClick={() =>
              update({
                query: '',
                filter: { kinds: null, status: null, episode: null, until: null },
              })
            }
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-zinc-800 px-3 text-sm font-semibold text-zinc-300 transition hover:border-zinc-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <div role="group" aria-label="Kinds shown" className="flex flex-wrap gap-1.5">
        {MAP_KINDS.map((kind) => (
          <FilterChip
            key={kind}
            active={state.filter.kinds?.has(kind) ?? false}
            onClick={() => toggleKind(kind)}
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: KIND_META[kind].color }}
              />
              {KIND_META[kind].plural}
            </span>
          </FilterChip>
        ))}
      </div>

      {state.query.trim() !== '' && (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center gap-1.5 text-sm text-zinc-300"
        >
          <span>{pluralize(searchHits.length, 'match', 'matches')}</span>
          {searchHits.slice(0, 8).map((node) => (
            <button
              key={node.key}
              type="button"
              onClick={() => focus(node.index)}
              className="rounded border border-zinc-800 px-2 py-0.5 text-xs text-zinc-200 transition hover:border-zinc-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-orange-300"
            >
              {node.title}
            </button>
          ))}
        </div>
      )}

      <MapTimeline
        dates={model.dates}
        until={state.filter.until}
        count={present}
        onChange={(until) => update({ filter: { until } })}
      />

      {state.view === 'list' ? (
        <MapList
          model={model}
          shown={shown}
          selected={selected}
          onSelect={(index) => {
            update({ view: 'map', selected: model.nodes[index]?.key ?? null });
            setFlyTo({ index });
          }}
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="h-[62vh] min-h-[420px] lg:h-[calc(100vh-17rem)] lg:min-h-[560px]">
            <MapCanvas
              model={model}
              presence={presence}
              matches={matches}
              selected={selected}
              onSelect={select}
              flyTo={flyTo}
              forceRenderer={forceRenderer}
              label={label}
            />
          </div>
          <MapPanel
            model={model}
            shown={shown}
            selected={selectedNode}
            onClose={() => select(-1)}
            onPick={focus}
            onEpisode={(episode) => update({ filter: { episode } })}
          />
        </div>
      )}
    </div>
  );
}
