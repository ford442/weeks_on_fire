import { useState, type ChangeEvent } from 'react';
import { Activity, FileJson, TriangleAlert } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';

import { useEditMode } from '../hooks/useEditMode';

import type {
  CatalogHealthCategory,
  CatalogHealthFinding,
  CatalogHealthRecordRef,
  CatalogHealthReport,
  CatalogHealthSeverity,
} from '../data/catalogHealth';

const categories: CatalogHealthCategory[] = ['orphan', 'gap', 'staleness', 'prompt-drift'];
const severities: CatalogHealthSeverity[] = ['info', 'warning', 'error'];
const categoryLabels: Record<CatalogHealthCategory, string> = {
  orphan: 'Orphans',
  gap: 'Gaps',
  staleness: 'Staleness',
  'prompt-drift': 'Prompt drift',
};
const severityStyles: Record<CatalogHealthSeverity, string> = {
  info: 'border-sky-500/30 bg-sky-500/10 text-sky-200',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
  error: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCountMap(value: unknown, keys: readonly string[]): boolean {
  return (
    isObject(value) &&
    keys.every((key) => {
      const count = value[key];
      return typeof count === 'number' && Number.isInteger(count) && count >= 0;
    })
  );
}

function isRecordRef(value: unknown): value is CatalogHealthRecordRef {
  if (!isObject(value) || typeof value.kind !== 'string' || typeof value.id !== 'string')
    return false;
  return value.href === undefined || typeof value.href === 'string';
}

function isFinding(value: unknown): value is CatalogHealthFinding {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    categories.includes(value.category as CatalogHealthCategory) &&
    severities.includes(value.severity as CatalogHealthSeverity) &&
    typeof value.title === 'string' &&
    typeof value.message === 'string' &&
    Array.isArray(value.evidence) &&
    value.evidence.every((item) => typeof item === 'string') &&
    (value.uncertainty === undefined || typeof value.uncertainty === 'string') &&
    (value.path === undefined || typeof value.path === 'string') &&
    (value.record === undefined || isRecordRef(value.record))
  );
}

function isCatalogHealthReport(value: unknown): value is CatalogHealthReport {
  if (!isObject(value) || value.schemaVersion !== 1) return false;
  if (
    typeof value.generatedAt !== 'string' ||
    typeof value.asOfDate !== 'string' ||
    !isObject(value.summary) ||
    typeof value.summary.total !== 'number' ||
    !Number.isInteger(value.summary.total) ||
    value.summary.total < 0 ||
    !isCountMap(value.summary.byCategory, categories) ||
    !isCountMap(value.summary.bySeverity, severities) ||
    !Array.isArray(value.methodology) ||
    !value.methodology.every((item) => typeof item === 'string') ||
    !Array.isArray(value.findings) ||
    !value.findings.every(isFinding)
  ) {
    return false;
  }
  return value.summary.total === value.findings.length;
}

function safeRecordHref(record: CatalogHealthRecordRef): string | null {
  const href = record.href;
  if (!href) return null;
  const routes: Partial<Record<CatalogHealthRecordRef['kind'], string[]>> = {
    song: ['/show/songs', '/listen'],
    cutaway: ['/show/suggestions'],
    sequence: ['/show/sequences'],
    character: ['/show/characters'],
    cartoon: ['/show/cartoons'],
    scene: ['/show/scenes'],
    episode: ['/show/episodes'],
  };
  for (const route of routes[record.kind] ?? []) {
    const prefix = `${route}/`;
    if (!href.startsWith(prefix)) continue;
    const encodedId = href.slice(prefix.length);
    if (!encodedId || encodedId.includes('/')) return null;
    try {
      const decodedId = decodeURIComponent(encodedId);
      const hasControlCharacter = [...decodedId].some((character) => {
        const codePoint = character.codePointAt(0);
        return codePoint !== undefined && (codePoint < 32 || codePoint === 127);
      });
      if (
        decodedId !== record.id ||
        decodedId === '.' ||
        decodedId === '..' ||
        decodedId.includes('\\') ||
        decodedId.includes('/') ||
        decodedId.includes('?') ||
        decodedId.includes('#') ||
        hasControlCharacter
      ) {
        return null;
      }
      return `${prefix}${encodeURIComponent(decodedId)}`;
    } catch {
      return null;
    }
  }
  return null;
}

export default function CatalogHealth() {
  const editMode = useEditMode();
  const [report, setReport] = useState<CatalogHealthReport | null>(null);
  const [filename, setFilename] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!editMode) return <Navigate to="/show" replace />;

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setError('');
    setMessage('');
    if (!file) return;

    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!isCatalogHealthReport(parsed)) {
        setReport(null);
        setFilename('');
        setError('This file is not a supported catalog-health report (schema version 1).');
        return;
      }
      setReport(parsed);
      setFilename(file.name);
      setMessage(`Loaded ${file.name}. This report is available only in this browser tab.`);
    } catch {
      setReport(null);
      setFilename('');
      setError('Could not read this JSON file. Choose a valid catalog-health report.');
    }
  };

  return (
    <section className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Activity className="mt-0.5 shrink-0 text-orange-300" size={20} aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-zinc-100">Local catalog-health report</h2>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-zinc-400">
              Generate the report in your repository checkout with{' '}
              <code className="text-zinc-200">npm run catalog:health</code>, then select{' '}
              <code className="text-zinc-200">.cache/catalog-health/report.json</code> below. The
              report stays in your checkout and is not included in the site or uploaded by this
              viewer.
            </p>
            <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md border border-zinc-700 bg-black/50 px-3 py-2 text-sm font-semibold text-zinc-200 transition hover:border-orange-400 hover:text-orange-100 focus-within:ring-2 focus-within:ring-orange-300">
              <FileJson size={16} aria-hidden="true" />
              Choose report JSON
              <input
                type="file"
                accept=".json,application/json"
                onChange={(event) => void handleFile(event)}
                className="sr-only"
                aria-label="Choose catalog-health report JSON"
              />
            </label>
            {filename && <p className="mt-2 text-xs text-zinc-500">Selected: {filename}</p>}
            {message && (
              <p role="status" className="mt-2 text-sm text-emerald-300">
                {message}
              </p>
            )}
            {error && (
              <p role="alert" className="mt-2 text-sm text-rose-300">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>

      {report ? (
        <>
          <section aria-label="Report summary" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <SummaryCard label="Total findings" value={report.summary.total} />
            {categories.map((category) => (
              <SummaryCard
                key={category}
                label={categoryLabels[category]}
                value={report.summary.byCategory[category]}
              />
            ))}
            <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4 sm:col-span-2 lg:col-span-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                By severity
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {severities.map((severity) => (
                  <span
                    key={severity}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${severityStyles[severity]}`}
                  >
                    {severity}: {report.summary.bySeverity[severity]}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-zinc-500">
                As of {report.asOfDate} · Generated {report.generatedAt}
              </p>
            </div>
          </section>

          {report.methodology.length > 0 ? (
            <details className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-zinc-300">
                Methodology and limits
              </summary>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-zinc-400">
                {report.methodology.map((item, index) => (
                  <li key={`methodology-${index}`}>{item}</li>
                ))}
              </ul>
            </details>
          ) : null}

          <section aria-label="Findings" className="space-y-3">
            <h2 className="text-lg font-semibold text-zinc-100">Findings</h2>
            {report.findings.length === 0 ? (
              <p className="rounded-lg border border-zinc-800 bg-zinc-950 p-5 text-sm text-zinc-400">
                No findings in this report.
              </p>
            ) : (
              report.findings.map((finding) => <FindingCard key={finding.id} finding={finding} />)
            )}
          </section>
        </>
      ) : (
        <p className="rounded-lg border border-dashed border-zinc-800 bg-zinc-950 p-6 text-center text-sm text-zinc-400">
          <TriangleAlert
            className="mr-2 inline-block text-amber-300"
            size={16}
            aria-hidden="true"
          />
          Choose a local report file to inspect its summary and findings.
        </p>
      )}
    </section>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

function FindingCard({ finding }: { finding: CatalogHealthFinding }) {
  const href = finding.record ? safeRecordHref(finding.record) : null;

  return (
    <article className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${severityStyles[finding.severity]}`}
        >
          {finding.severity}
        </span>
        <span className="rounded-md border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400">
          {categoryLabels[finding.category]}
        </span>
        {finding.record && href ? (
          <Link
            to={href}
            className="ml-auto text-xs font-semibold text-orange-300 underline underline-offset-2 hover:text-orange-100"
          >
            Open {finding.record.kind}: {finding.record.id}
          </Link>
        ) : null}
      </div>
      <h3 className="mt-3 font-semibold text-zinc-100">{finding.title}</h3>
      <p className="mt-1 text-sm leading-6 text-zinc-300">{finding.message}</p>
      {finding.path ? (
        <p className="mt-2 break-all font-mono text-xs text-zinc-400">{finding.path}</p>
      ) : null}
      {finding.evidence.length > 0 ? (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-5 text-zinc-400">
          {finding.evidence.map((item, index) => (
            <li key={`${finding.id}-evidence-${index}`}>{item}</li>
          ))}
        </ul>
      ) : null}
      {finding.uncertainty ? (
        <p className="mt-3 rounded border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-xs leading-5 text-amber-100/80">
          Uncertainty: {finding.uncertainty}
        </p>
      ) : null}
    </article>
  );
}
