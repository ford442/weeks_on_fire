import { useMemo } from 'react';
import { Link } from 'react-router-dom';

import StatusBadge from '../StatusBadge';
import { KIND_META, MAP_KINDS } from '../../lib/catalogMap/style';
import { pluralize } from '../../lib/plural';

import { KindDot } from './MapPanel';

import type { MapModel, MapNode } from '../../lib/catalogMap/model';

interface MapListProps {
  model: MapModel;
  /** Records to list (the same filters, scrubber day and search as the map). */
  shown: readonly MapNode[];
  selected: number;
  onSelect: (index: number) => void;
}

/**
 * The map as text: kind → record → the records it links to. Same data, same filters; the
 * accessible way through the catalog graph, and the quickest way to read it on a phone.
 */
export default function MapList({ model, shown, selected, onSelect }: MapListProps) {
  const groups = useMemo(
    () =>
      MAP_KINDS.map((kind) => ({
        kind,
        nodes: shown
          .filter((node) => node.type === kind)
          .sort((a, b) => b.degree - a.degree || a.title.localeCompare(b.title)),
      })).filter((group) => group.nodes.length > 0),
    [shown],
  );

  if (groups.length === 0) {
    return (
      <p className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
        Nothing matches these filters.
      </p>
    );
  }

  return (
    <div className="space-y-6" data-testid="catalog-map-list">
      {groups.map(({ kind, nodes }) => (
        <section key={kind} aria-labelledby={`map-list-${kind}`}>
          <h2
            id={`map-list-${kind}`}
            className="flex items-center gap-2 text-base font-semibold text-white"
          >
            <KindDot type={kind} />
            {KIND_META[kind].plural}
            <span className="text-sm font-normal text-zinc-400">({nodes.length})</span>
          </h2>
          <ul className="mt-2 divide-y divide-zinc-900 rounded-xl border border-zinc-800 bg-zinc-950">
            {nodes.map((node) => {
              const linked = (model.neighbours[node.index] ?? [])
                .map((index) => model.nodes[index]!)
                .sort(
                  (a, b) =>
                    MAP_KINDS.indexOf(a.type) - MAP_KINDS.indexOf(b.type) ||
                    a.title.localeCompare(b.title),
                );
              return (
                <li
                  key={node.key}
                  className={`px-3 py-2.5 ${node.index === selected ? 'bg-orange-500/10' : ''}`}
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <Link
                      to={node.path}
                      className="font-semibold text-zinc-100 underline-offset-2 hover:text-white hover:underline focus:outline-none focus:ring-2 focus:ring-orange-300"
                    >
                      {node.title}
                    </Link>
                    {node.status && <StatusBadge status={node.status} size="xs" />}
                    <span className="text-xs text-zinc-400">
                      {node.bench ? 'No links yet' : pluralize(node.degree, 'link')}
                      {node.added ? ` · added ${node.added}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelect(node.index)}
                      aria-label={`Show on map: ${node.title}`}
                      className="ml-auto rounded px-1.5 py-0.5 text-xs font-semibold text-orange-200 transition hover:bg-zinc-900 hover:text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300"
                    >
                      Show on map
                    </button>
                  </div>
                  {linked.length > 0 && (
                    <ul
                      aria-label={`Linked to ${node.title}`}
                      className="mt-1.5 flex flex-wrap gap-1.5"
                    >
                      {linked.map((other) => (
                        <li key={other.key}>
                          <Link
                            to={other.path}
                            className="inline-flex items-center gap-1.5 rounded border border-zinc-800 px-1.5 py-0.5 text-xs text-zinc-300 transition hover:border-zinc-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-orange-300"
                          >
                            <KindDot type={other.type} />
                            <span className="sr-only">{KIND_META[other.type].label}: </span>
                            {other.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
