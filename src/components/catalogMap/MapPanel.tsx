import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';

import RelatedLinks from '../RelatedLinks';
import StatusBadge from '../StatusBadge';
import { KIND_META, MAP_KINDS } from '../../lib/catalogMap/style';
import { pluralize } from '../../lib/plural';
import { PRODUCTION_STATUSES, productionStatusMeta } from '../../lib/status';

import type { MapModel, MapNode } from '../../lib/catalogMap/model';

/** A record's one-line summary from the search corpus, which loads with the map's search. */
function useSummary(key: string | undefined): string | undefined {
  const [summary, setSummary] = useState<{ key: string; text: string } | null>(null);
  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    void import('../../data/generated/search-index').then(({ searchDocuments }) => {
      const text = searchDocuments.find((document) => document.id === key)?.summary ?? '';
      if (!cancelled) setSummary({ key, text });
    });
    return () => {
      cancelled = true;
    };
  }, [key]);
  return summary && summary.key === key ? summary.text : undefined;
}

export function KindDot({ type }: { type: MapNode['type'] }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
      style={{ backgroundColor: KIND_META[type].color }}
    />
  );
}

interface RecordCardProps {
  node: MapNode;
  onClose: () => void;
}

function RecordCard({ node, onClose }: RecordCardProps) {
  const summary = useSummary(node.key);
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-zinc-400">
            <KindDot type={node.type} />
            {KIND_META[node.type].label}
          </p>
          <h2 className="mt-1 text-lg font-semibold leading-snug text-white">{node.title}</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close record"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-zinc-700 text-zinc-300 transition hover:border-zinc-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-orange-300"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
        {node.status && <StatusBadge status={node.status} size="xs" />}
        <span>{pluralize(node.degree, 'link')}</span>
        {node.added && <span>Added {node.added}</span>}
        {node.bench && <span className="text-amber-200">On the bench</span>}
      </div>
      {summary && <p className="text-sm leading-6 text-zinc-300">{summary}</p>}
      <Link
        to={node.path}
        className="inline-flex items-center gap-1.5 rounded-md bg-orange-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-300"
      >
        Open page
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
      <RelatedLinks
        type={node.type}
        id={node.id}
        heading="Linked records"
        emptyText="No links yet. It waits on the bench, the outer ring."
      />
    </div>
  );
}

interface OverviewProps {
  model: MapModel;
  shown: readonly MapNode[];
  onPick: (index: number) => void;
  onEpisode: (id: string) => void;
}

/** With nothing selected: what the colours mean, who carries the most, which episodes are thin. */
function MapOverview({ model, shown, onPick, onEpisode }: OverviewProps) {
  const counts = useMemo(() => {
    const byKind = new Map<MapNode['type'], number>();
    for (const node of shown) byKind.set(node.type, (byKind.get(node.type) ?? 0) + 1);
    return byKind;
  }, [shown]);
  const busiest = useMemo(
    () =>
      shown
        .filter((node) => node.type !== 'episode' && node.degree > 0)
        .sort((a, b) => b.degree - a.degree || a.title.localeCompare(b.title))
        .slice(0, 6),
    [shown],
  );
  const episodes = useMemo(
    () => [...model.episodes].sort((a, b) => a.degree - b.degree || a.id.localeCompare(b.id)),
    [model.episodes],
  );
  const bench = shown.filter((node) => node.bench).length;

  return (
    <div className="space-y-5 text-sm">
      <section aria-labelledby="map-legend-kinds">
        <h2
          id="map-legend-kinds"
          className="text-xs font-semibold uppercase tracking-wide text-zinc-400"
        >
          Colour is the kind
        </h2>
        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
          {MAP_KINDS.map((kind) => (
            <li key={kind} className="flex items-center gap-2 text-zinc-300">
              <KindDot type={kind} />
              {KIND_META[kind].plural}
              <span className="ml-auto tabular-nums text-zinc-400">{counts.get(kind) ?? 0}</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="map-legend-status">
        <h2
          id="map-legend-status"
          className="text-xs font-semibold uppercase tracking-wide text-zinc-400"
        >
          The ring is the status · size is links
        </h2>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {PRODUCTION_STATUSES.map((status) => (
            <li key={status} className="flex items-center gap-1.5 text-xs text-zinc-300">
              <span
                aria-hidden="true"
                className="inline-block h-3 w-3 rounded-full border-2"
                style={{ borderColor: productionStatusMeta[status].color }}
              />
              {productionStatusMeta[status].label}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs leading-5 text-zinc-400">
          Episodes, characters and 3D sequences have no production stage, so no ring.{' '}
          {pluralize(bench, 'record')} with no links yet sit on the bench, the outer ring.
        </p>
      </section>
      {busiest.length > 0 && (
        <section aria-labelledby="map-busiest">
          <h2
            id="map-busiest"
            className="text-xs font-semibold uppercase tracking-wide text-zinc-400"
          >
            Most linked
          </h2>
          <ol className="mt-2 space-y-1">
            {busiest.map((node) => (
              <li key={node.key}>
                <button
                  type="button"
                  onClick={() => onPick(node.index)}
                  className="flex w-full items-center gap-2 rounded px-1 py-0.5 text-left text-zinc-200 transition hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-300"
                >
                  <KindDot type={node.type} />
                  <span className="min-w-0 flex-1 truncate">{node.title}</span>
                  <span className="tabular-nums text-zinc-400">{node.degree}</span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
      <section aria-labelledby="map-episodes">
        <h2
          id="map-episodes"
          className="text-xs font-semibold uppercase tracking-wide text-zinc-400"
        >
          Episodes, thinnest first
        </h2>
        <ul className="mt-2 space-y-1">
          {episodes.map((node) => (
            <li key={node.key}>
              <button
                type="button"
                onClick={() => onEpisode(node.id)}
                className="flex w-full items-center gap-2 rounded px-1 py-0.5 text-left text-zinc-200 transition hover:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-orange-300"
              >
                <KindDot type="episode" />
                <span className="min-w-0 flex-1 truncate">{node.title}</span>
                <span className="tabular-nums text-zinc-400">{pluralize(node.degree, 'link')}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

interface MapPanelProps extends OverviewProps {
  selected: MapNode | undefined;
  onClose: () => void;
}

export default function MapPanel({ selected, onClose, ...overview }: MapPanelProps) {
  return (
    <aside
      aria-label={selected ? `${selected.title}, on the map` : 'Map legend'}
      className="rounded-xl border border-zinc-800 bg-zinc-950 p-4"
    >
      {selected ? <RecordCard node={selected} onClose={onClose} /> : <MapOverview {...overview} />}
    </aside>
  );
}
