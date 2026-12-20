import { useEffect, useId, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface MapTimelineProps {
  /** Every `added` day, ascending. */
  dates: readonly string[];
  /** The scrubber's day; null is "today" (everything). */
  until: string | null;
  onChange: (until: string | null) => void;
  /** Records present on the scrubber's day, for the readout. */
  count: number;
}

const STEP_MS = 450;

/** Position on the slider: one stop per dated day, plus a last stop for "everything". */
function stopOf(dates: readonly string[], until: string | null): number {
  if (until === null) return dates.length;
  let stop = 0;
  while (stop < dates.length - 1 && dates[stop + 1]! <= until) stop += 1;
  return stop;
}

/**
 * The time scrubber: drag back through the `added` dates and the map shows the catalog as it was
 * that day; Play walks forward a day at a time so the universe grows on screen. Records without a
 * date (episodes, characters, scenes) are always there.
 */
export default function MapTimeline({ dates, until, onChange, count }: MapTimelineProps) {
  const id = useId();
  const [playing, setPlaying] = useState(false);
  const stop = stopOf(dates, until);
  const latest = useRef({ stop, onChange });
  useEffect(() => {
    latest.current = { stop, onChange };
  });

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const next = latest.current.stop + 1;
      if (next >= dates.length) {
        latest.current.onChange(null);
        setPlaying(false);
      } else {
        latest.current.onChange(dates[next]!);
      }
    }, STEP_MS);
    return () => window.clearInterval(timer);
  }, [playing, dates]);

  if (dates.length === 0) return null;

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    // From the end, Play starts over at the first day.
    if (until === null) onChange(dates[0]!);
    setPlaying(true);
  };
  const readout = until === null ? 'Today' : `As of ${until}`;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2">
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? 'Pause the timeline' : 'Play the catalog growing, day by day'}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-zinc-700 bg-black/60 text-zinc-100 transition hover:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-orange-300"
      >
        {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      </button>
      <label htmlFor={id} className="text-sm font-semibold text-zinc-300">
        Timeline
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={dates.length}
        step={1}
        value={stop}
        aria-valuetext={`${readout}: ${count} records`}
        onChange={(event) => {
          setPlaying(false);
          const value = Number(event.target.value);
          onChange(value >= dates.length ? null : dates[value]!);
        }}
        className="h-2 min-w-40 flex-1 cursor-pointer accent-orange-500"
      />
      <output htmlFor={id} className="min-w-44 text-right text-sm tabular-nums text-zinc-300">
        {readout} · {count} records
      </output>
    </div>
  );
}
