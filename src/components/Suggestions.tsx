import { useCallback, useDeferredValue, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Lightbulb, MessageSquare, Sparkles } from 'lucide-react';

import {
  cutawaySuggestions,
  useCutawayRecord,
  type CutawaySummary,
  type SuggestionKind,
} from '../data/suggestions';
import { schedule } from '../data/schedule';
import { crewPath, suggestionPath } from '../routes/paths';
import { rememberViewLocation } from '../routes/viewSearch';
import { getDialogVersionsForScene } from '../data/sceneDialogVersions';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useNowMinutes } from '../hooks/useNowMinutes';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useStoredFlag } from '../hooks/useStoredFlag';
import { useUrlParam } from '../hooks/useUrlState';
import {
  ALL,
  buildGuide,
  filterGuide,
  matchesFilters,
  slotAfter,
  slotOnAir,
  tuneClock,
  type SuggestionFilters,
} from '../lib/schedule';
import { countByStatus, PRODUCTION_STATUSES, type ProductionStatus } from '../lib/status';

import CutawayBoard from './suggestions/CutawayBoard';
import WorkspaceLayout from './WorkspaceLayout';
import DialogAudition from './suggestions/DialogAudition';
import ScheduleGuide from './suggestions/ScheduleGuide';
import StationBar, { type SuggestionsView } from './suggestions/StationBar';
import SuggestionsFilters from './suggestions/SuggestionsFilters';
import SuggestionsList from './suggestions/SuggestionsList';
import { useSightPreviews } from './suggestions/useSightPreviews';

const kindCounts = cutawaySuggestions.reduce<Record<SuggestionKind, number>>(
  (counts, cutaway) => {
    counts[cutaway.kind] += 1;
    return counts;
  },
  { musical: 0, gag: 0, scene: 0 },
);

const statusCounts = countByStatus(cutawaySuggestions);

/** The rundown resolved against the catalog once; filters and the clock only choose from it. */
const guide = buildGuide(schedule, cutawaySuggestions);

/**
 * Suggestions route, presented as the EyeWash Station program guide. Owns selection, filters,
 * the tuned time and clipboard state; the panes live in `./suggestions/`.
 *
 * - **Schedule** (default): timed slots, what is on now, ad breaks, then unscheduled cutaways.
 * - **List**: the flat cards, for working through everything in catalog order.
 * - Kind / status / search filters apply to both and live in the URL (`?kind=`, `?status=`, `?q=`).
 * - `/suggestions/:id` opens that cutaway's board; `?at=HH:MM` pins the guide to a time of day.
 */
export default function Suggestions() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();
  const [kind, setKind] = useUrlParam<typeof ALL | SuggestionKind>('kind', ALL, [
    ALL,
    'musical',
    'gag',
    'scene',
  ]);
  const [query, setQuery] = useUrlParam('q', '');
  const [status, setStatus] = useUrlParam<typeof ALL | ProductionStatus>('status', ALL, [
    ALL,
    ...PRODUCTION_STATUSES,
  ]);
  const [view, setView] = useUrlParam<SuggestionsView>('view', 'schedule', ['schedule', 'list']);
  const [at, setAt] = useUrlParam('at', '');

  const nowMinutes = useNowMinutes();
  const tuned = tuneClock(at, nowMinutes);
  const onAir = slotOnAir(guide.slots, tuned.minutes);
  const next = onAir ? slotAfter(guide.slots, onAir) : undefined;

  const reducedMotion = usePrefersReducedMotion();
  const [crtPreference, setCrtPreference] = useStoredFlag('wof:suggestions-crt');
  const crt = crtPreference && !reducedMotion;

  // A deep link opens its own board; otherwise the schedule opens on what is on air.
  const [initial] = useState(
    () =>
      cutawaySuggestions.find((cutaway) => cutaway.id === id) ??
      (view === 'schedule' ? onAir?.cutaway : undefined) ??
      cutawaySuggestions[0],
  );
  const [sheetOpen, setSheetOpen] = useState(() =>
    cutawaySuggestions.some((cutaway) => cutaway.id === id),
  );
  const [selectedId, setSelectedId] = useState(initial?.id ?? '');
  const [activeSegmentId, setActiveSegmentId] = useState('');
  const { copiedKey, copy: copyToClipboard } = useCopyToClipboard();
  const [workspaceTab, setWorkspaceTab] = useState<'prompts' | 'dialog'>('prompts');
  const [expandedExchangeId, setExpandedExchangeId] = useState<string | null>(null);

  const deferredKind = useDeferredValue(kind);
  const deferredStatus = useDeferredValue(status);
  const deferredQuery = useDeferredValue(query);
  const filters = useMemo<SuggestionFilters>(
    () => ({ kind: deferredKind, status: deferredStatus, query: deferredQuery }),
    [deferredKind, deferredStatus, deferredQuery],
  );

  const filtered = useMemo(
    () => cutawaySuggestions.filter((cutaway) => matchesFilters(cutaway, filters)),
    [filters],
  );
  const filteredGuide = useMemo(() => filterGuide(guide, filters), [filters]);
  const shown = view === 'schedule' ? filteredGuide.cutawayCount : filtered.length;
  const onAirVisible = useMemo(
    () =>
      onAir !== undefined &&
      filteredGuide.blocks.some((block) => block.slots.some((slot) => slot.key === onAir.key)),
    [filteredGuide, onAir],
  );

  const selected = useMemo(() => {
    const fromCatalog = cutawaySuggestions.find((cutaway) => cutaway.id === selectedId);
    return filtered.find((cutaway) => cutaway.id === selectedId) ?? fromCatalog ?? filtered[0];
  }, [filtered, selectedId]);

  // The list and guide work from bundled summaries; the open board fetches its full record
  // (segments, prompts, sight bank) from public/catalog/cutaways/<id>.json.
  const full = useCutawayRecord(selected?.id);
  const record = full.record;

  const activeSegment = useMemo(
    () => record?.segments.find((segment) => segment.id === activeSegmentId) ?? record?.segments[0],
    [activeSegmentId, record],
  );

  const sights = useSightPreviews(record, activeSegmentId, setActiveSegmentId);

  useEffect(() => {
    if (id) {
      const match = cutawaySuggestions.find((cutaway) => cutaway.id === id);
      if (match) {
        setSelectedId(match.id);
        return;
      }
      void navigate(crewPath('/suggestions'), { replace: true });
      return;
    }

    if (cutawaySuggestions[0] && !selectedId) {
      setSelectedId(cutawaySuggestions[0].id);
    }
  }, [id, navigate, selectedId]);

  useEffect(() => {
    if (!selected) {
      return;
    }
    if (selected.id !== selectedId) {
      setSelectedId(selected.id);
    }
  }, [selected, selectedId]);

  useEffect(() => {
    if (!record) return;
    const segmentIds = new Set(record.segments.map((segment) => segment.id));
    if (!segmentIds.has(activeSegmentId)) {
      setActiveSegmentId(record.segments[0]?.id ?? '');
    }
  }, [activeSegmentId, record]);

  const selectCutaway = (cutaway: CutawaySummary) => {
    if (cutaway.id !== selectedId) setActiveSegmentId('');
    setSelectedId(cutaway.id);
    setWorkspaceTab('prompts');
    setExpandedExchangeId(null);
    setSheetOpen(true);
    if (id !== cutaway.id) {
      void navigate({ pathname: suggestionPath(cutaway.id), search });
    }
  };

  const closeSheet = () => {
    setSheetOpen(false);
    // Closing the board means "done with it": the Suggestions tab should reopen the guide, not
    // pop the same board back up over it on a phone.
    rememberViewLocation('suggestions', crewPath('/suggestions'), search);
  };

  const jumpToOnAir = useCallback(() => {
    if (!onAir) return;
    const row = document.getElementById(`slot-${onAir.key}`);
    if (!row) return;
    row.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
    row.querySelector('button')?.focus({ preventScroll: true });
  }, [onAir, reducedMotion]);

  const dialogVersions = useMemo(
    () => (selected?.kind === 'scene' ? getDialogVersionsForScene(selected.id) : undefined),
    [selected],
  );

  useEffect(() => {
    if (!dialogVersions && workspaceTab === 'dialog') {
      setWorkspaceTab('prompts');
    }
  }, [dialogVersions, workspaceTab]);

  return (
    <WorkspaceLayout
      storageKey="wof:suggestions-panel-width"
      sheetOpen={sheetOpen}
      onSheetClose={closeSheet}
      label={
        <>
          {workspaceTab === 'dialog' ? <MessageSquare size={17} /> : <Lightbulb size={17} />}
          {workspaceTab === 'dialog' ? 'Dialog versions' : 'Prompt workspace'}
        </>
      }
      list={
        <div className="space-y-5">
          <StationBar
            station={guide.station}
            channel={guide.channel}
            view={view}
            onView={setView}
            guide={
              view === 'schedule'
                ? {
                    onAir,
                    next,
                    tuned,
                    onTune: setAt,
                    onLive: () => setAt(''),
                    canJump: onAirVisible,
                    onJump: jumpToOnAir,
                    onOpen: selectCutaway,
                    crt,
                    crtDisabled: reducedMotion,
                    onCrt: setCrtPreference,
                  }
                : undefined
            }
          />
          <SuggestionsFilters
            shown={shown}
            total={cutawaySuggestions.length}
            kindCounts={kindCounts}
            kind={kind}
            status={status}
            statusCounts={statusCounts}
            query={query}
            onKind={setKind}
            onStatus={setStatus}
            onQuery={setQuery}
          />
          {view === 'schedule' ? (
            <ScheduleGuide
              guide={filteredGuide}
              onAirKey={onAir?.key}
              selectedId={selected?.id}
              crt={crt}
              onSelect={selectCutaway}
            />
          ) : (
            <SuggestionsList
              suggestions={filtered}
              selectedId={selected?.id}
              selectedRecord={record}
              filterKey={JSON.stringify([deferredKind, deferredStatus, deferredQuery])}
              activeSegmentId={activeSegment?.id}
              previewSightBySegment={sights.previewSightBySegment}
              onSelectCutaway={selectCutaway}
              onSelectSegment={(cutaway, segmentId) => {
                selectCutaway(cutaway);
                setActiveSegmentId(segmentId);
              }}
            />
          )}
        </div>
      }
      panel={
        <div>
          {dialogVersions && (
            <div className="mb-3 flex gap-2">
              <WorkspaceTabButton
                active={workspaceTab === 'prompts'}
                label="Prompts"
                icon={<Sparkles size={15} />}
                onClick={() => setWorkspaceTab('prompts')}
              />
              <WorkspaceTabButton
                active={workspaceTab === 'dialog'}
                label={`Dialog (${dialogVersions.exchanges.length})`}
                icon={<MessageSquare size={15} />}
                onClick={() => setWorkspaceTab('dialog')}
              />
            </div>
          )}
          {selected && workspaceTab === 'dialog' && dialogVersions ? (
            <DialogAudition
              dialogSet={dialogVersions}
              expandedExchangeId={expandedExchangeId}
              copiedKey={copiedKey}
              onToggleExchange={(exchangeId) =>
                setExpandedExchangeId((prev) => (prev === exchangeId ? null : exchangeId))
              }
              onCopy={copyToClipboard}
            />
          ) : record && activeSegment ? (
            <CutawayBoard
              cutaway={record}
              segment={activeSegment}
              previewSight={sights.previewSightBySegment.get(activeSegment.id)}
              copiedKey={copiedKey}
              sights={sights.filteredSights}
              hasSightBank={sights.sightBank.length > 0}
              sightCategories={sights.sightCategories}
              sightCategory={sights.sightCategory}
              activeSightId={sights.previewBySegment[activeSegment.id]}
              slotLettersBySight={sights.slotLettersBySight}
              onActiveSegmentChange={setActiveSegmentId}
              onCopy={copyToClipboard}
              onClearPreview={() => sights.clearPreview(activeSegment.id)}
              onSightCategory={sights.setSightCategory}
              onSelectSight={sights.assignSight}
            />
          ) : selected && full.status === 'error' ? (
            <p
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-200"
            >
              Couldn’t load the prompts for {selected.title} ({full.error.message}).
            </p>
          ) : selected && full.status === 'loading' ? (
            <div role="status" aria-live="polite" className="space-y-3">
              <span className="sr-only">Loading prompts…</span>
              <div className="h-40 animate-pulse rounded-lg border border-zinc-800 bg-zinc-950 motion-reduce:animate-none" />
              <div className="h-64 animate-pulse rounded-lg border border-zinc-800 bg-zinc-950 motion-reduce:animate-none" />
            </div>
          ) : (
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-5 text-sm text-zinc-400">
              {selected && record?.segments.length === 0
                ? 'This suggestion has no timed segments yet.'
                : 'Select a suggestion to copy prompts.'}
            </div>
          )}
        </div>
      }
    />
  );
}

function WorkspaceTabButton({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-orange-300 ${
        active
          ? 'border-orange-500/60 bg-orange-500/15 text-orange-100'
          : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
