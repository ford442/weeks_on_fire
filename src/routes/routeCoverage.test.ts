/// <reference types="node" />
// The route table reads content/ from disk, so this test needs Node types the app config lacks.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { routeFile } from '../../scripts/emit-route-html';
import {
  loadCartoons,
  loadCharacters,
  loadCutaways,
  loadEpisodes,
  loadSceneBoards,
  loadSequences,
  loadSongs,
} from '../../scripts/content-index/load';
import { buildRouteTable } from '../../scripts/content-index/route-table';
import { albums } from '../public/albums';

import { appRoutes } from './appRoutes';

import type { RouteObject } from 'react-router-dom';

/**
 * GitHub Pages has no rewrites: a URL the router serves but the build never wrote answers 404
 * (see scripts/emit-route-html.ts). This walks the router's own route objects and fails when a
 * routable URL has no emitted page and no entry in `exempt`.
 */

const repoRoot = join(import.meta.dirname, '../..');
const distDir = join(repoRoot, 'dist');
const table = buildRouteTable(repoRoot);

/** Router patterns that are deliberately not pages, each with the reason. */
const exempt: Record<string, string> = {
  '*': 'catch-all: redirects to the home or the hub, never a page of its own',
  '/index.html': 'the shell itself (dist/index.html), already served with a 200',
  '/show/sequences/:id/edit':
    'desktop graph editor: a tool with local drafts, not a crawlable page',
  '/show/health': 'edit-mode-only local report viewer; not a crawlable or emitted page',
};

/** Where each `:id` comes from. A new parameterised route must be added here (or exempted). */
const ids = (records: { id: string }[]) => records.map((record) => record.id);
const idSources: Record<string, string[]> = {
  '/listen/:id': ids(loadSongs(repoRoot)),
  '/albums/:id': albums.map((album) => album.id),
  '/show/songs/:id': ids(loadSongs(repoRoot)),
  '/show/scenes/:id': ids(loadSceneBoards(repoRoot)),
  '/show/suggestions/:id': ids(loadCutaways(repoRoot)),
  '/show/cartoons/:id': ids(loadCartoons(repoRoot)),
  '/show/sequences/:id': ids(loadSequences(repoRoot)),
  '/show/characters/:id': ids(loadCharacters(repoRoot)),
  '/show/episodes/:id': ids(loadEpisodes(repoRoot)),
};

/** Every full path pattern in a route tree: `/show/songs/:id`, `/`, `*`. */
function patterns(routes: RouteObject[], parent = ''): string[] {
  return routes.flatMap((route) => {
    const own = route.path ?? '';
    const full = own.startsWith('/')
      ? own
      : own === '*'
        ? '*'
        : `${parent.replace(/\/$/, '')}/${own}`;
    const here = own === '' ? parent : full;
    const children = route.children ? patterns(route.children, here) : [];
    // A pathless wrapper or layout is not a URL; an index route is its parent's URL.
    return route.path !== undefined || route.index ? [here, ...children] : children;
  });
}

const routerPatterns = [...new Set(patterns(appRoutes))].map((pattern) =>
  pattern === '/' ? pattern : pattern.replace(/\/$/, ''),
);

const tablePaths = new Set(table.map((route) => route.path));
const withSlash = (path: string) => (path.endsWith('/') ? path : `${path}/`);

describe('router ↔ emitted pages', () => {
  it.skipIf(!existsSync(distDir))('emits the pages supported by the built base', () => {
    const shell = readFileSync(join(distDir, 'index.html'), 'utf8');
    const script = /<script\b[^>]*\bsrc="([^"]+)"/i.exec(shell)?.[1];
    expect(script, 'The built shell must contain a module script').toBeDefined();
    expect(script, 'The built script must use an absolute or relative base').toMatch(/^(\/|\.\/)/);
    const absoluteBase = script!.startsWith('/');
    // Relative builds intentionally emit only the shell and crew page; nested routes use the SPA.
    const expected = absoluteBase
      ? table
      : table.filter((route) => route.shell || route.path === '/show/crew/');
    const missing = expected
      .filter((route) => !existsSync(routeFile(distDir, route.path)))
      .map((route) => route.path);
    expect(missing, `Missing emitted route HTML: ${missing.join(', ')}`).toEqual([]);
    if (!absoluteBase) {
      const unexpected = table
        .filter((route) => !expected.includes(route) && existsSync(routeFile(distDir, route.path)))
        .map((route) => route.path);
      expect(unexpected, `Unexpected relative-base route HTML: ${unexpected.join(', ')}`).toEqual(
        [],
      );
    }
  });

  it('finds the routes it is meant to check', () => {
    expect(routerPatterns).toEqual(
      expect.arrayContaining(['/', '/listen', '/listen/:id', '/show', '/show/songs/:id']),
    );
  });

  it('has a page for every routable URL, or an explicit exemption', () => {
    const missing: string[] = [];
    for (const pattern of routerPatterns) {
      if (pattern in exempt) continue;
      if (!pattern.includes(':')) {
        if (!tablePaths.has(withSlash(pattern))) missing.push(pattern);
        continue;
      }
      const source = idSources[pattern];
      if (!source) {
        missing.push(`${pattern} (no id source: add one to idSources, or exempt it)`);
        continue;
      }
      for (const id of source) {
        if (!tablePaths.has(withSlash(pattern.replace(':id', id)))) {
          missing.push(pattern.replace(':id', id));
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('writes no page for a URL the router does not serve', () => {
    const regexes = routerPatterns
      .filter((pattern) => pattern !== '*' && pattern !== '/index.html')
      .map((pattern) => new RegExp(`^${pattern.replace(/:[^/]+/g, '[^/]+')}/?$`));
    const orphans = table
      .map((route) => route.path)
      .filter((path) => !regexes.some((regex) => regex.test(path)));
    expect(orphans).toEqual([]);
  });

  it('keeps every exemption pointed at a real route', () => {
    for (const pattern of Object.keys(exempt)) expect(routerPatterns).toContain(pattern);
  });

  it('includes the home page and each public page', () => {
    for (const path of [
      '/',
      '/listen/',
      '/albums/',
      '/lace-waterfall/',
      '/recipes/',
      '/interview/',
      '/errands/',
    ]) {
      expect(tablePaths, path).toContain(path);
    }
  });
});
