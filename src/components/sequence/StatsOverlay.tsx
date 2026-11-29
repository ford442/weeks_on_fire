import type { StatsSummary } from '../../sequences/render/stats';
import type { RendererInfo, RendererMode } from '../../sequences/render/host';

interface StatsOverlayProps {
  mode: RendererMode;
  info: RendererInfo | null;
  summary: StatsSummary | null;
}

/** `?stats=1`: what drew the last frames and how much it cost, over the last 60 frames. */
export default function StatsOverlay({ mode, info, summary }: StatsOverlayProps) {
  const rows: [string, string][] = [
    ['thread', mode === 'worker' ? 'worker' : 'main'],
    ['context', info?.kind ?? '…'],
    ['kernel', info?.kernel ?? '…'],
  ];
  if (summary) {
    rows.push(
      ['buffer', `${summary.width}×${summary.height}`],
      ['cpu', `${summary.cpuMsAvg.toFixed(2)} ms avg · ${summary.cpuMsMax.toFixed(2)} max`],
      ['fps', summary.fps.toFixed(0)],
      ['draws', `${summary.drawCalls} (${summary.instances} objects)`],
      ['uniforms', String(summary.uniformCalls)],
      ['uploads', String(summary.bufferUploads)],
    );
  }
  return (
    <aside
      aria-label="Renderer stats"
      className="pointer-events-none absolute left-2 top-2 rounded bg-black/75 px-2 py-1 font-mono text-[10px] leading-4 text-lime-300"
    >
      <dl className="grid grid-cols-[auto_auto] gap-x-2">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-zinc-400">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
