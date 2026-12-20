import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { syncOutputs } from './output';
import { BRAND, routeUrl } from './route-table';
import { SITE_BASE } from './views';

import type { EpisodeRecord } from './schemas';

/**
 * The crawler-visible front page. `index.html` keeps its hand-written `<head>`, but the JSON-LD and
 * the static `#root` body (what a crawler without JavaScript reads before React mounts) sit between
 * codegen markers and are rewritten from `content/` and `songs/`, so the song and episode lists
 * cannot drift. `npm run codegen:check` fails when they have.
 */
export interface FrontPageSong {
  id: string;
  title: string;
  genre: string;
  subgenre?: string;
}

const MARKER = (region: string, edge: 'start' | 'end') =>
  `<!-- codegen:front-page:${region}:${edge} (do not edit; npm run codegen) -->`;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** `</script>` inside a JSON-LD string would end the element early. */
function jsonForScript(value: unknown, indent: string): string {
  return JSON.stringify(value, null, 2)
    .replace(/</g, '\\u003c')
    .split('\n')
    .map((line) => `${indent}${line}`)
    .join('\n');
}

export function renderJsonLd(episodes: EpisodeRecord[]): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'TVSeries',
    name: BRAND,
    alternateName: 'weeks_on_fire',
    description:
      'A short-film series blending musical cutaways (Minimax Music) with AI-generated visuals (Grok Imagine / xAI). Open production hub with scene prompts, screenplays, and a visual archive.',
    url: `${SITE_BASE}/`,
    image: `${SITE_BASE}/og-image.webp`,
    genre: ['Short film', 'Science fiction', 'Musical', 'Experimental'],
    inLanguage: 'en',
    isAccessibleForFree: true,
    creator: { '@type': 'Person', name: 'ford442', url: 'https://github.com/ford442' },
    productionCompany: { '@type': 'Organization', name: BRAND },
    sameAs: ['https://github.com/ford442/weeks_on_fire'],
    numberOfEpisodes: episodes.length,
    hasPart: episodes.map((episode) => ({
      '@type': 'TVEpisode',
      name: episode.title,
      episodeNumber: episode.number,
      description: episode.logline,
      url: routeUrl(`/show/episodes/${episode.id}`),
    })),
  };
  return `    <script type="application/ld+json">\n${jsonForScript(data, '      ')}\n    </script>`;
}

export function renderBody(songs: FrontPageSong[], episodes: EpisodeRecord[]): string {
  const link = (path: string, text: string) =>
    `<a href="${escapeHtml(routeUrl(path))}">${escapeHtml(text)}</a>`;
  const episodeItems = episodes
    .map(
      (episode) =>
        `            <li>${link(`/show/episodes/${episode.id}`, `Episode ${episode.number}: ${episode.title}`)} — ${escapeHtml(episode.logline)}</li>`,
    )
    .join('\n');
  const songItems = songs
    .map(
      (song) =>
        `            <li>${link(`/listen/${song.id}`, song.title)} — ${escapeHtml(song.subgenre ?? song.genre)}</li>`,
    )
    .join('\n');
  return `      <header>
        <h1>${BRAND}</h1>
        <p>
          AI-generated short film series — Grok Imagine stills, scene prompts,
          screenplays, and Minimax Music cues. Open source production hub.
        </p>
        <nav aria-label="Site sections">
          <ul>
            <li>${link('/listen', 'Listen')}</li>
            <li>${link('/show', 'Production hub')}</li>
            <li>${link('/show/episodes', 'Episodes')}</li>
            <li>${link('/show/songs', 'Songs')}</li>
            <li>${link('/show/archive', 'Visual Archive')}</li>
            <li>${link('/show/sequences', '3D Sequences')}</li>
            <li>${link('/show/crew', 'Crew')}</li>
          </ul>
        </nav>
      </header>

      <main>
        <section aria-labelledby="about-heading">
          <h2 id="about-heading">About the series</h2>
          <p>
            ${BRAND} is a personal short-film series that blends musical
            cutaways with tracks from Minimax Music and visuals generated with
            Grok Imagine (xAI). This site is the live production hub: visual
            archive, soundtrack browser, scene timeline, and crew notes.
          </p>
        </section>

        <section aria-labelledby="episodes-heading">
          <h2 id="episodes-heading">Episodes (${episodes.length})</h2>
          <ul>
${episodeItems}
          </ul>
        </section>

        <section aria-labelledby="songs-heading">
          <h2 id="songs-heading">Songs (${songs.length})</h2>
          <ul>
${songItems}
          </ul>
        </section>
      </main>

      <footer>
        <p>
          Made with Grok Imagine ·
          <a href="https://github.com/ford442/weeks_on_fire">Source on GitHub</a> ·
          <a href="./llms.txt">llms.txt</a>
        </p>
      </footer>`;
}

function replaceRegion(html: string, region: string, contents: string): string {
  const start = MARKER(region, 'start');
  const end = MARKER(region, 'end');
  const from = html.indexOf(start);
  const to = html.indexOf(end);
  if (from < 0 || to < from) {
    throw new Error(`front-page: index.html has no ${region} codegen markers`);
  }
  const lineStart = html.lastIndexOf('\n', to) + 1;
  return `${html.slice(0, from + start.length)}\n${contents}\n${html.slice(lineStart)}`;
}

export function renderFrontPage(
  html: string,
  songs: FrontPageSong[],
  episodes: EpisodeRecord[],
): string {
  const sortedSongs = [...songs].sort((a, b) => a.title.localeCompare(b.title, 'en'));
  const sortedEpisodes = [...episodes].sort((a, b) => a.number - b.number);
  const withJsonLd = replaceRegion(html, 'jsonld', renderJsonLd(sortedEpisodes));
  return replaceRegion(withJsonLd, 'body', renderBody(sortedSongs, sortedEpisodes));
}

export function syncFrontPage(
  repoRoot: string,
  songs: FrontPageSong[],
  episodes: EpisodeRecord[],
  check: boolean,
): void {
  const html = readFileSync(join(repoRoot, 'index.html'), 'utf8');
  syncOutputs(
    repoRoot,
    { 'index.html': renderFrontPage(html, songs, episodes) },
    {
      check,
      label: 'index.html front page',
      fixHint: 'Run npm run codegen and commit the changes.',
    },
  );
}
