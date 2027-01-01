import { join } from 'node:path';

import { syncFrontPage } from './front-page';
import {
  loadSongs,
  loadCutaways,
  loadGallery,
  loadCharacters,
  loadPersonalities,
  loadSceneBoards,
  loadCrew,
  loadEpisodes,
  loadCartoons,
  loadSequences,
  loadSchedule,
  loadProductions,
  loadTaxonomy,
  loadCustomRendererIds,
  loadDialogSceneIds,
  listMp3Filenames,
} from './load';
import {
  validateContent,
  validateEpisodes,
  validateCartoons,
  validateCharacters,
  validatePersonalities,
  characterBibleWarnings,
  validateSequences,
  validateScenes,
  validateSceneBoards,
  validateSchedule,
  validateTaxonomy,
  validateCatalogLinks,
} from './validate';
import {
  emitSongsModule,
  emitCutawaysModule,
  emitGalleryModule,
  emitCharactersModule,
  emitSceneBoardsModule,
  emitCrewModule,
  emitEpisodesModule,
  emitEpisodeMarkdownModule,
  emitCartoonsModule,
  emitSequencesModule,
  emitScheduleModule,
  emitCatalogRefsModule,
  emitTaxonomyModule,
  emitWhatsNewModule,
  emitCatalogGraphModule,
  emitCatalogMapModule,
  emitSearchIndexModule,
  emitRecordFiles,
  emitSongArtworkModule,
} from './emit';
import { buildCatalogGraph } from './catalog-graph';
import { buildCatalogMap, catalogMapMeta } from './catalog-map';
import { emitPersonaFiles, emitPersonaSchema, emitPersonalitiesModule } from './personalities';
import { buildSearchDocuments } from './search-docs';
import { buildWhatsNew } from './whats-new';
import { syncOutputs, syncOwnedDirectory } from './output';
import { buildCutawayRecords, buildSongRecords } from './records';
import { assertDistinctAudioNames } from './audio-names';
import { emitKioskSongs } from './kiosk-songs';
import { syncSongPeaks } from './song-peaks';
import { ARTWORK_QUERY, resolveSongArtwork } from './song-artwork';
import { computeStillPlaceholders } from './still-placeholders';
import { timedLyricsPastEnd } from './parsers/timed-lyrics';

const repoRoot = join(import.meta.dirname, '../..');
const generatedDir = join(repoRoot, 'src/data/generated');
const catalogDir = join(repoRoot, 'public/catalog');
const checkMode = process.argv.includes('--check');

async function main() {
  await computeStillPlaceholders(repoRoot);
  const songs = loadSongs(repoRoot);
  const cutaways = loadCutaways(repoRoot);
  const gallery = loadGallery(repoRoot);
  const characters = loadCharacters(repoRoot);
  const personalities = loadPersonalities(repoRoot);
  const personas = personalities.map(({ persona }) => persona);
  const sceneBoards = loadSceneBoards(repoRoot);
  const crew = loadCrew(repoRoot);
  const episodes = loadEpisodes(repoRoot);
  const cartoons = loadCartoons(repoRoot);
  const sequences = loadSequences(repoRoot);
  const schedule = loadSchedule(repoRoot);
  const taxonomy = loadTaxonomy(repoRoot);
  const productions = loadProductions(repoRoot);
  const audioFilenames = listMp3Filenames(repoRoot);
  assertDistinctAudioNames(audioFilenames);

  validateContent(repoRoot, songs, cutaways, checkMode);
  validateEpisodes(repoRoot, episodes);
  validateTaxonomy(taxonomy, episodes, songs, gallery);
  validateCartoons(repoRoot, cartoons);
  validateSceneBoards(repoRoot, sceneBoards, new Set(songs.map((song) => song.id)));
  validateCharacters(repoRoot, characters);
  for (const warning of characterBibleWarnings(repoRoot, characters)) {
    console.warn(`warning: ${warning}`);
  }
  for (const warning of validatePersonalities(personalities, characters)) {
    console.warn(`warning: ${warning}`);
  }
  validateSchedule(schedule, new Set(cutaways.map((cutaway) => cutaway.id)));
  validateSequences(repoRoot, sequences, loadCustomRendererIds(repoRoot));
  validateScenes(productions, {
    songs: new Set(songs.map((song) => song.id)),
    cutaways: new Set(cutaways.map((cutaway) => cutaway.id)),
    sequences: new Set(sequences.map((sequence) => sequence.id)),
    cartoons: new Set(cartoons.map((cartoon) => cartoon.id)),
    characters: new Set(characters.map((character) => character.id)),
  });
  validateCatalogLinks({
    songs,
    cutaways,
    cartoons,
    sequences,
    sceneBoards,
    characters,
    episodes,
    dialogSceneIds: loadDialogSceneIds(repoRoot),
  });

  const graph = buildCatalogGraph({
    songs,
    cutaways,
    sceneBoards,
    gallery,
    episodes,
    characters,
    cartoons,
    sequences,
    productions,
  });

  const catalogMap = buildCatalogMap({
    graph,
    meta: catalogMapMeta({ songs, cutaways, sceneBoards, gallery, cartoons, sequences }),
  });

  const peaks = syncSongPeaks(repoRoot, audioFilenames, { check: checkMode });
  for (const warning of [...peaks.warnings, ...lyricWarnings(songs, peaks.waveforms)]) {
    console.warn(`warning: ${warning}`);
  }
  const songRecords = buildSongRecords(songs, peaks.waveforms);
  const cutawayRecords = buildCutawayRecords(cutaways);
  const songArtwork = resolveSongArtwork(repoRoot, songs, sceneBoards, cutawayRecords.records);

  const outputs = {
    'songs.ts': emitSongsModule(songRecords.summaries, audioFilenames),
    'song-artwork.ts': emitSongArtworkModule(songArtwork, ARTWORK_QUERY),
    'cutaways.ts': emitCutawaysModule(cutawayRecords.summaries, cutawayRecords.stillPaths),
    'gallery.ts': emitGalleryModule(gallery),
    'characters.ts': emitCharactersModule(characters),
    'personalities.ts': emitPersonalitiesModule(personas),
    'scene-boards.ts': emitSceneBoardsModule(sceneBoards),
    'crew.ts': emitCrewModule(crew),
    'episodes.ts': emitEpisodesModule(episodes),
    'episode-markdown.ts': emitEpisodeMarkdownModule(episodes),
    'cartoons.ts': emitCartoonsModule(cartoons),
    'sequences.ts': emitSequencesModule(sequences),
    'schedule.ts': emitScheduleModule(schedule),
    'taxonomy.ts': emitTaxonomyModule(taxonomy),
    'whats-new.ts': emitWhatsNewModule(
      buildWhatsNew({ songs, cutaways, cartoons, sequences, gallery }),
    ),
    'catalog-refs.ts': emitCatalogRefsModule({ songs, cutaways, sequences, cartoons, characters }),
    'catalog-graph.ts': emitCatalogGraphModule(graph),
    'catalog-map.ts': emitCatalogMapModule(catalogMap),
    'search-index.ts': emitSearchIndexModule(
      buildSearchDocuments({
        songs,
        cutaways,
        sceneBoards,
        gallery,
        episodes,
        characters,
        cartoons,
        sequences,
        crew,
        taxonomy,
        graph,
      }),
    ),
  };
  syncFrontPage(repoRoot, songs, episodes, checkMode);
  syncOutputs(generatedDir, outputs, {
    check: checkMode,
    label: 'Generated files',
    fixHint: 'Run npm run codegen and commit the changes.',
  });
  for (const [kind, { summaries, records }] of [
    ['songs', songRecords],
    ['cutaways', cutawayRecords],
  ] as const) {
    syncOwnedDirectory(join(catalogDir, kind), emitRecordFiles(summaries, records), {
      check: checkMode,
      label: `public/catalog/${kind}`,
      fixHint: 'Run npm run codegen and commit the changes.',
    });
  }

  syncOutputs(
    join(repoRoot, 'public/audio'),
    { 'index.json': emitKioskSongs(songs) },
    {
      check: checkMode,
      label: 'public/audio',
      fixHint: 'Run npm run codegen and commit the changes.',
    },
  );
  syncOwnedDirectory(join(repoRoot, 'public/personalities'), emitPersonaFiles(personas), {
    check: checkMode,
    label: 'public/personalities',
    fixHint: 'Run npm run codegen and commit the changes.',
  });
  syncOutputs(
    join(repoRoot, 'public/schemas'),
    { 'neuro-persona-1.schema.json': emitPersonaSchema() },
    {
      check: checkMode,
      label: 'public/schemas',
      fixHint: 'Run npm run codegen and commit the changes.',
    },
  );

  console.log(
    `Generated ${songs.length} songs, ${cutaways.length} cutaways, ${gallery.length} gallery scenes, ${characters.length} characters (${personas.length} personalities), ${crew.length} crew, ${sceneBoards.length} scene boards, ${episodes.length} episodes, ${cartoons.length} cartoons, ${sequences.length} sequences, ${schedule.blocks.reduce((n, block) => n + block.slots.length, 0)} schedule slots; ${graph.nodes.length} graph nodes, ${graph.edges.length} edges; checked ${productions.length} scenes.json files.`,
  );
}

/** Timed-lyric problems are warnings: the plain lyrics still render (see parsers/timed-lyrics.ts). */
function lyricWarnings(
  songs: ReturnType<typeof loadSongs>,
  waveforms: ReturnType<typeof syncSongPeaks>['waveforms'],
): string[] {
  return songs.flatMap((song) => {
    const duration = song.audioFile ? waveforms.get(song.audioFile)?.duration : undefined;
    const pastEnd =
      song.timedLyrics && duration !== undefined
        ? timedLyricsPastEnd(song.timedLyrics, duration)
        : [];
    return [...(song.lyricIssues ?? []), ...pastEnd].map(
      (issue) => `songs/${song.sourceFile}: ${issue}`,
    );
  });
}

await main();
