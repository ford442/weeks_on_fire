import { describe, expect, it } from 'vitest';

import {
  catalogNodesWithoutIncoming,
  cutawayHasScheduledMedia,
  cutawayStillGaps,
  digestSegmentPrompt,
  parseHealthArgs,
  sceneBoardFrameGap,
  songAudioGap,
  songEpisodeGap,
  statusAgeDays,
  statusFindings,
} from './health';
import { CatalogHealthMetadataSchema } from './health-metadata';
import { CutawaySchema, SceneBoardSchema } from './schemas';

import type { CatalogGraph } from './catalog-graph';

const prompt = {
  id: 'shot-a',
  grokImaginePrompt: '  A brass key on a desk.  ',
  geminiOmniPrompt: ' Slow push toward the key. ',
  promptVariations: ['  Blue light. ', 'No people.'],
};

describe('catalog health metadata', () => {
  it('accepts author-maintained status dates and per-segment SHA-256 baselines', () => {
    const parsed = CatalogHealthMetadataSchema.parse({
      statusChangedAt: {
        songs: { 'song-a': '2026-10-01' },
        timelineScenes: { '04/scene-a': '2026-10-03' },
      },
      promptBaselines: { 'cutaway-a': { 'shot-a': 'a'.repeat(64) } },
    });
    expect(parsed.promptBaselines['cutaway-a']?.['shot-a']).toBe('a'.repeat(64));
    expect(parsed.statusChangedAt.timelineScenes['04/scene-a']).toBe('2026-10-03');
  });

  it('rejects invalid dates and non-SHA-256 prompt baselines', () => {
    expect(() =>
      CatalogHealthMetadataSchema.parse({
        statusChangedAt: { songs: { 'song-a': '2026-02-31' } },
      }),
    ).toThrow();
    expect(() =>
      CatalogHealthMetadataSchema.parse({
        promptBaselines: { 'cutaway-a': { 'shot-a': 'not-a-hash' } },
      }),
    ).toThrow();
  });
});

describe('prompt baseline hashes', () => {
  it('hashes parsed prompt fields and segment identity, not outer whitespace', () => {
    const digest = digestSegmentPrompt(prompt);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    expect(
      digestSegmentPrompt({
        ...prompt,
        grokImaginePrompt: 'A brass key on a desk.',
        geminiOmniPrompt: 'Slow push toward the key.',
        promptVariations: ['Blue light.', 'No people.'],
      }),
    ).toBe(digest);
    expect(digestSegmentPrompt({ ...prompt, grokImaginePrompt: 'A silver key.' })).not.toBe(digest);
    expect(digestSegmentPrompt({ ...prompt, id: 'shot-b' })).not.toBe(digest);
  });
});

describe('status age findings', () => {
  it('calculates calendar-day age and rejects invalid or impossible dates', () => {
    expect(statusAgeDays('2026-01-01', '2026-04-01')).toBe(90);
    expect(statusAgeDays('2026-04-02', '2026-04-01')).toBe(-1);
    expect(statusAgeDays('2026-02-31', '2026-04-01')).toBeNull();
  });

  it('reports absent status dates as unverifiable and keeps Timeline scene ids distinct', () => {
    const findings = statusFindings(
      ['a', 'b'].map((sceneId) => ({
        kind: 'timeline-scene' as const,
        id: `04/${sceneId}`,
        status: 'generated',
        path: 'episodes/episode-04/scenes.json',
        recordRef: { kind: 'episode' as const, id: '04', href: '/show/episodes/04' },
      })),
      '2026-12-15',
      180,
    );
    expect(findings).toHaveLength(2);
    expect(new Set(findings.map(({ id }) => id)).size).toBe(2);
    expect(
      findings.every(
        ({ severity, title }) => severity === 'info' && title === 'Status age is unverifiable',
      ),
    ).toBe(true);
    expect(findings[0]?.record?.href).toBe('/show/episodes/04');
  });

  it('labels old added dates as possible candidates, never as unchanged-status claims', () => {
    const [candidate] = statusFindings(
      [
        {
          kind: 'song',
          id: 'old-added',
          status: 'generated',
          addedAt: '2025-01-01',
          path: 'songs/old-added.md',
        },
      ],
      '2026-01-01',
      180,
    );
    expect(candidate?.category).toBe('staleness');
    expect(candidate?.severity).toBe('info');
    expect(candidate?.title).toBe('Possible stale candidate based on added date');
    expect(candidate?.message).toContain('status age is still unverified');
    expect(candidate?.evidence).toContain('added: 2025-01-01');
    expect(candidate?.uncertainty).toContain(
      'does not establish that the current status is unchanged',
    );
  });

  it('uses statusChangedAt as authoritative when present, regardless of a newer added date', () => {
    const [finding] = statusFindings(
      [
        {
          kind: 'song',
          id: 'dated-status',
          status: 'generated',
          addedAt: '2025-12-01',
          statusChangedAt: '2025-01-01',
          path: 'songs/dated-status.md',
        },
      ],
      '2026-01-01',
      180,
    );
    expect(finding?.id).toBe('staleness:aged:song:dated-status');
    expect(finding?.severity).toBe('warning');
    expect(finding?.title).toBe('Work status is past its review interval');
    expect(finding?.evidence).toContain('statusChangedAt: 2025-01-01');
  });

  it('reports aged work and ignores completed statuses', () => {
    const findings = statusFindings(
      [
        {
          kind: 'song',
          id: 'old-song',
          status: 'generated',
          statusChangedAt: '2025-01-01',
          path: 'songs/old-song.md',
        },
        {
          kind: 'song',
          id: 'finished-song',
          status: 'final',
          statusChangedAt: '2025-01-01',
          path: 'songs/finished-song.md',
        },
      ],
      '2026-01-01',
      180,
    );
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({
      id: 'staleness:aged:song:old-song',
      category: 'staleness',
      severity: 'warning',
    });
  });
});

describe('media gaps', () => {
  const parsedSong = {
    id: 'song-a',
    title: 'Song A',
    added: '2026-01-01',
    genre: 'Pop',
    description: 'A song.',
    episode: 'cutaway',
    tags: [],
    instrumental: true,
    audioFile: null,
    status: 'generated' as const,
    sourceFile: 'Song_A.md',
    stylePrompt: '',
    lyrics: null,
    notes: null,
  };

  const cutaway = CutawaySchema.parse({
    id: 'cutaway-a',
    kind: 'scene',
    title: 'Cutaway A',
    status: 'generated',
    runtime: '~10s',
    episode: 'Cutaway',
    songId: 'song-a',
    songTitle: 'Song A',
    summary: 'A summary.',
    visualArc: 'A visual arc.',
    tags: [],
    segments: [],
  });

  it('reports songs without audio regardless of production status', () => {
    const gap = songAudioGap(parsedSong, false);
    expect(gap).toMatchObject({
      category: 'gap',
      severity: 'info',
      title: 'Song has no available audio',
      record: { kind: 'song', id: 'song-a', href: '/show/songs/song-a' },
    });
    expect(songAudioGap({ ...parsedSong, audioFile: 'Song_A.mp3' }, true)).toBeUndefined();
  });

  it('accepts a Bible episode id from episodeId or a valid episode field', () => {
    const episodes = new Set(['03']);
    expect(songEpisodeGap({ ...parsedSong, episode: '03' }, episodes)).toBeUndefined();
    expect(
      songEpisodeGap({ ...parsedSong, episode: 'cutaway', episodeId: '03' }, episodes),
    ).toBeUndefined();
    expect(songEpisodeGap(parsedSong, episodes)).toMatchObject({
      category: 'gap',
      title: 'Song has no Episode Bible assignment',
    });
  });

  it('catches advanced cutaways with zero segments or zero available stills', () => {
    expect(cutawayStillGaps(cutaway, () => false)).toMatchObject([
      { id: 'gap:cutaway-no-stills:cutaway-a', severity: 'warning' },
    ]);

    const oneEmptySegment = CutawaySchema.parse({
      ...cutaway,
      segments: [
        {
          id: 'shot-a',
          label: 'Shot A',
          start: '0:00',
          end: '0:05',
          durationSec: 5,
          onScreen: 'A porch.',
          lyrics: '',
          musicCue: '',
          grokImaginePrompt: 'A porch.',
          geminiOmniPrompt: '',
          promptVariations: [],
        },
      ],
    });
    expect(cutawayStillGaps(oneEmptySegment, () => false)).toMatchObject([
      { id: 'gap:cutaway-no-stills:cutaway-a', severity: 'warning' },
    ]);

    const previewOnly = CutawaySchema.parse({
      ...oneEmptySegment,
      segments: [{ ...oneEmptySegment.segments?.[0], previewUrl: 'videos/preview.mp4' }],
    });
    expect(cutawayStillGaps(previewOnly, () => false)).toMatchObject([
      {
        id: 'gap:cutaway-no-stills:cutaway-a',
        severity: 'warning',
        message: 'No segment in this advanced cutaway has an available still.',
      },
    ]);
    expect(cutawayHasScheduledMedia(previewOnly, () => false)).toBe(true);
  });

  it('reports an empty scene board frame list and ignores boards with frames', () => {
    const board = SceneBoardSchema.parse({
      id: 'board-a',
      title: 'Board A',
      status: 'generated',
      pitch: 'A pitch.',
      locks: [],
      treatments: [],
      beats: [],
      frames: [],
      videos: [],
    });
    expect(sceneBoardFrameGap(board)).toMatchObject({
      id: 'gap:scene-board-no-frames:board-a',
      severity: 'warning',
    });
    const boardWithFrame = SceneBoardSchema.parse({
      ...board,
      frames: [
        {
          id: 'frame-a',
          order: 0,
          title: 'Frame A',
          beat: '',
          description: '',
          prompt: '',
          tags: [],
        },
      ],
    });
    expect(sceneBoardFrameGap(boardWithFrame)).toBeUndefined();
  });
});

describe('orphan candidates from the catalog graph', () => {
  it('limits candidates to characters, cartoons and sequences and counts authored promotion/Timeline links', () => {
    const graph: CatalogGraph = {
      nodes: [
        {
          key: 'song:root',
          type: 'song',
          id: 'root',
          title: 'Root song',
          path: '/show/songs/root',
        },
        {
          key: 'cutaway:root',
          type: 'cutaway',
          id: 'root',
          title: 'Root cutaway',
          path: '/show/suggestions/root',
        },
        {
          key: 'episode:04',
          type: 'episode',
          id: '04',
          title: 'Episode 04',
          path: '/show/episodes/04',
        },
        {
          key: 'scene:daisy',
          type: 'scene',
          id: 'daisy',
          title: 'Daisy',
          path: '/show/scenes/daisy',
        },
        {
          key: 'character:unused',
          type: 'character',
          id: 'unused',
          title: 'Unused',
          path: '/show/characters/unused',
        },
        {
          key: 'character:timeline',
          type: 'character',
          id: 'timeline',
          title: 'Timeline character',
          path: '/show/characters/timeline',
        },
        {
          key: 'cartoon:promoted',
          type: 'cartoon',
          id: 'promoted',
          title: 'Promoted',
          path: '/show/cartoons/promoted',
        },
        {
          key: 'cartoon:unused',
          type: 'cartoon',
          id: 'unused',
          title: 'Unused cartoon',
          path: '/show/cartoons/unused',
        },
        {
          key: 'sequence:timeline',
          type: 'sequence',
          id: 'timeline',
          title: 'Timeline sequence',
          path: '/show/sequences/timeline',
        },
      ],
      edges: [
        { from: 'cartoon:promoted', to: 'cutaway:root', rel: 'promotion' },
        { from: 'episode:04', to: 'character:timeline', rel: 'character' },
        { from: 'episode:04', to: 'sequence:timeline', rel: 'insert' },
      ],
    };
    expect(catalogNodesWithoutIncoming(graph, ['promoted']).map(({ key }) => key)).toEqual([
      'character:unused',
      'cartoon:unused',
    ]);
  });
});

describe('CLI arguments', () => {
  it('supports a configurable review interval and output directory', () => {
    const options = parseHealthArgs(['--days', '45', '--out-dir', '.cache/custom']);
    expect(options.days).toBe(45);
    expect(options.outputDir.endsWith('.cache/custom')).toBe(true);
    expect(options.showHashes).toBe(false);
    expect(() => parseHealthArgs(['--days', '0'])).toThrow(
      '--days requires a positive whole number',
    );
    expect(() => parseHealthArgs(['--out-dir', 'public/catalog'])).toThrow(
      'Report output must stay inside the ignored .cache directory',
    );
  });
});
