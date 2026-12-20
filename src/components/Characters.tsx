import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ExternalLink, Search, UserCircle } from 'lucide-react';

import { seriesCharacters, type SeriesCharacter } from '../data/characters';
import { personaForCharacter } from '../data/personalities';
import { firstCatalogItem } from '../lib/catalog';
import { transitionFrom } from '../lib/viewTransition';
import { useUrlParam } from '../hooks/useUrlState';
import { viewPaths } from '../routes/paths';

import NeuroPersonaPanel from './NeuroPersonaPanel';
import RelatedLinks from './RelatedLinks';
import Still from './Still';

const REPO_BASE = 'https://github.com/ford442/weeks_on_fire';

/** Order follows the cluster table in characters/bible/relationship-map.md. */
const CLUSTER_ORDER = [
  'The Two',
  'The building pair',
  'The Ep3 ensemble',
  'The HOA',
  'EyeWash Station',
  'Animals & bots',
  'The mountain',
  'Free radicals',
] as const;

const UNCLUSTERED = 'Other cast';

/** characters/bible/README.md#status-legend */
const BIBLE_STATUS_META: Record<string, { label: string; className: string }> = {
  concept: {
    label: 'Concept',
    className: 'border-zinc-700 bg-zinc-900 text-zinc-400',
  },
  active: {
    label: 'Active',
    className: 'border-sky-500/40 bg-sky-500/10 text-sky-300',
  },
  recurring: {
    label: 'Recurring',
    className: 'border-orange-500/40 bg-orange-500/10 text-orange-300',
  },
  retired: {
    label: 'Retired',
    className: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  },
};

function BibleStatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  const meta = BIBLE_STATUS_META[status];
  if (!meta) return null;

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

function BibleSheetLink({ path }: { path?: string }) {
  if (!path) return null;

  return (
    <a
      href={`${REPO_BASE}/blob/main/${path}`}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 text-sm text-zinc-300 transition hover:text-orange-300"
    >
      <ExternalLink size={13} aria-hidden="true" />
      View character bible sheet
    </a>
  );
}

function groupByCluster(characters: SeriesCharacter[]): Array<[string, SeriesCharacter[]]> {
  const groups = new Map<string, SeriesCharacter[]>();
  for (const character of characters) {
    const key = character.cluster ?? UNCLUSTERED;
    const group = groups.get(key);
    if (group) group.push(character);
    else groups.set(key, [character]);
  }

  const ordered: Array<[string, SeriesCharacter[]]> = [];
  for (const cluster of CLUSTER_ORDER) {
    const group = groups.get(cluster);
    if (group) ordered.push([cluster, group]);
  }
  const uncategorized = groups.get(UNCLUSTERED);
  if (uncategorized) ordered.push([UNCLUSTERED, uncategorized]);
  return ordered;
}

export default function Characters() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();
  // The profile follows the URL (`/show/characters/:id`), so a character can be linked to.
  const match = id ? seriesCharacters.find((character) => character.id === id) : undefined;
  const selected = match ?? firstCatalogItem(seriesCharacters, 'characters');
  const [query, setQuery] = useUrlParam('q', '');

  useEffect(() => {
    if (id && !match) void navigate(viewPaths.characters, { replace: true });
  }, [id, match, navigate]);

  const setSelected = (character: SeriesCharacter) => {
    void navigate({ pathname: `${viewPaths.characters}/${character.id}`, search });
  };

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return seriesCharacters;

    return seriesCharacters.filter((character) =>
      [
        character.name,
        character.nameNote ?? '',
        character.role,
        character.bio,
        character.episodes.join(' '),
        character.traits.join(' '),
        character.props.join(' '),
        character.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [query]);

  return (
    <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:px-8">
      <div className="space-y-5">
        <div className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-4">
          <div className="flex items-start gap-3">
            <UserCircle className="mt-0.5 shrink-0 text-orange-300" size={18} aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-zinc-200">Series character bible</p>
              <p className="mt-1 text-sm leading-6 text-zinc-400">
                Recurring cast, lawn-ensemble roles, and running gag figures. Search by name — e.g.{' '}
                <strong className="font-medium text-zinc-300">Qing Rao</strong> for the Chinese
                crystal-skull keeper on the Episode 03 Monster Mash lawn.
              </p>
            </div>
          </div>
        </div>

        <label className="relative block">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            size={16}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search characters…"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-400 focus:border-orange-500/50 focus:outline-none focus:ring-2 focus:ring-orange-300/30"
          />
        </label>

        <div className="space-y-8">
          {groupByCluster(filtered).map(([cluster, members]) => (
            <div key={cluster}>
              <h2 className="mb-3 text-sm font-semibold text-zinc-400">{cluster}</h2>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {members.map((character) => {
                  const isActive = selected.id === character.id;

                  return (
                    <article
                      key={character.id}
                      className={`overflow-hidden rounded-lg border bg-zinc-950 transition hover:-translate-y-0.5 ${
                        isActive
                          ? 'border-orange-500/70 ring-1 ring-orange-500/40'
                          : 'border-zinc-800 hover:border-orange-500/70'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={(event) =>
                          transitionFrom(
                            event.currentTarget.querySelector('img'),
                            'character-still',
                            () => setSelected(character),
                          )
                        }
                        className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-300"
                      >
                        {character.imageUrl ? (
                          <div className="aspect-[4/5] w-full overflow-hidden bg-zinc-900">
                            <Still
                              src={character.imageUrl}
                              picture={character.imagePicture}
                              sizes="(min-width: 1024px) 25vw, 50vw"
                              alt={`${character.name} — ${character.role}`}
                              className="h-full w-full object-cover object-top"
                              loading="lazy"
                            />
                          </div>
                        ) : (
                          <div className="flex aspect-[4/5] w-full items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950">
                            <UserCircle className="text-zinc-700" size={48} aria-hidden="true" />
                          </div>
                        )}
                        <div className="p-5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-orange-300">
                              {character.episodes[0] ?? character.role}
                            </p>
                            <BibleStatusBadge status={character.bibleStatus} />
                          </div>
                          <h2 className="mt-2 text-2xl font-semibold leading-tight text-white">
                            {character.name}
                            {character.nameNote ? (
                              <span className="mt-1 block text-base font-normal text-zinc-400">
                                {character.nameNote}
                              </span>
                            ) : null}
                          </h2>
                          <p className="mt-2 text-sm text-zinc-400">{character.role}</p>
                          <p className="mt-4 line-clamp-3 text-sm leading-6 text-zinc-300">
                            {character.bio}
                          </p>
                        </div>
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-8 text-center text-sm text-zinc-400">
            No characters match “{query}”.
          </p>
        ) : null}
      </div>

      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-zinc-400">
          <UserCircle size={17} aria-hidden="true" />
          Character profile
        </div>
        <CharacterDetail character={selected} />
      </aside>
    </section>
  );
}

function CharacterDetail({ character }: { character: SeriesCharacter }) {
  const persona = personaForCharacter(character.id);

  return (
    <div className="space-y-5 rounded-lg border border-zinc-800 bg-zinc-950 p-5">
      {character.imageUrl ? (
        <div className="aspect-[3/4] w-full overflow-hidden rounded-md bg-zinc-900">
          <Still
            src={character.imageUrl}
            picture={character.imagePicture}
            sizes="(min-width: 1024px) 480px, 100vw"
            alt={`${character.name} — ${character.role}`}
            data-vt-target="character-still"
            className="h-full w-full object-cover object-top"
          />
        </div>
      ) : null}

      <div>
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-orange-300">{character.role}</p>
          {character.bibleStatus ? (
            <span className="shrink-0 whitespace-nowrap">
              <BibleStatusBadge status={character.bibleStatus} />
            </span>
          ) : null}
        </div>
        <h2 className="mt-2 text-3xl font-semibold leading-tight text-white">{character.name}</h2>
        {character.nameNote ? (
          <p className="mt-2 text-sm text-zinc-400">{character.nameNote}</p>
        ) : null}
        {character.bibleSheet ? (
          <p className="mt-2">
            <BibleSheetLink path={character.bibleSheet} />
          </p>
        ) : null}
      </div>

      <div>
        <p className="text-sm font-semibold text-zinc-400">Bio</p>
        <p className="mt-2 text-sm leading-7 text-zinc-300">{character.bio}</p>
      </div>

      <RelatedLinks
        type="character"
        id={character.id}
        throughSongs
        emptyText={`Nothing links to ${character.name} yet. Add "${character.id}" to the characterIds of a cutaway, scene or sequence, then run codegen.`}
      />

      <div>
        <p className="text-sm font-semibold text-zinc-400">Episodes</p>
        <ul className="mt-2 space-y-2">
          {character.episodes.map((episode) => (
            <li
              key={episode}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300"
            >
              {episode}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <p className="text-sm font-semibold text-zinc-400">Traits</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {character.traits.map((trait) => (
            <span
              key={trait}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300"
            >
              {trait}
            </span>
          ))}
        </div>
      </div>

      {persona ? <NeuroPersonaPanel persona={persona} /> : null}

      <div>
        <p className="text-sm font-semibold text-zinc-400">Props</p>
        <ul className="mt-2 space-y-2">
          {character.props.map((prop) => (
            <li
              key={prop}
              className="rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-300"
            >
              {prop}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-2">
        {character.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-orange-500/20 bg-orange-500/5 px-2 py-1 text-xs text-orange-200"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
