import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { albums } from '../../src/public/albums';

import {
  loadCartoons,
  loadCharacters,
  loadCutaways,
  loadEpisodes,
  loadSceneBoards,
  loadSequences,
  loadSongs,
} from './load';
import { SITE_BASE, siteViews } from './views';

/**
 * One row per crawlable URL: the hub under `/show` and the public site that owns `/`. Feeds
 * `emit-route-html.ts` (per-route `<head>`), sitemap.xml and llms.txt, so the three outputs
 * cannot drift. Router paths are checked against it by `src/routes/routeCoverage.test.ts`.
 *
 * Reads `content/` through `load.ts`, not `src/data/generated/` (whose `.jpg`
 * imports do not resolve under tsx).
 */
export interface RouteEntry {
  /** Router path under the site base, always with a trailing slash: `/show/songs/x/`. */
  path: string;
  kind:
    | 'view'
    | 'song'
    | 'episode'
    | 'scene'
    | 'cartoon'
    | 'sequence'
    | 'suggestion'
    | 'character'
    // The public site (`/`, `/listen`, `/albums`, ...).
    | 'public'
    | 'listen'
    | 'album';
  title: string;
  description: string;
  /** Absolute URL, trailing slash (what Pages serves with a 200). */
  canonical: string;
  ogImage: string;
  ogImageAlt: string;
  ogType: 'website' | 'music.song' | 'video.episode' | 'video.other';
  /** Index routes only: nav label and the longer view summary used by llms.txt. */
  label?: string;
  summary?: string;
  /**
   * The page is `index.html` itself: its `<head>` is hand-written there and the emitter leaves
   * it alone (Phase B of the front-page work moves it into codegen).
   */
  shell?: boolean;
}

export const BRAND = 'Weeks on Fire';
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 145;
export const DEFAULT_OG_IMAGE = `${SITE_BASE}/og-image.webp`;
export const DEFAULT_OG_IMAGE_ALT = 'Weeks on Fire character reference still';

/** One-breath format descriptions for index routes. Deadpan, no toolchain. */
const viewCopy: Record<
  string,
  { title: string; description: string; ogImage?: string; ogImageAlt?: string }
> = {
  overview: {
    title: `${BRAND} — nearly silent comedy`,
    description:
      'Nearly silent comedy. Deadpan characters, a loud world, and the picture changes when the music drops.',
  },
  finalized: {
    title: `Finalized — ${BRAND}`,
    description: 'The finished pieces. Songs, stills and video that made it all the way through.',
  },
  gallery: {
    title: `Visual Archive — ${BRAND}`,
    description:
      'Stills from the show, each with the prompt that made it. Searchable. Mostly calm.',
  },
  video: {
    title: `Video — ${BRAND}`,
    description:
      'Generated clips and slideshows, each with its status. Some are finished. Some are a promising start.',
  },
  timeline: {
    title: `Production Timeline — ${BRAND}`,
    description: 'Every scene, in order, with its status. Some of them are finished.',
  },
  songs: {
    title: `Songs — ${BRAND}`,
    description:
      'The soundtrack. Torch songs, thrash, lounge and worse, each written to a picture. Sound on.',
  },
  scenes: {
    title: `Scenes — ${BRAND}`,
    description:
      'Scenes with a page of their own: the pitch, the keyframes, the cut. The first rides a flower bicycle into old London.',
  },
  suggestions: {
    title: `Cutaways — ${BRAND}`,
    description:
      'Cutaways, one-panel gags and scenes waiting their turn. Each one is timed to the second.',
  },
  cartoons: {
    title: `Cartoons — ${BRAND}`,
    description: 'Six-second cartoons. Something small goes wrong, then larger. Sound on.',
  },
  sequences: {
    title: `3D Sequences — ${BRAND}`,
    description:
      'Short 3D pieces that play right in the page. Ten seconds to two minutes. Nothing explodes. Mostly.',
  },
  characters: {
    title: `Characters — ${BRAND}`,
    description: 'The recurring cast. They do not speak much, and they are not impressed.',
  },
  episodes: {
    title: `Episodes — ${BRAND}`,
    description: 'Every episode, its runtime and its logline. Almost no dialogue. Sound on.',
  },
  search: {
    title: `Search — ${BRAND}`,
    description:
      'Search the whole show at once: songs, cutaways, stills, cartoons, characters. Type a word. Something will turn up.',
  },
  map: {
    title: `Catalog Map — ${BRAND}`,
    description:
      'Every song, cutaway, cartoon and character, and how they link. Some records are very popular. Some sit alone on the bench.',
    // A still of the map (public/og-catalog-map.webp); see docs/catalog-map.md to redraw it.
    ogImage: `${SITE_BASE}/og-catalog-map.webp`,
    ogImageAlt:
      'The Weeks on Fire catalog map: coloured discs joined by lines, ringed by the bench',
  },
  crew: {
    title: `Crew — ${BRAND}`,
    description: 'The people who make the show. Bios, quotes, and credits nobody asked for.',
  },
};

/** The public site's fixed pages. `/` is the shell and takes its head from `index.html`. */
const publicPages: Record<string, { title: string; description: string }> = {
  '/listen': {
    title: `Listen — ${BRAND}`,
    description:
      'Every track from the show, playable in the page. Rock, techno and worse. Sound on.',
  },
  '/albums': {
    title: `Music — ${BRAND}`,
    description: `Music projects from the show: ${albums.map((album) => album.title).join(' and ')}. Sound on.`,
  },
  '/lace-waterfall': {
    // A song is also called Lace Waterfall: its hub page has the bare title.
    title: `Lace Waterfall (the band) — ${BRAND}`,
    description:
      'Lillith and Rubella. Two voices, one band, no one else. The fictional band from the show.',
  },
  '/recipes': {
    title: `Lillith’s Recipes — ${BRAND}`,
    description:
      'Real food, tested on a two-burner stove and one folding table in the laundry room.',
  },
  '/interview': {
    title: `The Capital W — ${BRAND}`,
    description: 'An interview with the capital W from the show title. It answers deadpan.',
  },
  '/errands': {
    title: `Errands — ${BRAND}`,
    description:
      'A driving game. Vivienne drives, Liliane reads the list: a few things from three stores, all of it back to the laundry-room door.',
  },
};

/** `/show/songs` → `/show/songs/`. */
export function routePath(path: string): string {
  return path.endsWith('/') ? path : `${path}/`;
}

export function routeUrl(path: string): string {
  return `${SITE_BASE}${routePath(path)}`;
}

/** Collapse whitespace and cut at a word boundary, adding an ellipsis. */
export function clip(text: string, max: number): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:.—–-]+$/, '')}…`;
}

/** First sentence of a blurb (the setup, not the punchline). */
export function firstSentence(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  const match = /^.+?[.!?](?=\s|$)/.exec(flat);
  return match ? match[0] : flat;
}

function withPeriod(text: string): string {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

/** Description = body (clipped to fit) + fixed tail. The tail always survives. */
function describe(body: string, tail: string): string {
  const room = DESCRIPTION_MAX - tail.length - 1;
  return `${withPeriod(clip(body, room))} ${tail}`.trim();
}

/** `{specific} {suffix} — Weeks on Fire`, clipping only the specific part. */
function titled(specific: string, suffix = ''): string {
  const tail = `${suffix ? ` ${suffix}` : ''} — ${BRAND}`;
  return `${clip(specific, TITLE_MAX - tail.length)}${tail}`;
}

/** `~6-8 seconds` → `6–8s`; `~7 seconds` → `7s`. Undefined when unparseable. */
export function shortSeconds(runtime: string | undefined): string | undefined {
  if (!runtime) return undefined;
  const match = /(\d+)\s*(?:[-–]\s*(\d+))?\s*s(?:ec|econds?)?\b/i.exec(runtime);
  if (!match) return undefined;
  return match[2] ? `${match[1]}–${match[2]}s` : `${match[1]}s`;
}

function entry(
  fields: Omit<RouteEntry, 'canonical' | 'ogImage' | 'ogImageAlt'> &
    Partial<Pick<RouteEntry, 'ogImage' | 'ogImageAlt'>>,
): RouteEntry {
  const path = routePath(fields.path);
  return {
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    ...fields,
    path,
    canonical: routeUrl(path),
  };
}

/** `<title>` and description of the shell, read from `index.html` so `/` has one source. */
function shellHead(repoRoot: string): { title: string; description: string } {
  const html = readFileSync(join(repoRoot, 'index.html'), 'utf8');
  const title = /<title>([\s\S]*?)<\/title>/i.exec(html)?.[1]?.trim();
  const description = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1]?.trim();
  if (!title || !description)
    throw new Error('route-table: index.html has no title or description');
  return { title, description };
}

/** The public site: `/`, its fixed pages, and one page per track and per music project. */
function buildPublicRoutes(repoRoot: string): RouteEntry[] {
  const home = entry({
    path: '/',
    kind: 'public',
    ogType: 'website',
    shell: true,
    ...shellHead(repoRoot),
  });

  const pages = Object.entries(publicPages).map(([path, copy]) =>
    entry({ path, kind: 'public', ogType: 'website', ...copy }),
  );

  const listen = loadSongs(repoRoot).map((song) =>
    entry({
      path: `/listen/${song.id}`,
      kind: 'listen',
      ogType: 'music.song',
      title: titled(song.title, '(listen)'),
      description: describe(
        `${song.subgenre ?? song.genre}. ${withPeriod(firstSentence(song.description))}`,
        'Listen in the browser. Sound on.',
      ),
    }),
  );

  const albumPages = albums.map((album) =>
    entry({
      path: `/albums/${album.id}`,
      kind: 'album',
      ogType: 'website',
      title: titled(album.title, '(music)'),
      description: describe(album.description, 'Tracks from the show.'),
    }),
  );

  return [home, ...pages, ...albumPages, ...listen];
}

export function buildRouteTable(repoRoot: string): RouteEntry[] {
  const views = siteViews.map((view) => {
    const copy = viewCopy[view.id];
    if (!copy) throw new Error(`route-table: no head copy for view "${view.id}"`);
    return entry({
      path: view.path,
      kind: 'view',
      ogType: 'website',
      label: view.label,
      summary: view.description,
      ...copy,
    });
  });

  const viewPath = (id: string) => {
    const view = siteViews.find((v) => v.id === id);
    if (!view) throw new Error(`route-table: unknown view "${id}"`);
    return view.path;
  };

  const songs = loadSongs(repoRoot).map((song) =>
    entry({
      path: `${viewPath('songs')}/${song.id}`,
      kind: 'song',
      ogType: 'music.song',
      title: titled(song.title),
      description: describe(
        `${song.subgenre ?? song.genre}. ${withPeriod(firstSentence(song.description))}`,
        'Original track from Weeks on Fire. Sound on.',
      ),
    }),
  );

  const episodes = loadEpisodes(repoRoot).map((episode) =>
    entry({
      path: `${viewPath('episodes')}/${episode.id}`,
      kind: 'episode',
      ogType: 'video.episode',
      title: titled(episode.title, `(Ep. ${episode.number})`),
      description: describe(
        `${episode.runtime ? `${episode.runtime}, almost no dialogue. ` : 'Almost no dialogue. '}${episode.logline}`,
        'Sound on.',
      ),
    }),
  );

  const cartoons = loadCartoons(repoRoot).map((cartoon) => {
    const seconds = shortSeconds(cartoon.runtime);
    return entry({
      path: `${viewPath('cartoons')}/${cartoon.id}`,
      kind: 'cartoon',
      ogType: 'video.other',
      title: titled(cartoon.title, seconds ? `(${seconds})` : ''),
      description: describe(firstSentence(cartoon.premise), 'Sound on.'),
    });
  });

  const sequences = loadSequences(repoRoot).map((sequence) =>
    entry({
      path: `${viewPath('sequences')}/${sequence.id}`,
      kind: 'sequence',
      ogType: 'video.other',
      title: titled(sequence.title, `(${sequence.durationSec}s)`),
      description: describe(firstSentence(sequence.premise), 'Plays in the page.'),
    }),
  );

  const scenes = loadSceneBoards(repoRoot).map((board) =>
    entry({
      path: `${viewPath('scenes')}/${board.id}`,
      kind: 'scene',
      ogType: 'video.other',
      title: titled(board.title, '(scene)'),
      description: describe(firstSentence(board.pitch), 'A scene from Weeks on Fire.'),
    }),
  );

  const suggestions = loadCutaways(repoRoot).map((cutaway) =>
    entry({
      path: `${viewPath('suggestions')}/${cutaway.id}`,
      kind: 'suggestion',
      ogType: 'website',
      title: titled(cutaway.title, '(cutaway)'),
      description: describe(cutaway.summary, 'A cutaway from Weeks on Fire.'),
    }),
  );

  const characters = loadCharacters(repoRoot).map((character) =>
    entry({
      path: `${viewPath('characters')}/${character.id}`,
      kind: 'character',
      ogType: 'website',
      title: titled(character.name, '(character)'),
      description: describe(
        `${character.role}. ${withPeriod(firstSentence(character.bio))}`,
        'From the Weeks on Fire cast.',
      ),
    }),
  );

  return [
    ...buildPublicRoutes(repoRoot),
    ...views,
    ...songs,
    ...episodes,
    ...scenes,
    ...cartoons,
    ...sequences,
    ...suggestions,
    ...characters,
  ];
}
