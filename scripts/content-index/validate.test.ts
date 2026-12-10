import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  loadCartoons,
  loadCutaways,
  loadProductions,
  loadSceneBoards,
  loadSchedule,
  loadSequences,
} from './load';
import { SequenceGraphSchema } from './graph-schema';
import {
  CartoonSchema,
  CutawaySchema,
  FilmSceneSchema,
  SceneBoardSchema,
  ScheduleSchema,
  SequenceSchema,
} from './schemas';
import {
  validateCatalogLinks,
  validateContent,
  validateCartoons,
  characterBibleWarnings,
  validateCharacters,
  validateSceneBoards,
  validateScenes,
  validateSchedule,
  validateSequences,
  validateTaxonomy,
} from './validate';

import type {
  CartoonRecord,
  CutawayRecord,
  EpisodeRecord,
  TaxonomyRecord,
  SceneBoardRecord,
  ScheduleRecord,
  SequenceRecord,
  SeriesCharacterRecord,
} from './schemas';
import type { LoadedProduction, ParsedSong } from './load';
import type { CatalogIds, CatalogLinkSources } from './validate';

function makeSong(overrides: Partial<ParsedSong> = {}): ParsedSong {
  return {
    id: 'song-1',
    title: 'Song One',
    added: '2026-01-01',
    genre: 'Pop',
    description: 'A song.',
    episode: '01',
    tags: [],
    instrumental: false,
    audioFile: null,
    status: 'generated',
    sourceFile: 'songs/song-1.md',
    stylePrompt: '',
    lyrics: null,
    notes: null,
    ...overrides,
  };
}

function makeCutaway(overrides: Partial<CutawayRecord> = {}): CutawayRecord {
  return {
    id: 'cutaway-1',
    kind: 'musical',
    title: 'Cutaway One',
    status: 'suggested',
    runtime: '1m',
    episode: '01',
    songId: 'song-1',
    songTitle: 'Song One',
    summary: 'Summary.',
    visualArc: 'Arc.',
    tags: [],
    ...overrides,
  };
}

describe('validateContent', () => {
  let repoRoot: string;

  beforeEach(() => {
    repoRoot = mkdtempSync(join(tmpdir(), 'wof-validate-'));
    mkdirSync(join(repoRoot, 'content'), { recursive: true });
    writeFileSync(join(repoRoot, 'content/gallery.json'), '[]');
  });

  afterEach(() => {
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('passes for consistent songs and cutaways', () => {
    expect(() => validateContent(repoRoot, [makeSong()], [makeCutaway()], false)).not.toThrow();
  });

  it('flags a cutaway that references an unknown songId', () => {
    const cutaway = makeCutaway({ songId: 'missing-song' });
    expect(() => validateContent(repoRoot, [makeSong()], [cutaway], false)).toThrow(
      /unknown songId: missing-song/,
    );
  });

  it('flags duplicate song ids', () => {
    const songs = [makeSong(), makeSong()];
    expect(() => validateContent(repoRoot, songs, [makeCutaway()], false)).toThrow(
      /Duplicate song id: song-1/,
    );
  });

  it('flags duplicate cutaway ids', () => {
    const cutaways = [makeCutaway(), makeCutaway()];
    expect(() => validateContent(repoRoot, [makeSong()], cutaways, false)).toThrow(
      /Duplicate cutaway id: cutaway-1/,
    );
  });

  it('flags a segment count that disagrees with the segmentsSource edit timeline', () => {
    mkdirSync(join(repoRoot, 'prompts'), { recursive: true });
    writeFileSync(
      join(repoRoot, 'prompts/cutaway-1-segments.md'),
      ['## Edit timeline', '```', '| 0:00-0:05 | A |', '| 0:05-0:10 | B |', '```', ''].join('\n'),
    );

    const cutaway = makeCutaway({
      segmentsSource: 'prompts/cutaway-1-segments.md',
      segments: [
        {
          id: 'seg-a',
          label: 'A',
          start: '0:00',
          end: '0:05',
          durationSec: 5,
          onScreen: 'A',
          lyrics: '',
          musicCue: '',
          grokImaginePrompt: '',
          geminiOmniPrompt: '',
          promptVariations: [],
        },
      ],
    });

    expect(() => validateContent(repoRoot, [makeSong()], [cutaway], false)).toThrow(
      /segment count 1 != edit timeline rows 2/,
    );
  });

  it('flags segmentStills keys that name no segment', () => {
    const segment = {
      id: 'gyre-a',
      label: 'A',
      start: '0:00',
      end: '0:06',
      durationSec: 6,
      onScreen: 'A',
      lyrics: '',
      musicCue: '',
      grokImaginePrompt: '',
      geminiOmniPrompt: '',
      promptVariations: [],
    };
    const cutaway = makeCutaway({
      segments: [segment],
      segmentStills: { 'gyre-a-hover': 'ideas/a.jpg' },
    });
    expect(() => validateContent(repoRoot, [makeSong()], [cutaway], false)).toThrow(
      /segmentStills names unknown segment id\(s\): gyre-a-hover \(segments: gyre-a\)/,
    );
  });
});

function makeCartoon(overrides: Partial<CartoonRecord> = {}): CartoonRecord {
  return {
    id: 'cartoon-1',
    title: 'Cartoon One',
    premise: 'A gag.',
    visual: 'A still.',
    status: 'seed',
    tags: [],
    ...overrides,
  };
}

describe('validateCartoons', () => {
  it('passes for unique cartoon ids', () => {
    expect(() =>
      validateCartoons('/tmp', [makeCartoon(), makeCartoon({ id: 'cartoon-2' })]),
    ).not.toThrow();
  });

  it('flags duplicate cartoon ids', () => {
    expect(() => validateCartoons('/tmp', [makeCartoon(), makeCartoon()])).toThrow(
      /Duplicate cartoon id: cartoon-1/,
    );
  });
});

function makeCharacter(overrides: Partial<SeriesCharacterRecord> = {}): SeriesCharacterRecord {
  return {
    id: 'character-1',
    name: 'Character One',
    role: 'A role',
    episodes: [],
    traits: [],
    bio: 'A bio.',
    props: [],
    tags: [],
    ...overrides,
  };
}

describe('validateCharacters', () => {
  it('passes for unique character ids with no imagePath or bibleSheet', () => {
    expect(() =>
      validateCharacters('/tmp', [makeCharacter(), makeCharacter({ id: 'character-2' })]),
    ).not.toThrow();
  });

  it('flags duplicate character ids', () => {
    expect(() => validateCharacters('/tmp', [makeCharacter(), makeCharacter()])).toThrow(
      /Duplicate character id: character-1/,
    );
  });

  it('flags a missing bibleSheet', () => {
    expect(() =>
      validateCharacters('/tmp', [makeCharacter({ bibleSheet: 'characters/bible/nope.md' })]),
    ).toThrow(/bibleSheet not found: characters\/bible\/nope\.md/);
  });

  it('flags a missing imagePath', () => {
    expect(() =>
      validateCharacters('/tmp', [makeCharacter({ imagePath: 'characters/nope.webp' })]),
    ).toThrow(/imagePath not found: characters\/nope\.webp/);
  });
});

describe('characterBibleWarnings', () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'bible-'));
    mkdirSync(join(root, 'characters/bible'), { recursive: true });
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it('lists cards without a sheet and sheets without a card, never throwing', () => {
    for (const f of ['README.md', 'relationship-map.md', 'linked.md', 'orphan.md']) {
      writeFileSync(join(root, 'characters/bible', f), '# x');
    }
    const warnings = characterBibleWarnings(root, [
      makeCharacter({ id: 'a', bibleSheet: 'characters/bible/linked.md' }),
      makeCharacter({ id: 'scarlet' }),
    ]);
    expect(warnings).toEqual([
      'Character card "scarlet" has no bible sheet (bibleSheet unset)',
      'Bible sheet characters/bible/orphan.md has no character card pointing at it',
    ]);
  });

  it('allows only the seven intentionally unlinked sheets, not similarly named files', () => {
    for (const file of [
      'animals-and-bots.md',
      'christina.md',
      'eyewash-staff.md',
      'hoa-cast.md',
      'jackalyn.md',
      'liminal-cutaways.md',
      'strand.md',
      'hoa-cast-extra.md',
    ]) {
      writeFileSync(join(root, 'characters/bible', file), '# x');
    }

    expect(characterBibleWarnings(root, [makeCharacter({ id: 'scarlet' })])).toEqual([
      'Character card "scarlet" has no bible sheet (bibleSheet unset)',
      'Bible sheet characters/bible/hoa-cast-extra.md has no character card pointing at it',
    ]);
  });
});

describe('loadCartoons', () => {
  let repoRoot: string;

  beforeEach(() => {
    repoRoot = mkdtempSync(join(tmpdir(), 'wof-cartoons-'));
  });

  afterEach(() => {
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('rejects a filename that does not match id', () => {
    mkdirSync(join(repoRoot, 'content/cartoons'), { recursive: true });
    writeFileSync(
      join(repoRoot, 'content/cartoons/wrong-name.json'),
      JSON.stringify(makeCartoon({ id: 'courtesy-shuttle' })),
    );

    expect(() => loadCartoons(repoRoot)).toThrow(/id mismatch: courtesy-shuttle/);
  });

  it('loads cartoons whose filename matches id', () => {
    mkdirSync(join(repoRoot, 'content/cartoons'), { recursive: true });
    writeFileSync(join(repoRoot, 'content/cartoons/cartoon-1.json'), JSON.stringify(makeCartoon()));

    expect(loadCartoons(repoRoot)).toEqual([makeCartoon()]);
  });
});

function makeSequence(overrides: Partial<SequenceRecord> = {}): SequenceRecord {
  return {
    id: 'sequence-1',
    title: 'Sequence One',
    medium: 'unreal',
    runtime: '~16 seconds',
    durationSec: 16,
    premise: 'A lattice turns.',
    visual: 'Brass wire.',
    motion: 'One orbit.',
    tags: [],
    renderer: 'custom',
    ...overrides,
  };
}

const graph: NonNullable<SequenceRecord['graph']> = {
  camera: { type: 'locked', eye: [0, 1, 5], target: [0, 0, 0] },
  nodes: [
    {
      id: 'cube',
      geometry: { type: 'box', size: [1, 1, 1] },
      material: { kind: 'lit', color: [1, 1, 1] },
    },
  ],
  clips: [
    {
      target: 'cube',
      property: 'scale',
      keys: [
        { t: 0, v: [0, 0, 0] },
        { t: 4, v: [1, 1, 1] },
      ],
    },
  ],
};

describe('validateSequences', () => {
  it('passes for unique sequence ids in range', () => {
    expect(() =>
      validateSequences('/tmp', [makeSequence(), makeSequence({ id: 'sequence-2' })]),
    ).not.toThrow();
  });

  it('flags duplicate sequence ids', () => {
    expect(() => validateSequences('/tmp', [makeSequence(), makeSequence()])).toThrow(
      /Duplicate sequence id: sequence-1/,
    );
  });

  it('flags a duration outside 10–600 seconds', () => {
    expect(() => validateSequences('/tmp', [makeSequence({ durationSec: 8 })])).toThrow(
      /durationSec 8 is outside 10–600 seconds/,
    );
  });

  it('accepts a graph sequence without a factory', () => {
    expect(() =>
      validateSequences('/tmp', [makeSequence({ renderer: undefined, graph })], new Set()),
    ).not.toThrow();
  });

  it('flags a non-custom sequence with no graph', () => {
    expect(() => validateSequences('/tmp', [makeSequence({ renderer: undefined })])).toThrow(
      /sequence-1 has no graph/,
    );
  });

  it('flags a custom sequence with no registered factory', () => {
    expect(() => validateSequences('/tmp', [makeSequence()], new Set(['other']))).toThrow(
      /no factory in src\/sequences\/scenes\/index.ts/,
    );
    expect(() =>
      validateSequences('/tmp', [makeSequence()], new Set(['sequence-1'])),
    ).not.toThrow();
  });

  it('flags graph + custom conflicts', () => {
    expect(() => validateSequences('/tmp', [makeSequence({ graph })])).toThrow(
      /declares renderer "custom"/,
    );
    expect(() =>
      validateSequences(
        '/tmp',
        [makeSequence({ renderer: 'graph', graph })],
        new Set(['sequence-1']),
      ),
    ).toThrow(/graph and a custom factory/);
  });

  it('flags graph times past the duration', () => {
    const late = { ...graph, loop: { inSec: 0, outSec: 40 } };
    expect(() =>
      validateSequences('/tmp', [makeSequence({ renderer: 'graph', graph: late })]),
    ).toThrow(/past durationSec 16: 40/);
  });
});

describe('SequenceGraphSchema', () => {
  const invalid = (patch: Record<string, unknown>) =>
    SequenceSchema.safeParse({ ...makeSequence(), graph: { ...graph, ...patch } });

  it('parses a valid graph', () => {
    expect(SequenceGraphSchema.safeParse(graph).success).toBe(true);
  });

  it('rejects out-of-order keys, unknown targets and mismatched value shapes', () => {
    const clip = graph.clips![0]!;
    expect(
      invalid({
        clips: [
          {
            ...clip,
            keys: [
              { t: 2, v: [0, 0, 0] },
              { t: 1, v: [1, 1, 1] },
            ],
          },
        ],
      }).success,
    ).toBe(false);
    expect(invalid({ clips: [{ ...clip, target: 'nope' }] }).success).toBe(false);
    expect(invalid({ clips: [{ ...clip, keys: [{ t: 0, v: 1 }] }] }).success).toBe(false);
    expect(
      invalid({ clips: [{ ...clip, property: 'fogDensity', keys: [{ t: 0, v: 1 }] }] }).success,
    ).toBe(false);
  });

  it('rejects duplicate ids, unknown keys and geometry/material mismatches', () => {
    const node = graph.nodes[0]!;
    expect(invalid({ nodes: [node, node] }).success).toBe(false);
    expect(invalid({ nodes: [{ ...node, translate: [0, 0, 0] }] }).success).toBe(false);
    expect(
      invalid({ nodes: [{ ...node, material: { kind: 'line', color: [1, 1, 1] } }] }).success,
    ).toBe(false);
    expect(
      invalid({
        nodes: [
          {
            ...node,
            geometry: { type: 'lineCube', size: 1 },
            material: { kind: 'lit', color: [1, 1, 1] },
          },
        ],
      }).success,
    ).toBe(false);
  });

  it('rejects an inverted loop', () => {
    expect(invalid({ loop: { inSec: 5, outSec: 2 } }).success).toBe(false);
  });
});

describe('loadSequences', () => {
  let repoRoot: string;

  beforeEach(() => {
    repoRoot = mkdtempSync(join(tmpdir(), 'wof-sequences-'));
  });

  afterEach(() => {
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('rejects a filename that does not match id', () => {
    mkdirSync(join(repoRoot, 'content/sequences'), { recursive: true });
    writeFileSync(
      join(repoRoot, 'content/sequences/wrong-name.json'),
      JSON.stringify(makeSequence({ id: 'lattice-hymn' })),
    );

    expect(() => loadSequences(repoRoot)).toThrow(/id mismatch: lattice-hymn/);
  });

  it('loads sequences whose filename matches id', () => {
    mkdirSync(join(repoRoot, 'content/sequences'), { recursive: true });
    writeFileSync(
      join(repoRoot, 'content/sequences/sequence-1.json'),
      JSON.stringify(makeSequence()),
    );

    expect(loadSequences(repoRoot)).toEqual([makeSequence()]);
  });

  it('attaches <id>.graph.json and does not treat it as a record', () => {
    mkdirSync(join(repoRoot, 'content/sequences'), { recursive: true });
    const record = makeSequence({ renderer: undefined });
    writeFileSync(join(repoRoot, 'content/sequences/sequence-1.json'), JSON.stringify(record));
    writeFileSync(join(repoRoot, 'content/sequences/sequence-1.graph.json'), JSON.stringify(graph));

    expect(loadSequences(repoRoot)).toEqual([{ ...record, graph }]);
  });

  it('fails on an invalid or orphaned graph file', () => {
    mkdirSync(join(repoRoot, 'content/sequences'), { recursive: true });
    writeFileSync(
      join(repoRoot, 'content/sequences/sequence-1.json'),
      JSON.stringify(makeSequence({ renderer: undefined })),
    );
    writeFileSync(
      join(repoRoot, 'content/sequences/sequence-1.graph.json'),
      JSON.stringify({ ...graph, nodes: [] }),
    );
    expect(() => loadSequences(repoRoot)).toThrow(/Invalid sequence-1.graph.json/);

    rmSync(join(repoRoot, 'content/sequences/sequence-1.graph.json'));
    writeFileSync(join(repoRoot, 'content/sequences/ghost.graph.json'), JSON.stringify(graph));
    expect(() => loadSequences(repoRoot)).toThrow(/ghost.graph.json has no matching/);
  });
});

describe('validateTaxonomy', () => {
  const taxonomy: TaxonomyRecord = {
    episodes: [
      { id: '01', label: 'Episode 1', group: 'Episodes' },
      { id: 'cutaway', label: 'Musical cutaway', group: 'Series & formats' },
    ],
    genres: ['Metal', 'Rock'],
    themes: ['Well Fall'],
    tools: [{ id: 'grok-imagine', label: 'Grok Imagine' }],
  };
  const episodes = [{ id: '01' }] as EpisodeRecord[];
  const scene = { id: 'scene-1', episode: 'cutaway', theme: 'Well Fall', tool: 'grok-imagine' };

  it('accepts catalog entries that use taxonomy values verbatim', () => {
    expect(() =>
      validateTaxonomy(taxonomy, episodes, [makeSong({ genre: 'Metal' })], [scene]),
    ).not.toThrow();
  });

  it('rejects near-duplicate episode ids, as a case-variant of an existing one', () => {
    const clash = {
      ...taxonomy,
      episodes: [...taxonomy.episodes, { id: 'Cutaway', label: 'Musical Cutaway', group: 'x' }],
    };
    expect(() => validateTaxonomy(clash, episodes, [], [])).toThrow(/case\/spacing/);
  });

  it('rejects a song with an unknown episode or genre', () => {
    const songs = [makeSong({ episode: 'Musical Cutaway', genre: 'metal' })];
    expect(() => validateTaxonomy(taxonomy, episodes, songs, [])).toThrow(
      /unknown episode "Musical Cutaway"[\s\S]*unknown genre "metal"/,
    );
  });

  it('rejects a gallery scene with an unknown episode, theme, or tool', () => {
    const bad = { id: 'scene-2', episode: 'xAI API · psychedelic', theme: 'Characters', tool: 'x' };
    expect(() => validateTaxonomy(taxonomy, episodes, [], [bad])).toThrow(
      /unknown episode[\s\S]*unknown theme[\s\S]*unknown tool/,
    );
  });

  it('requires a taxonomy entry for every episode in episodes.json', () => {
    const extra = [{ id: '01' }, { id: '09' }] as EpisodeRecord[];
    expect(() => validateTaxonomy(taxonomy, extra, [], [])).toThrow(/episode "09"/);
  });
});

describe('scene catalog refs', () => {
  const catalog: CatalogIds = {
    songs: new Set(['call-forty-seven']),
    cutaways: new Set(['911-wrong-shade']),
    sequences: new Set(['lattice-hymn']),
    cartoons: new Set(['cereal-wolf']),
    characters: new Set(['lillith', 'rubella']),
  };

  function scene(id: string, extra: Record<string, unknown> = {}) {
    return {
      id,
      order: 1,
      title: 'Scene',
      timestamp: '00:00:00',
      description: '',
      status: 'suggested' as const,
      addedAt: '2026-01-01T00:00:00Z',
      lastEditedAt: '2026-01-01T00:00:00Z',
      history: [],
      ...extra,
    };
  }

  function productions(...scenes: ReturnType<typeof scene>[]): LoadedProduction[] {
    return [
      {
        episode: '01',
        file: 'episodes/episode-01/scenes.json',
        production: {
          episode: '01',
          title: 'Episode 01',
          lastUpdated: '2026-01-01T00:00:00Z',
          scenes,
          episodeHistory: [],
        },
      },
    ];
  }

  it('accepts scenes with no refs at all', () => {
    expect(() => validateScenes(productions(scene('scene-001')), catalog)).not.toThrow();
  });

  it('accepts refs that exist in their catalog', () => {
    const linked = scene('scene-001', {
      songId: 'call-forty-seven',
      cutawayId: '911-wrong-shade',
      sequenceId: 'lattice-hymn',
      cartoonId: 'cereal-wolf',
      characterIds: ['lillith', 'rubella'],
    });
    expect(() => validateScenes(productions(linked), catalog)).not.toThrow();
  });

  it('names the episode, scene, field and id for an unknown songId', () => {
    const bad = scene('scene-002', { songId: 'no-such-track' });
    expect(() => validateScenes(productions(bad), catalog)).toThrow(
      'episode 01 scene-002 songId "no-such-track" is not a song id',
    );
  });

  it.each([
    ['cutawayId', 'nope', 'cutaway'],
    ['sequenceId', 'nope', 'sequence'],
    ['cartoonId', 'nope', 'cartoon'],
  ])('rejects an unknown %s', (key, id, noun) => {
    const bad = scene('scene-001', { [key]: id });
    expect(() => validateScenes(productions(bad), catalog)).toThrow(
      `episode 01 scene-001 ${key} "${id}" is not a ${noun} id`,
    );
  });

  it('rejects an unknown entry in characterIds and keeps the known ones quiet', () => {
    const bad = scene('scene-001', { characterIds: ['lillith', 'nobody'] });
    expect(() => validateScenes(productions(bad), catalog)).toThrow(
      'episode 01 scene-001 characterIds "nobody" is not a character id',
    );
    expect(() => validateScenes(productions(bad), catalog)).not.toThrow(/"lillith"/);
  });

  it('does not accept an id from the wrong catalog', () => {
    const bad = scene('scene-001', { songId: '911-wrong-shade' });
    expect(() => validateScenes(productions(bad), catalog)).toThrow(/songId "911-wrong-shade"/);
  });

  it('reports every bad ref in one failure', () => {
    const bad = productions(
      scene('scene-001', { songId: 'a' }),
      scene('scene-002', { cartoonId: 'b', characterIds: ['c'] }),
    );
    expect(() => validateScenes(bad, catalog)).toThrow(
      /scene-001 songId "a".*\n.*scene-002 cartoonId "b".*\n.*scene-002 characterIds "c"/,
    );
  });

  describe('loadProductions', () => {
    let root: string;

    beforeEach(() => {
      root = mkdtempSync(join(tmpdir(), 'wof-productions-'));
    });
    afterEach(() => {
      rmSync(root, { recursive: true, force: true });
    });

    function write(folder: string, data: unknown) {
      mkdirSync(join(root, 'episodes', folder), { recursive: true });
      writeFileSync(join(root, 'episodes', folder, 'scenes.json'), JSON.stringify(data));
    }

    const valid = (episode: string) => ({
      episode,
      title: `Episode ${episode}`,
      lastUpdated: '2026-01-01T00:00:00Z',
      scenes: [scene('scene-001', { cutawayId: '911-wrong-shade' })],
      episodeHistory: [],
    });

    it('reads every episode folder in order, takes the episode id from the folder, and keeps refs', () => {
      write('episode-02', valid('02'));
      write('episode-01', valid('01'));
      mkdirSync(join(root, 'episodes', 'episode-03'), { recursive: true }); // no scenes.json
      mkdirSync(join(root, 'episodes', 'notes'), { recursive: true });

      const loaded = loadProductions(root);

      expect(loaded.map((item) => item.episode)).toEqual(['01', '02']);
      expect(loaded[0]?.file).toBe('episodes/episode-01/scenes.json');
      expect(loaded[0]?.production.scenes[0]?.cutawayId).toBe('911-wrong-shade');
    });

    it('fails with the file path when a scenes.json does not match the Timeline schema', () => {
      write('episode-01', { ...valid('01'), scenes: [scene('scene-001', { songId: '' })] });

      expect(() => loadProductions(root)).toThrow(
        /episodes\/episode-01\/scenes\.json does not match the Timeline schema[\s\S]*songId/,
      );
    });
  });
});

describe('optional added date', () => {
  const cartoon = { id: 'c', title: 'C', premise: 'P', visual: 'V', status: 'seed', tags: [] };

  it('is accepted as YYYY-MM-DD and may be omitted', () => {
    expect(CartoonSchema.parse(cartoon).added).toBeUndefined();
    expect(CartoonSchema.parse({ ...cartoon, added: '2026-11-19' }).added).toBe('2026-11-19');
  });

  it.each(['2026-1-9', '19 Nov 2026', '2026-11-19T00:00:00Z', ''])('rejects %j', (added) => {
    expect(CartoonSchema.safeParse({ ...cartoon, added }).success).toBe(false);
  });

  it('is defined on every non-song record schema', () => {
    for (const schema of [CartoonSchema, CutawaySchema, FilmSceneSchema, SequenceSchema]) {
      expect(Object.keys(schema.shape)).toContain('added');
    }
  });
});

function makeBoard(overrides: Partial<SceneBoardRecord> = {}): SceneBoardRecord {
  return {
    id: 'board-1',
    title: 'Board One',
    status: 'generated',
    pitch: 'Two women, one bicycle.',
    locks: [{ id: 'subject', label: 'Subject', text: 'Black lace.' }],
    treatments: [
      { id: 'color', label: 'Full color', short: 'Color', tone: 'emerald', description: 'HD.' },
      { id: 'period', label: 'Period film', short: 'Period', tone: 'stone', description: 'Grain.' },
    ],
    beats: [{ id: 'b1', step: 1, title: 'Field', summary: 'Flowers.', treatment: 'color' }],
    frames: [
      {
        id: 'f1',
        order: 1,
        title: 'Frame',
        treatment: 'period',
        beat: 'Beat',
        description: 'Desc',
        prompt: 'Prompt',
        tags: [],
      },
    ],
    videos: [
      {
        id: 'cut',
        title: 'Cut',
        kind: 'slideshow',
        url: 'https://example.com/cut.mp4',
        status: 'generated',
      },
    ],
    ...overrides,
  };
}

describe('validateSceneBoards', () => {
  let repoRoot: string;
  const songIds = new Set(['song-1']);

  beforeEach(() => {
    repoRoot = mkdtempSync(join(tmpdir(), 'wof-scenes-'));
  });

  afterEach(() => {
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('passes for a board whose references all resolve', () => {
    expect(() =>
      validateSceneBoards(repoRoot, [makeBoard({ songId: 'song-1' })], songIds),
    ).not.toThrow();
  });

  it('accepts a single-look board with no treatments at all', () => {
    const board = makeBoard({
      treatments: [],
      beats: [{ id: 'b1', step: 1, title: 'Field', summary: 'Flowers.' }],
      frames: [{ ...makeBoard().frames[0]!, treatment: undefined }],
    });
    expect(() => validateSceneBoards(repoRoot, [board], songIds)).not.toThrow();
  });

  it('flags an unknown songId, treatment, and a missing concept file or still', () => {
    const board = makeBoard({
      songId: 'nope',
      conceptFile: 'ideas/missing.md',
      beats: [{ id: 'b1', step: 1, title: 'Field', summary: 'x', treatment: 'sepia' }],
      frames: [{ ...makeBoard().frames[0]!, treatment: 'sepia', imagePath: 'images/missing.webp' }],
    });
    expect(() => validateSceneBoards(repoRoot, [board], songIds)).toThrow(
      /unknown songId: nope[\s\S]*conceptFile not found[\s\S]*beat b1 uses unknown treatment: sepia[\s\S]*frame f1 uses unknown treatment: sepia[\s\S]*imagePath not found/,
    );
  });

  it('flags duplicate ids within a board and across boards', () => {
    const board = makeBoard({ videos: [...makeBoard().videos, ...makeBoard().videos] });
    expect(() => validateSceneBoards(repoRoot, [board, makeBoard()], songIds)).toThrow(
      /duplicate video id: cut[\s\S]*Duplicate scene id: board-1/,
    );
  });
});

describe('SceneBoardSchema', () => {
  it('requires a hosted video to be a URL with a production status', () => {
    const video = makeBoard().videos[0]!;
    expect(SceneBoardSchema.safeParse(makeBoard()).success).toBe(true);
    expect(
      SceneBoardSchema.safeParse(makeBoard({ videos: [{ ...video, url: 'videos/cut.mp4' }] }))
        .success,
    ).toBe(false);
    expect(
      SceneBoardSchema.safeParse(
        makeBoard({ videos: [{ ...video, status: 'draft' as unknown as 'generated' }] }),
      ).success,
    ).toBe(false);
  });
});

describe('loadSceneBoards', () => {
  let repoRoot: string;

  beforeEach(() => {
    repoRoot = mkdtempSync(join(tmpdir(), 'wof-scene-load-'));
    mkdirSync(join(repoRoot, 'content/scenes'), { recursive: true });
  });

  afterEach(() => {
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('rejects a filename that does not match id', () => {
    writeFileSync(join(repoRoot, 'content/scenes/wrong.json'), JSON.stringify(makeBoard()));
    expect(() => loadSceneBoards(repoRoot)).toThrow(/id mismatch: board-1/);
  });

  it('loads one board per file, in filename order', () => {
    writeFileSync(
      join(repoRoot, 'content/scenes/b-second.json'),
      JSON.stringify(makeBoard({ id: 'b-second' })),
    );
    writeFileSync(
      join(repoRoot, 'content/scenes/a-first.json'),
      JSON.stringify(makeBoard({ id: 'a-first' })),
    );
    expect(loadSceneBoards(repoRoot).map((board) => board.id)).toEqual(['a-first', 'b-second']);
  });
});

describe('archive lanes', () => {
  it('has no suggestion lane: cutaway ideas live only in content/cutaways', () => {
    const base = {
      id: 'x',
      imageKind: 'scene',
      status: 'generated',
      episode: '01',
      title: 'X',
      prompt: 'p',
      promptVariations: [],
      mediaType: 'image',
      musicCue: '',
      musicStyle: '',
      description: 'd',
      theme: 't',
      tags: [],
    };
    expect(FilmSceneSchema.safeParse(base).success).toBe(true);
    expect(FilmSceneSchema.safeParse({ ...base, imageKind: 'suggestion' }).success).toBe(false);
  });
});

describe('validateCatalogLinks', () => {
  function sources(overrides: Partial<CatalogLinkSources> = {}): CatalogLinkSources {
    return {
      songs: [{ id: 'song-1', episode: 'cutaway' }],
      cutaways: [{ id: 'cutaway-1' }],
      cartoons: [{ id: 'cartoon-1', status: 'seed' }],
      sequences: [{ id: 'sequence-1' }],
      sceneBoards: [{ id: 'scene-1' }],
      characters: [{ id: 'rubella' }, { id: 'lillith' }],
      episodes: [{ id: '01' }, { id: '03' }],
      ...overrides,
    };
  }
  const failure = (input: CatalogLinkSources) => {
    try {
      validateCatalogLinks(input);
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
    return null;
  };

  it('accepts records with no links at all', () => {
    expect(failure(sources())).toBeNull();
  });

  it('accepts links that resolve, including a two-sided promotion', () => {
    expect(
      failure(
        sources({
          songs: [{ id: 'song-1', episode: 'cutaway', episodeId: '03' }],
          cutaways: [
            {
              id: 'cutaway-1',
              characterIds: ['rubella', 'lillith'],
              episodeId: '01',
              promotedFromCartoonId: 'cartoon-1',
              sequenceInsertIds: ['sequence-1'],
            },
          ],
          cartoons: [{ id: 'cartoon-1', status: 'promoted', promotedToCutawayId: 'cutaway-1' }],
          sequences: [
            { id: 'sequence-1', relatedCutawayIds: ['cutaway-1'], characterIds: ['rubella'] },
          ],
          sceneBoards: [{ id: 'scene-1', characterIds: ['lillith'] }],
          dialogSceneIds: ['cutaway-1'],
        }),
      ),
    ).toBeNull();
  });

  it('fails on unknown characterIds wherever they appear', () => {
    const message = failure(
      sources({
        cutaways: [{ id: 'cutaway-1', characterIds: ['rubella', 'rubela'] }],
        sequences: [{ id: 'sequence-1', characterIds: ['nobody'] }],
        sceneBoards: [{ id: 'scene-1', characterIds: ['ghost'] }],
      }),
    );
    expect(message).toContain('Cutaway cutaway-1 characterIds "rubela" is not a character id');
    expect(message).toContain('Sequence sequence-1 characterIds "nobody" is not a character id');
    expect(message).toContain('Scene scene-1 characterIds "ghost" is not a character id');
    expect(message).not.toContain('"rubella" is not');
  });

  it('fails on a repeated id in a link list', () => {
    expect(
      failure(sources({ cutaways: [{ id: 'cutaway-1', characterIds: ['rubella', 'rubella'] }] })),
    ).toContain('characterIds lists "rubella" twice');
  });

  it('fails on unknown episode, sequence and cutaway ids', () => {
    const message = failure(
      sources({
        songs: [{ id: 'song-1', episode: 'cutaway', episodeId: '09' }],
        cutaways: [{ id: 'cutaway-1', episodeId: '02', sequenceInsertIds: ['sequence-9'] }],
        sequences: [{ id: 'sequence-1', relatedCutawayIds: ['cutaway-9'] }],
      }),
    );
    expect(message).toContain('Song song-1 episodeId "09" is not an episode id');
    expect(message).toContain('Cutaway cutaway-1 episodeId "02" is not an episode id');
    expect(message).toContain('sequenceInsertIds "sequence-9" is not a sequence id');
    expect(message).toContain('relatedCutawayIds "cutaway-9" is not a cutaway id');
  });

  it('fails when a song episodeId contradicts its episode', () => {
    expect(
      failure(sources({ songs: [{ id: 'song-1', episode: '01', episodeId: '03' }] })),
    ).toContain('episodeId "03" disagrees with episode "01"');
  });

  it('fails on a one-sided or mismatched promotion', () => {
    expect(
      failure(
        sources({
          cartoons: [{ id: 'cartoon-1', status: 'promoted', promotedToCutawayId: 'cutaway-1' }],
        }),
      ),
    ).toContain("that cutaway's promotedFromCartoonId is unset");
    expect(
      failure(sources({ cutaways: [{ id: 'cutaway-1', promotedFromCartoonId: 'cartoon-1' }] })),
    ).toContain("that cartoon's promotedToCutawayId is unset");
    expect(
      failure(
        sources({
          cutaways: [{ id: 'cutaway-1', promotedFromCartoonId: 'cartoon-2' }],
          cartoons: [{ id: 'cartoon-1', status: 'seed' }],
        }),
      ),
    ).toContain('promotedFromCartoonId "cartoon-2" is not a cartoon id');
  });

  it('ties the promoted status to promotedToCutawayId', () => {
    expect(failure(sources({ cartoons: [{ id: 'cartoon-1', status: 'promoted' }] }))).toContain(
      'is status "promoted" but has no promotedToCutawayId',
    );
    expect(
      failure(
        sources({
          cutaways: [{ id: 'cutaway-1', promotedFromCartoonId: 'cartoon-1' }],
          cartoons: [{ id: 'cartoon-1', status: 'sketched', promotedToCutawayId: 'cutaway-1' }],
        }),
      ),
    ).toContain('but status "sketched" (use "promoted")');
  });

  it('checks dialog audition keys against cutaway ids', () => {
    const message = failure(
      sources({ dialogSceneIds: ['cutaway-1', 'cutaway-1', 'the-long-way'] }),
    );
    expect(message).toContain('two dialog sets for sceneId "cutaway-1"');
    expect(message).toContain('sceneId "the-long-way" is not a cutaway id');
  });

  it('parses the new link fields and rejects an empty list', () => {
    const base = makeCutaway();
    expect(CutawaySchema.parse({ ...base, characterIds: ['rubella'] }).characterIds).toEqual([
      'rubella',
    ]);
    expect(() => CutawaySchema.parse({ ...base, characterIds: [] })).toThrow();
    expect(
      CartoonSchema.parse({
        id: 'c',
        title: 'C',
        premise: 'P',
        visual: 'V',
        status: 'promoted',
        tags: [],
        promotedToCutawayId: 'cutaway-1',
      }).promotedToCutawayId,
    ).toBe('cutaway-1');
  });
});

describe('validateSchedule', () => {
  const cutawayIds = new Set(['a', 'b', 'c']);

  function makeSchedule(overrides: Partial<ScheduleRecord> = {}): ScheduleRecord {
    return {
      station: 'EyeWash Station',
      channel: '12½',
      sponsors: [],
      blocks: [
        {
          id: 'morning',
          title: 'Morning',
          when: 'Dawn',
          about: 'Up first.',
          slots: [
            { at: '06:00', cutawayId: 'a' },
            { at: '10:00', cutawayId: 'b' },
          ],
        },
        {
          id: 'night',
          title: 'Night',
          when: 'Late',
          about: 'After dark.',
          slots: [
            { at: '23:00', cutawayId: 'c' },
            { at: '02:00', cutawayId: 'a', rerun: true },
          ],
        },
      ],
      ...overrides,
    };
  }

  function failure(schedule: ScheduleRecord): string {
    try {
      validateSchedule(schedule, cutawayIds);
    } catch (error) {
      return (error as Error).message;
    }
    return '';
  }

  it('accepts a day that crosses midnight and reruns an earlier slot', () => {
    expect(() => validateSchedule(makeSchedule(), cutawayIds)).not.toThrow();
  });

  it('does not require every cutaway to have a slot', () => {
    // "unslotted" exists in the catalog but nowhere in the rundown: it simply shows as unscheduled.
    const withExtra = new Set([...cutawayIds, 'unslotted']);
    expect(() => validateSchedule(makeSchedule(), withExtra)).not.toThrow();
  });

  it('rejects an unknown cutaway id', () => {
    const schedule = makeSchedule();
    schedule.blocks[0]!.slots[1] = { at: '10:00', cutawayId: 'nope' };
    expect(failure(schedule)).toContain('unknown cutaway id "nope"');
  });

  it('rejects slots that run backwards within one broadcast day', () => {
    const schedule = makeSchedule();
    // 06:00 → 10:00 → 23:00 → 02:00 is one day; 09:00 after 10:00 is not.
    schedule.blocks[0]!.slots.push({ at: '09:00', cutawayId: 'c' });
    const message = failure(schedule);
    expect(message).toContain('starts at 9:00 AM, not after the slot before it (10:00 AM)');
    expect(message).toContain('wrapping past midnight once');
  });

  it('rejects two slots at the same time', () => {
    const schedule = makeSchedule();
    schedule.blocks[0]!.slots[1] = { at: '06:00', cutawayId: 'b' };
    expect(failure(schedule)).toContain('not after the slot before it');
  });

  it('rejects a second airing that is not marked as a rerun', () => {
    const schedule = makeSchedule();
    schedule.blocks[1]!.slots[1] = { at: '02:00', cutawayId: 'a' };
    expect(failure(schedule)).toContain('airs more than once; mark every airing after the first');
  });

  it('rejects a rerun that is really the first airing', () => {
    const schedule = makeSchedule();
    schedule.blocks[0]!.slots[0] = { at: '06:00', cutawayId: 'a', rerun: true };
    schedule.blocks[1]!.slots[1] = { at: '02:00', cutawayId: 'b', rerun: true };
    const message = failure(schedule);
    expect(message).toContain('marked rerun, but this is its first airing');
  });

  it('checks ad breaks against the sponsor list and flags unused sponsors', () => {
    const sponsors = [{ id: 'optics', name: 'Perpetual Optics', tagline: 'Keep looking.' }];
    const schedule = makeSchedule({ sponsors });
    expect(failure(schedule)).toContain('Schedule sponsor optics is never used');

    schedule.blocks[0]!.slots[0] = { at: '06:00', cutawayId: 'a', adBreak: 'optics' };
    expect(failure(schedule)).toBe('');

    schedule.blocks[0]!.slots[1] = { at: '10:00', cutawayId: 'b', adBreak: 'missing' };
    expect(failure(schedule)).toContain('unknown sponsor id "missing" in adBreak');
  });

  it('rejects duplicate block and sponsor ids', () => {
    const schedule = makeSchedule();
    schedule.blocks[1] = { ...schedule.blocks[1]!, id: 'morning' };
    expect(failure(schedule)).toContain('Duplicate schedule block id: morning');
  });

  it('parses 24-hour HH:MM only and rejects misspelled fields', () => {
    const slot = { at: '02:00', cutawayId: 'a' };
    const block = { id: 'b', title: 'B', when: 'w', about: 'a', slots: [slot] };
    const base = { station: 'S', channel: '1', sponsors: [], blocks: [block] };
    expect(ScheduleSchema.safeParse(base).success).toBe(true);
    for (const at of ['2:00', '24:00', '02:60', '2 AM', '']) {
      const bad = { ...base, blocks: [{ ...block, slots: [{ ...slot, at }] }] };
      expect(ScheduleSchema.safeParse(bad).success, at).toBe(false);
    }
    const typo = { ...base, blocks: [{ ...block, slots: [{ ...slot, rerrun: true }] }] };
    expect(ScheduleSchema.safeParse(typo).success).toBe(false);
    expect(ScheduleSchema.safeParse({ ...base, blocks: [] }).success).toBe(false);
  });

  it('accepts the committed rundown against the committed cutaways', () => {
    const repoRoot = join(import.meta.dirname, '../..');
    const cutaways = loadCutaways(repoRoot);
    const schedule = loadSchedule(repoRoot);
    expect(() =>
      validateSchedule(schedule, new Set(cutaways.map((cutaway) => cutaway.id))),
    ).not.toThrow();
  });
});
