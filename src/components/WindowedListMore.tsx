import { WINDOW_BATCH_SIZE, type useWindowedList } from '../hooks/useWindowedList';

type Props = Omit<ReturnType<typeof useWindowedList>, 'setListElement'> & { total: number };

export default function WindowedListMore({
  count,
  hasMore,
  loadMore,
  sentinelRef,
  supported,
  total,
}: Props) {
  if (!supported || total <= WINDOW_BATCH_SIZE || !hasMore) return null;
  return (
    <div className="relative">
      <button
        ref={sentinelRef}
        type="button"
        onClick={loadMore}
        className="sr-only rounded-md border border-zinc-700 bg-zinc-950 px-4 py-2 text-sm text-zinc-200 focus:not-sr-only focus:outline-none focus:ring-2 focus:ring-orange-300"
      >
        {`Show more (${total - count} remaining)`}
      </button>
    </div>
  );
}
