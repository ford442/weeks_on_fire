/**
 * The public site's music projects (`/albums/:id`). No imports: the build-time route table
 * (scripts/content-index/route-table.ts) reads this file too, so it cannot pull in the song catalog.
 */
export const albums = [
  {
    id: 'lace-waterfall',
    title: 'Lace Waterfall',
    artist: 'Lace Waterfall',
    description: 'Rock and metal from Lillith and Rubella, the fictional band from the show.',
  },
  {
    id: 'night-side',
    title: 'Night Side',
    artist: 'Nova Chen',
    description: 'Instrumental techno, house, and trance for late-night listening.',
  },
] as const;
