import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildCatalogGraph } from './catalog-graph';
import {
  loadCartoons,
  loadCharacters,
  loadCutaways,
  loadEpisodes,
  loadGallery,
  loadProductions,
  loadSceneBoards,
  loadSchedule,
  loadSequences,
  loadSongs,
  type LoadedProduction,
} from './load';
import { loadCatalogHealthMetadata } from './health-metadata';

import type {
  CatalogHealthCategory,
  CatalogHealthFinding,
  CatalogHealthRecordKind,
  CatalogHealthRecordRef,
  CatalogHealthReport,
  CatalogHealthSeverity,
} from '../../src/data/catalogHealth';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const defaultOutputDir = join(repoRoot, '.cache/catalog-health');
const DEFAULT_REVIEW_DAYS = 180;
const ACTIVE_STATUSES = new Set([
  'suggested',
  'ready-to-generate',
  'generated',
  'in-edit',
  'seed',
  'sketched',
]);
const CATEGORY_ORDER: CatalogHealthCategory[] = ['orphan', 'gap', 'staleness', 'prompt-drift'];
const SEVERITY_ORDER: CatalogHealthSeverity[] = ['error', 'warning', 'info'];
const CATEGORY_LABELS: Record<CatalogHealthCategory, string> = {
  orphan: 'Orphans',
  gap: 'Gaps',
  staleness: 'Staleness',
  'prompt-drift': 'Prompt drift',
};

export interface StatusRecord {
  kind: CatalogHealthRecordKind;
  id: string;
  status: string;
  statusChangedAt?: string;
  addedAt?: string;
  path: string;
  recordRef?: CatalogHealthRecordRef;
}

interface PromptSegment {
  id: string;
  grokImaginePrompt: string;
  geminiOmniPrompt: string;
  promptVariations: string[];
}

function finding(input: CatalogHealthFinding): CatalogHealthFinding {
  return input;
}

function recordRef(kind: CatalogHealthRecordKind, id: string): CatalogHealthRecordRef {
  const routes: Partial<Record<CatalogHealthRecordKind, string>> = {
    song: '/show/songs',
    cutaway: '/show/suggestions',
    scene: '/show/scenes',
    episode: '/show/episodes',
    character: '/show/characters',
    cartoon: '/show/cartoons',
    sequence: '/show/sequences',
  };
  const base = routes[kind];
  return {
    kind,
    id,
    ...(base ? { href: `${base}/${encodeURIComponent(id)}` } : {}),
  };
}

export function digestSegmentPrompt(segment: PromptSegment): string {
  const normalized = JSON.stringify({
    id: segment.id,
    grokImaginePrompt: segment.grokImaginePrompt.trim(),
    geminiOmniPrompt: segment.geminiOmniPrompt.trim(),
    promptVariations: segment.promptVariations.map((prompt) => prompt.trim()),
  });
  return createHash('sha256').update(normalized).digest('hex');
}

export function statusAgeDays(statusChangedAt: string, asOfDate: string): number | null {
  const isDate = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  };
  if (!isDate(statusChangedAt) || !isDate(asOfDate)) return null;
  const start = Date.parse(`${statusChangedAt}T00:00:00.000Z`);
  const end = Date.parse(`${asOfDate}T00:00:00.000Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  return Math.floor((end - start) / 86_400_000);
}

export function summarizeFindings(
  findings: readonly CatalogHealthFinding[],
): CatalogHealthReport['summary'] {
  const byCategory: CatalogHealthReport['summary']['byCategory'] = {
    orphan: 0,
    gap: 0,
    staleness: 0,
    'prompt-drift': 0,
  };
  const bySeverity: CatalogHealthReport['summary']['bySeverity'] = {
    error: 0,
    warning: 0,
    info: 0,
  };
  for (const item of findings) {
    byCategory[item.category] += 1;
    bySeverity[item.severity] += 1;
  }
  return { total: findings.length, byCategory, bySeverity };
}

export function renderCatalogHealthMarkdown(report: CatalogHealthReport): string {
  const lines = [
    '# Catalog health report',
    '',
    `Generated: ${report.generatedAt}`,
    `As of: ${report.asOfDate}`,
    '',
    '## Summary',
    '',
    `- Findings: ${report.summary.total}`,
    ...CATEGORY_ORDER.map(
      (category) => `- ${CATEGORY_LABELS[category]}: ${report.summary.byCategory[category]}`,
    ),
    ...SEVERITY_ORDER.map((severity) => `- ${severity}: ${report.summary.bySeverity[severity]}`),
    '',
    '## Methodology and limitations',
    '',
    ...report.methodology.map((item) => `- ${item}`),
    '',
  ];
  for (const category of CATEGORY_ORDER) {
    const items = report.findings.filter((item) => item.category === category);
    if (items.length === 0) continue;
    lines.push(`## ${CATEGORY_LABELS[category]}`, '');
    for (const item of items) {
      lines.push(`### ${item.title} (${item.severity})`, '', item.message, '');
      if (item.record) {
        const label = `${item.record.kind}: ${item.record.id}`;
        lines.push(
          item.record.href ? `Record: [${label}](${item.record.href})` : `Record: ${label}`,
          '',
        );
      }
      if (item.path) lines.push(`Path: \`${item.path}\``, '');
      if (item.evidence.length > 0) {
        lines.push('Evidence:', '', ...item.evidence.map((line) => `- ${line}`), '');
      }
      if (item.uncertainty) lines.push(`Uncertainty: ${item.uncertainty}`, '');
    }
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

export function statusFindings(
  records: readonly StatusRecord[],
  asOfDate: string,
  days: number,
): CatalogHealthFinding[] {
  return records.flatMap((record): CatalogHealthFinding[] => {
    if (!ACTIVE_STATUSES.has(record.status)) return [];
    const ref = record.recordRef ?? recordRef(record.kind, record.id);
    if (!record.statusChangedAt) {
      const ageSinceAdded = record.addedAt ? statusAgeDays(record.addedAt, asOfDate) : null;
      if (ageSinceAdded !== null && ageSinceAdded > days) {
        return [
          finding({
            id: `staleness:added-candidate:${record.kind}:${record.id}`,
            category: 'staleness',
            severity: 'info',
            title: 'Possible stale candidate based on added date',
            message: `The record was added ${ageSinceAdded} days ago, beyond the ${days}-day review interval; status age is still unverified.`,
            evidence: [
              `added: ${record.addedAt}`,
              `Age since added: ${ageSinceAdded} days`,
              `Review interval: ${days} days`,
            ],
            uncertainty:
              'Age since added does not establish that the current status is unchanged or that work has been inactive.',
            path: record.path,
            record: ref,
          }),
        ];
      }
      return [
        finding({
          id: `staleness:unverifiable:${record.kind}:${record.id}`,
          category: 'staleness',
          severity: 'info',
          title: 'Status age is unverifiable',
          message: `No statusChangedAt metadata is recorded for the current ${record.status} status.`,
          evidence: [
            ...(record.addedAt ? [`added: ${record.addedAt}`] : []),
            'No status age is inferred from added, lastEditedAt, filesystem timestamps, or git history.',
          ],
          uncertainty:
            'The current status may be fresh or old; the repository does not record when it was set.',
          path: record.path,
          record: ref,
        }),
      ];
    }
    const ageDays = statusAgeDays(record.statusChangedAt, asOfDate);
    if (ageDays === null) {
      return [
        finding({
          id: `staleness:invalid-date:${record.kind}:${record.id}`,
          category: 'staleness',
          severity: 'warning',
          title: 'Status date cannot be assessed',
          message: `statusChangedAt is not a valid date: ${record.statusChangedAt}.`,
          evidence: [`Report date: ${asOfDate}`],
          path: record.path,
          record: ref,
        }),
      ];
    }
    if (ageDays < 0) {
      return [
        finding({
          id: `staleness:future-date:${record.kind}:${record.id}`,
          category: 'staleness',
          severity: 'warning',
          title: 'Status date is in the future',
          message: `statusChangedAt is ${record.statusChangedAt}, after report date ${asOfDate}.`,
          evidence: [`Report date: ${asOfDate}`],
          path: record.path,
          record: ref,
        }),
      ];
    }
    if (ageDays <= days) return [];
    return [
      finding({
        id: `staleness:aged:${record.kind}:${record.id}`,
        category: 'staleness',
        severity: 'warning',
        title: 'Work status is past its review interval',
        message: `The current ${record.status} status has been recorded for ${ageDays} days.`,
        evidence: [`statusChangedAt: ${record.statusChangedAt}`, `Review interval: ${days} days`],
        uncertainty:
          'This relies on author-maintained statusChangedAt metadata, not historical status events.',
        path: record.path,
        record: ref,
      }),
    ];
  });
}

function statusRecords(
  root: string,
  metadata: ReturnType<typeof loadCatalogHealthMetadata>,
  productions: LoadedProduction[],
): StatusRecord[] {
  const statusDates = metadata.statusChangedAt;
  const songs = loadSongs(root);
  const cutaways = loadCutaways(root);
  const gallery = loadGallery(root);
  const sceneBoards = loadSceneBoards(root);
  const cartoons = loadCartoons(root);
  return [
    ...songs.map((item) => ({
      kind: 'song' as const,
      id: item.id,
      status: item.status,
      statusChangedAt: statusDates.songs[item.id],
      addedAt: item.added,
      path: `songs/${item.sourceFile}`,
    })),
    ...cutaways.map((item) => ({
      kind: 'cutaway' as const,
      id: item.id,
      status: item.status,
      statusChangedAt: statusDates.cutaways[item.id],
      addedAt: item.added,
      path: `content/cutaways/${item.id}.json`,
    })),
    ...gallery.map((item) => ({
      kind: 'gallery' as const,
      id: item.id,
      status: item.status,
      statusChangedAt: statusDates.gallery[item.id],
      addedAt: item.added,
      path: 'content/gallery.json',
    })),
    ...sceneBoards.map((item) => ({
      kind: 'scene' as const,
      id: item.id,
      status: item.status,
      statusChangedAt: statusDates.sceneBoards[item.id],
      path: `content/scenes/${item.id}.json`,
    })),
    ...cartoons.map((item) => ({
      kind: 'cartoon' as const,
      id: item.id,
      status: item.status,
      statusChangedAt: statusDates.cartoons[item.id],
      addedAt: item.added,
      path: `content/cartoons/${item.id}.json`,
    })),
    ...productions.flatMap(({ episode, file, production }) =>
      production.scenes.map((item) => ({
        kind: 'timeline-scene' as const,
        id: `${episode}/${item.id}`,
        status: item.status,
        statusChangedAt: statusDates.timelineScenes[`${episode}/${item.id}`],
        addedAt: item.addedAt,
        path: file,
        recordRef: recordRef('episode', episode),
      })),
    ),
  ];
}

function advancedStatus(status: string): boolean {
  return ['generated', 'in-edit', 'approved', 'final'].includes(status);
}

export function songAudioGap(
  song: ReturnType<typeof loadSongs>[number],
  audioAvailable: boolean,
): CatalogHealthFinding | undefined {
  if (song.audioFile && audioAvailable) return undefined;
  const expectedAudio = song.audioFile ? `songs/${song.audioFile}` : undefined;
  return finding({
    id: `gap:song-audio:${song.id}`,
    category: 'gap',
    severity: song.status === 'final' ? 'warning' : 'info',
    title: 'Song has no available audio',
    message: expectedAudio
      ? 'Song frontmatter names an audio file that is missing from this checkout.'
      : 'Song frontmatter does not name an audioFile.',
    evidence: [
      `Status: ${song.status}`,
      ...(expectedAudio
        ? [`Expected file: ${expectedAudio}`]
        : [`Source: songs/${song.sourceFile}`]),
    ],
    uncertainty: 'An external or unregistered audio asset is not visible to this check.',
    path: `songs/${song.sourceFile}`,
    record: recordRef('song', song.id),
  });
}

export function songEpisodeGap(
  song: ReturnType<typeof loadSongs>[number],
  episodeIds: ReadonlySet<string>,
): CatalogHealthFinding | undefined {
  if ((song.episodeId && episodeIds.has(song.episodeId)) || episodeIds.has(song.episode)) {
    return undefined;
  }
  return finding({
    id: `gap:song-episode:${song.id}`,
    category: 'gap',
    severity: 'info',
    title: 'Song has no Episode Bible assignment',
    message: 'Neither episodeId nor episode matches an Episode Bible id.',
    evidence: [
      ...(song.episodeId ? [`episodeId: ${song.episodeId}`] : []),
      `episode: ${song.episode}`,
      `Known Episode Bible ids: ${[...episodeIds].sort().join(', ') || 'none'}`,
    ],
    uncertainty:
      'The song may intentionally belong to a non-episode bucket such as cutaway or eyewash.',
    path: `songs/${song.sourceFile}`,
    record: recordRef('song', song.id),
  });
}

export function cutawayStillGaps(
  cutaway: ReturnType<typeof loadCutaways>[number],
  hasStill: (path: string) => boolean,
): CatalogHealthFinding[] {
  const segments = cutaway.segments ?? [];
  const advanced = advancedStatus(cutaway.status);
  const segmentHasStill = (segment: (typeof segments)[number]) =>
    Boolean((segment.stillImagePath && hasStill(segment.stillImagePath)) || segment.stillUrl);
  const segmentHasMedia = (segment: (typeof segments)[number]) =>
    Boolean(segmentHasStill(segment) || segment.previewUrl);
  const hasAnyStill = segments.some(segmentHasStill);
  const findings: CatalogHealthFinding[] = [];
  if (advanced && (segments.length === 0 || !hasAnyStill)) {
    findings.push(
      finding({
        id: `gap:cutaway-no-stills:${cutaway.id}`,
        category: 'gap',
        severity: 'warning',
        title:
          segments.length === 0
            ? 'Advanced cutaway has no segments'
            : 'Advanced cutaway has no stills',
        message:
          segments.length === 0
            ? 'The cutaway has advanced beyond ready-to-generate but contains no segments.'
            : 'No segment in this advanced cutaway has an available still.',
        evidence: [`Cutaway status: ${cutaway.status}`, `Segment count: ${segments.length}`],
        uncertainty: 'Externally hosted or unregistered media may exist outside the catalog.',
        path: `content/cutaways/${cutaway.id}.json`,
        record: recordRef('cutaway', cutaway.id),
      }),
    );
  }
  for (const segment of segments) {
    if (segmentHasMedia(segment) || (advanced && !hasAnyStill)) continue;
    findings.push(
      finding({
        id: `gap:cutaway-still:${cutaway.id}:${segment.id}`,
        category: 'gap',
        severity: advanced ? 'warning' : 'info',
        title: 'Cutaway segment has no available still or preview',
        message: segment.stillImagePath
          ? `The still path for segment ${segment.id} is missing from this checkout.`
          : `Segment ${segment.id} has no stillImagePath, stillUrl, or previewUrl.`,
        evidence: [
          `Cutaway status: ${cutaway.status}`,
          ...(segment.stillImagePath ? [`Expected file: ${segment.stillImagePath}`] : []),
        ],
        uncertainty: 'Externally hosted or unregistered media may exist outside the catalog.',
        path: `content/cutaways/${cutaway.id}.json`,
        record: recordRef('cutaway', cutaway.id),
      }),
    );
  }
  return findings;
}

export function sceneBoardFrameGap(
  scene: ReturnType<typeof loadSceneBoards>[number],
): CatalogHealthFinding | undefined {
  if (scene.frames.length > 0) return undefined;
  return finding({
    id: `gap:scene-board-no-frames:${scene.id}`,
    category: 'gap',
    severity: advancedStatus(scene.status) ? 'warning' : 'info',
    title: 'Scene board has no frames',
    message: 'This scene board has an empty keyframe list.',
    evidence: [`Scene status: ${scene.status}`],
    path: `content/scenes/${scene.id}.json`,
    record: recordRef('scene', scene.id),
  });
}

export function cutawayHasScheduledMedia(
  cutaway: ReturnType<typeof loadCutaways>[number],
  hasStill: (path: string) => boolean,
): boolean {
  return (cutaway.segments ?? []).some((segment) => {
    const localStillExists = segment.stillImagePath && hasStill(segment.stillImagePath);
    return Boolean(localStillExists || segment.stillUrl || segment.previewUrl);
  });
}

function promptFindings(
  root: string,
  metadata: ReturnType<typeof loadCatalogHealthMetadata>,
): CatalogHealthFinding[] {
  const findings: CatalogHealthFinding[] = [];
  for (const cutaway of loadCutaways(root)) {
    const segments = cutaway.segments ?? [];
    const ids = new Set(segments.map((segment) => segment.id));
    const baselines = metadata.promptBaselines[cutaway.id] ?? {};
    for (const segment of segments) {
      const current = digestSegmentPrompt(segment);
      const approved = baselines[segment.id];
      if (!approved) {
        findings.push(
          finding({
            id: `prompt-drift:unverifiable:${cutaway.id}:${segment.id}`,
            category: 'prompt-drift',
            severity: 'info',
            title: 'Segment prompt baseline is missing',
            message: `No approved prompt hash is recorded for segment ${segment.id}.`,
            evidence: [
              `Current parsed-prompt SHA-256: ${current}`,
              ...(cutaway.segmentsSource ? [`segmentsSource: ${cutaway.segmentsSource}`] : []),
            ],
            uncertainty:
              'Current prompt text is not assumed to be approved; review the prompt and segment linkage before recording a baseline.',
            path: `content/cutaways/${cutaway.id}.json`,
            record: recordRef('cutaway', cutaway.id),
          }),
        );
      } else if (approved !== current) {
        findings.push(
          finding({
            id: `prompt-drift:changed:${cutaway.id}:${segment.id}`,
            category: 'prompt-drift',
            severity: 'warning',
            title: 'Segment prompt differs from approved baseline',
            message: `Parsed prompt fields for segment ${segment.id} differ from their approved hash.`,
            evidence: [
              `Current parsed-prompt SHA-256: ${current}`,
              `Approved SHA-256: ${approved}`,
            ],
            uncertainty:
              'The digest covers segment id, Grok/Gemini prompt text, and prompt variations; it does not determine whether a change is intentional.',
            path: `content/cutaways/${cutaway.id}.json`,
            record: recordRef('cutaway', cutaway.id),
          }),
        );
      }
    }
    for (const segmentId of Object.keys(baselines).filter((id) => !ids.has(id))) {
      findings.push(
        finding({
          id: `prompt-drift:unlinked:${cutaway.id}:${segmentId}`,
          category: 'prompt-drift',
          severity: 'warning',
          title: 'Prompt baseline has no matching segment',
          message: `The approved baseline for ${segmentId} does not match any current parsed segment id.`,
          evidence: [`Cutaway: ${cutaway.id}`],
          uncertainty:
            'A segment may have been intentionally removed or renamed; verify the linkage before removing the baseline.',
          path: `content/cutaways/${cutaway.id}.json`,
          record: recordRef('cutaway', cutaway.id),
        }),
      );
    }
  }
  return findings;
}

function missingMediaFindings(
  root: string,
  productions: LoadedProduction[],
): CatalogHealthFinding[] {
  const findings: CatalogHealthFinding[] = [];
  const episodeIds = new Set(loadEpisodes(root).map((episode) => episode.id));
  for (const song of loadSongs(root)) {
    const episodeGap = songEpisodeGap(song, episodeIds);
    if (episodeGap) findings.push(episodeGap);
    const audioPath = song.audioFile ? join(root, 'songs', song.audioFile) : '';
    const gap = songAudioGap(song, audioPath !== '' && existsSync(audioPath));
    if (gap) findings.push(gap);
  }

  for (const cutaway of loadCutaways(root)) {
    findings.push(...cutawayStillGaps(cutaway, (path) => existsSync(join(root, path))));
  }

  for (const scene of loadSceneBoards(root)) {
    const gap = sceneBoardFrameGap(scene);
    if (gap) findings.push(gap);
  }

  for (const { episode, file, production } of productions) {
    for (const scene of production.scenes) {
      if (scene.mediaUrl) continue;
      findings.push(
        finding({
          id: `gap:episode-still:${episode}:${scene.id}`,
          category: 'gap',
          severity: advancedStatus(scene.status) ? 'warning' : 'info',
          title: 'Episode scene has no media still or clip',
          message: `Timeline scene ${scene.id} in episode ${episode} has no mediaUrl.`,
          evidence: [`Scene status: ${scene.status}`, `Episode source: ${file}`],
          uncertainty:
            'A media file not registered in the committed Timeline scenes.json is not visible to this check.',
          path: file,
          record: recordRef('episode', episode),
        }),
      );
    }
  }
  return findings;
}

function scheduledMediaFindings(root: string): CatalogHealthFinding[] {
  const cutaways = loadCutaways(root);
  const byId = new Map(cutaways.map((cutaway) => [cutaway.id, cutaway]));
  const findings: CatalogHealthFinding[] = [];
  for (const block of loadSchedule(root).blocks) {
    for (const slot of block.slots) {
      const cutaway = byId.get(slot.cutawayId);
      if (!cutaway) continue;
      if (cutawayHasScheduledMedia(cutaway, (path) => existsSync(join(root, path)))) continue;
      findings.push(
        finding({
          id: `gap:scheduled-no-media:${block.id}:${slot.at}:${slot.cutawayId}`,
          category: 'gap',
          severity: ['generated', 'in-edit', 'approved', 'final'].includes(cutaway.status)
            ? 'warning'
            : 'info',
          title: 'Scheduled slot has no available cutaway media',
          message: `Schedule block ${block.title} includes ${cutaway.id}, but it has no catalog-listed still or preview.`,
          evidence: [`Time: ${slot.at}`, `Cutaway status: ${cutaway.status}`],
          uncertainty:
            'Externally hosted or unregistered media may be available outside the catalog.',
          path: `content/cutaways/${cutaway.id}.json`,
          record: recordRef('cutaway', cutaway.id),
        }),
      );
    }
  }
  return findings;
}

function orphanIncomingFindings(root: string): CatalogHealthFinding[] {
  const songs = loadSongs(root);
  const cutaways = loadCutaways(root);
  const gallery = loadGallery(root);
  const characters = loadCharacters(root);
  const sceneBoards = loadSceneBoards(root);
  const cartoons = loadCartoons(root);
  const sequences = loadSequences(root);
  const productions = loadProductions(root);
  const episodes = getEpisodeNodes(root);
  const graph = buildCatalogGraph({
    songs,
    cutaways,
    gallery,
    sceneBoards,
    characters,
    cartoons,
    sequences,
    productions,
    episodes,
  });
  const promotedFrom = cutaways.flatMap((cutaway) =>
    cutaway.promotedFromCartoonId ? [cutaway.promotedFromCartoonId] : [],
  );
  return catalogNodesWithoutIncoming(graph, promotedFrom).map((node) => {
    const ref = recordRef(node.type === 'still' ? 'gallery' : node.type, node.id);
    return finding({
      id: `orphan:no-incoming:${node.key}`,
      category: 'orphan',
      severity: 'info',
      title: 'Catalog record has no incoming graph link',
      message: `${node.type} ${node.id} has no incoming relationship in the catalog graph.`,
      evidence: ['Incoming links include catalog relationships and committed Timeline references.'],
      uncertainty:
        'Standalone records can be intentional roots; this indicates only that no other record points to it.',
      path: `catalog graph node ${node.key}`,
      record: ref,
    });
  });
}

export function catalogNodesWithoutIncoming(
  graph: ReturnType<typeof buildCatalogGraph>,
  promotedFromCartoonIds: readonly string[] = [],
) {
  const hasIncoming = new Set(graph.edges.map((edge) => edge.to));
  // The graph edge for a promotion points cartoon → cutaway. The reciprocal authored field
  // promotedFromCartoonId is an incoming reference to the cartoon and must prevent false orphans.
  for (const id of promotedFromCartoonIds) hasIncoming.add(`cartoon:${id}`);
  const possibleOrphanTypes = new Set(['character', 'cartoon', 'sequence']);
  return graph.nodes.filter(
    (node) => possibleOrphanTypes.has(node.type) && !hasIncoming.has(node.key),
  );
}

function getEpisodeNodes(root: string) {
  return loadEpisodes(root).map(({ id, title }) => ({ id, title }));
}

function buildReport(root: string, now: Date, days: number): CatalogHealthReport {
  const asOfDate = now.toISOString().slice(0, 10);
  const metadata = loadCatalogHealthMetadata(root);
  const productions = loadProductions(root);
  const findings = [
    ...statusFindings(statusRecords(root, metadata, productions), asOfDate, days),
    ...missingMediaFindings(root, productions),
    ...scheduledMediaFindings(root),
    ...orphanIncomingFindings(root),
    ...promptFindings(root, metadata),
  ].sort(
    (a, b) =>
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
      SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity) ||
      a.id.localeCompare(b.id),
  );
  return {
    schemaVersion: 1,
    generatedAt: now.toISOString(),
    asOfDate,
    summary: summarizeFindings(findings),
    methodology: [
      `Work-status findings use author-maintained statusChangedAt dates and the configured ${days}-day review interval.`,
      'Without statusChangedAt, age since added may flag a possible stale candidate but never asserts unchanged status; lastEditedAt, filesystem timestamps, and git history are not used.',
      'Prompt drift compares per-segment hashes of segment id, Grok/Gemini prompts, and prompt variations against explicitly approved baselines.',
      'Gap checks cover song audio and Episode Bible assignments, cutaway segment stills/previews, empty scene boards, episode Timeline scene media, and scheduled cutaways.',
      'Orphans are graph nodes with no incoming edge; promotion back-links and Timeline scene references are accounted for. Standalone roots can be intentional.',
      'This report is local output only and does not check generated catalog freshness, unclaimed prompt files, or unreferenced media beyond song audio presence.',
    ],
    findings,
  };
}

export function createCatalogHealthReport(
  root: string = repoRoot,
  now: Date = new Date(),
  days: number = DEFAULT_REVIEW_DAYS,
): CatalogHealthReport {
  if (!Number.isInteger(days) || days < 1)
    throw new Error('--days must be a positive whole number');
  return buildReport(root, now, days);
}

function ensureLocalOutputDir(outputDir: string): string {
  const resolvedDir = resolve(outputDir);
  const cacheRelativePath = relative(resolve(repoRoot, '.cache'), resolvedDir);
  if (cacheRelativePath.startsWith('..') || isAbsolute(cacheRelativePath)) {
    throw new Error('Report output must stay inside the ignored .cache directory');
  }
  return resolvedDir;
}

export function promptBaselineCandidates(
  root: string = repoRoot,
): Record<string, Record<string, string>> {
  const candidates: Record<string, Record<string, string>> = {};
  for (const cutaway of loadCutaways(root)) {
    const baselines: Record<string, string> = {};
    for (const segment of cutaway.segments ?? []) {
      baselines[segment.id] = digestSegmentPrompt(segment);
    }
    if (Object.keys(baselines).length > 0) candidates[cutaway.id] = baselines;
  }
  return candidates;
}

export function writeCatalogHealthReport(
  report: CatalogHealthReport,
  outputDir: string = defaultOutputDir,
): { jsonPath: string; markdownPath: string } {
  const localOutputDir = ensureLocalOutputDir(outputDir);
  mkdirSync(localOutputDir, { recursive: true });
  const jsonPath = join(localOutputDir, 'report.json');
  const markdownPath = join(localOutputDir, 'report.md');
  writeFileSync(jsonPath, `${JSON.stringify(report, null, 2)}\n`);
  writeFileSync(markdownPath, renderCatalogHealthMarkdown(report));
  return { jsonPath, markdownPath };
}

export function parseHealthArgs(args: string[]): {
  days: number;
  outputDir: string;
  showHashes: boolean;
} {
  let days = DEFAULT_REVIEW_DAYS;
  let outputDir = defaultOutputDir;
  let showHashes = false;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === '--days') {
      const value = Number(args[index + 1]);
      if (!Number.isInteger(value) || value < 1)
        throw new Error('--days requires a positive whole number');
      days = value;
      index += 1;
    } else if (arg === '--out-dir') {
      const value = args[index + 1];
      if (!value || value.startsWith('--')) throw new Error('--out-dir requires a directory path');
      outputDir = ensureLocalOutputDir(resolve(process.cwd(), value));
      index += 1;
    } else if (arg === '--print-prompt-baselines') {
      showHashes = true;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return { days, outputDir, showHashes };
}

function main(): void {
  const options = parseHealthArgs(process.argv.slice(2));
  const report = createCatalogHealthReport(repoRoot, new Date(), options.days);
  const paths = writeCatalogHealthReport(report, options.outputDir);
  console.log(
    `Wrote ${relative(process.cwd(), paths.jsonPath)} and ${relative(process.cwd(), paths.markdownPath)} (${report.summary.total} findings).`,
  );
  if (options.showHashes) console.log(JSON.stringify(promptBaselineCandidates(), null, 2));
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
