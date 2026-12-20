import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BadgeCheck,
  BookOpen,
  Box,
  Clapperboard,
  Clock,
  Film,
  Flame,
  HeartPulse,
  Info,
  Music2,
  Network,
  PenLine,
  UserCircle,
  Search,
  Tv,
  Users,
  Video as VideoIcon,
} from 'lucide-react';

import { prefetchView } from '../routes/lazyViews';
import { pathnameToView, viewPaths } from '../routes/paths';
import { rememberedViewLocation, rememberViewLocation } from '../routes/viewSearch';
import { useEditMode } from '../hooks/useEditMode';

const SiteSearch = lazy(() => import('./SiteSearch'));

export type SiteView =
  | 'overview'
  | 'finalized'
  | 'gallery'
  | 'video'
  | 'timeline'
  | 'songs'
  | 'scenes'
  | 'suggestions'
  | 'cartoons'
  | 'sequences'
  | 'characters'
  | 'episodes'
  | 'crew'
  | 'map'
  | 'health'
  | 'search';

const viewMeta: Record<SiteView, { title: string; description: string; icon: typeof Film }> = {
  overview: {
    title: 'About the show',
    description:
      'What Weeks on Fire is, who is in it, and what just landed — start here, then browse the archive, songs, and episodes.',
    icon: Info,
  },
  finalized: {
    title: 'Finalized',
    description:
      'Every song, still and video marked Approved or Final, in one place — the finished work.',
    icon: BadgeCheck,
  },
  gallery: {
    title: 'Visual archive',
    description:
      'Production stills and test ideas — scene, test, and character lanes with copy-ready Grok prompts. Cutaway and gag ideas live in Suggestions.',
    icon: Film,
  },
  video: {
    title: 'Video',
    description:
      'Every generated clip and slideshow in one place — scene slideshows, Timeline clips, archive clips and cutaway takes, each with its production status.',
    icon: VideoIcon,
  },
  timeline: {
    title: 'Production timeline',
    description:
      'Track scene creation, prompt evolution, media links, and status. Export JSON to commit production history.',
    icon: Clock,
  },
  songs: {
    title: 'Songs',
    description:
      'Browse the series soundtrack — Minimax style prompts, lyrics, episode ties, and copy-ready generation notes.',
    icon: Music2,
  },
  scenes: {
    title: 'Scenes',
    description:
      'Scenes with a page of their own — pitch, prompt locks, sequence, keyframe board and finished video. Daisy Bell is the first; every scene uses the same template.',
    icon: Clapperboard,
  },
  suggestions: {
    title: 'Program schedule',
    description:
      'Channel 12½ as a program guide: cutaways, gags, idents and fake sponsors in time slots, with what is on now. Open any slot for its timed segments and copyable prompts; List is the flat catalog.',
    icon: Tv,
  },
  cartoons: {
    title: 'Cartoon ideas',
    description:
      'Short cartoon seeds from agents — premise, still, optional Grok prompt. Promote winners to Suggestions.',
    icon: PenLine,
  },
  sequences: {
    title: '3D sequences',
    description:
      'Playable in-hub 3D video sequences — lattices, still-life, cel errands, chrome, porch walks, and a fast-motion kick pack. Ten seconds to two minutes.',
    icon: Box,
  },
  characters: {
    title: 'Character bible',
    description:
      'Recurring cast and lawn-ensemble roles — including Qing Rao (清饶), the crystal-skull keeper on the Episode 03 Monster Mash lawn.',
    icon: UserCircle,
  },
  episodes: {
    title: 'Episode bible',
    description:
      'Loglines, status, and in-app synopses for every episode — read-only home for scripts and scene breakdowns. Timeline stays the editor.',
    icon: BookOpen,
  },
  crew: {
    title: 'Crew',
    description:
      'Meet the fictional writer, producer, director, and crew behind Weeks on Fire — bios, quotes, and series credits.',
    icon: Users,
  },
  map: {
    title: 'Catalog map',
    description:
      'Every record and every link at once: who carries the show, which episodes are thin, what a promoted cartoon spawned. Scrub the timeline to watch it grow; List has the same map as text.',
    icon: Network,
  },
  health: {
    title: 'Catalog health',
    description:
      'Review a local catalog-health report artifact. Reports are generated in your checkout and are never published with the site.',
    icon: HeartPulse,
  },
  search: {
    title: 'Search',
    description:
      'Every catalog at once — songs, cutaways, scenes, stills, episodes, characters, cartoons, 3D sequences and crew — by title, tag, summary or cast.',
    icon: Search,
  },
};

const tabs: Array<{ view: SiteView; label: string }> = [
  { view: 'overview', label: 'Overview' },
  { view: 'finalized', label: 'Finalized' },
  { view: 'gallery', label: 'Visual archive' },
  { view: 'video', label: 'Video' },
  { view: 'timeline', label: 'Timeline' },
  { view: 'songs', label: 'Songs' },
  { view: 'scenes', label: 'Scenes' },
  { view: 'suggestions', label: 'Suggestions' },
  { view: 'cartoons', label: 'Cartoons' },
  { view: 'sequences', label: '3D sequences' },
  { view: 'characters', label: 'Characters' },
  { view: 'episodes', label: 'Episodes' },
  { view: 'crew', label: 'Crew' },
  { view: 'map', label: 'Map' },
  { view: 'health', label: 'Catalog health' },
];

export default function SiteHeader() {
  const { pathname, search } = useLocation();
  const editMode = useEditMode();
  const matchedView = pathnameToView(pathname);
  const view = matchedView === 'health' && !editMode ? 'overview' : matchedView;
  const meta = viewMeta[view];
  const TitleIcon = meta.icon;
  const [searchOpen, setSearchOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    rememberViewLocation(view, pathname, search);
  }, [view, pathname, search]);

  useEffect(() => {
    document.title = `${meta.title} · Weeks on Fire`;
  }, [meta.title]);

  // The tab strip scrolls sideways: bring the current tab into view so a deep link to a late tab
  // (Suggestions, Episodes) does not open with its own tab off-screen on a phone.
  useEffect(() => {
    const current = navRef.current?.querySelector('[aria-current="page"]');
    if (current instanceof HTMLElement && typeof current.scrollIntoView === 'function') {
      current.scrollIntoView({ inline: 'center', block: 'nearest' });
    }
  }, [view]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable === true;
      if (
        (event.key === 'k' && (event.metaKey || event.ctrlKey)) ||
        (event.key === '/' && !typing)
      ) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="border-b border-zinc-800 bg-[radial-gradient(circle_at_top_left,_rgba(234,88,12,0.12),_transparent_40%),linear-gradient(135deg,_#121212_0%,_#090909_58%,_#1b1010_100%)]">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 pt-3">
          <Link
            to="/show"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md text-sm font-semibold text-orange-200 transition hover:text-orange-100 focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            <Flame size={16} aria-hidden="true" />
            Weeks on Fire
          </Link>
          <span className="rounded border border-zinc-700 px-1.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
            Crew hub
          </span>
          <Link
            to="/"
            className="text-sm text-zinc-400 underline-offset-2 transition hover:text-white hover:underline focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            Public site →
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            onMouseEnter={() => void import('./SiteSearch')}
            onFocus={() => void import('./SiteSearch')}
            className="ml-auto inline-flex h-9 items-center gap-2 rounded-md border border-zinc-700 bg-black/40 px-3 text-sm text-zinc-300 transition hover:border-zinc-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-orange-300 sm:w-64"
          >
            <Search size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Search the hub…</span>
            <span className="sr-only sm:hidden">Search the hub</span>
            <kbd className="ml-auto hidden rounded border border-zinc-700 px-1.5 text-xs text-zinc-400 sm:inline">
              /
            </kbd>
          </button>
        </div>

        <nav
          ref={navRef}
          aria-label="Site sections"
          className="-mx-4 mt-2 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
        >
          <ul className="flex w-max gap-1 pb-2">
            {tabs
              .filter((tab) => tab.view !== 'health' || editMode)
              .map((tab) => (
                <li key={tab.view}>
                  <TabLink
                    view={tab.view}
                    active={tab.view === view}
                    to={
                      tab.view === view
                        ? pathname + search
                        : rememberedViewLocation(tab.view, viewPaths[tab.view])
                    }
                  >
                    {tab.label}
                  </TabLink>
                </li>
              ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-1 border-t border-zinc-800/80 py-4 sm:flex-row sm:items-baseline sm:gap-4">
          <h1 className="inline-flex shrink-0 items-center gap-2.5 text-2xl font-semibold leading-tight text-white sm:text-3xl">
            <TitleIcon size={24} className="text-orange-300" aria-hidden="true" />
            {meta.title}
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-zinc-300 sm:text-base">
            {meta.description}
          </p>
        </div>
      </div>

      {searchOpen && (
        <Suspense fallback={null}>
          <SiteSearch onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
    </header>
  );
}

const tabIcons: Record<SiteView, typeof Film> = {
  overview: Info,
  finalized: BadgeCheck,
  gallery: Film,
  video: VideoIcon,
  timeline: Clock,
  songs: Music2,
  scenes: Clapperboard,
  suggestions: Tv,
  cartoons: PenLine,
  sequences: Box,
  characters: UserCircle,
  episodes: BookOpen,
  crew: Users,
  map: Network,
  health: HeartPulse,
  search: Search,
};

interface TabLinkProps {
  view: SiteView;
  active: boolean;
  /** Where the visitor left this tab: path, selection, and filters. */
  to: string;
  children: string;
}

function TabLink({ view, active, to, children }: TabLinkProps) {
  const Icon = tabIcons[view];

  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      onMouseEnter={() => prefetchView(view)}
      onFocus={() => prefetchView(view)}
      onTouchStart={() => prefetchView(view)}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-orange-300 ${
        active
          ? 'bg-orange-700 text-white shadow-sm shadow-orange-900/40'
          : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
      }`}
    >
      <Icon size={16} aria-hidden="true" />
      {children}
    </Link>
  );
}
