# Catalog map (`/show/map`)

The catalog graph — every record with a page and every typed link between them
(`src/data/generated/catalog-graph.ts`, see `content/README.md` → Linking records) — drawn as one
picture. It answers the writer-room questions the "Appears in" strips cannot: who carries the show,
which episodes are thin, what a promoted cartoon spawned, what nothing links to yet.

## Reading it

- **Fill colour** = kind (episode, character, suggestion, song, scene, 3D sequence, cartoon, still).
- **Ring** = production status, in the hub's status-badge hue (`productionStatusMeta[status].color`).
  Cartoons map their lane onto the pipeline: seed and sketched → suggested, ready-to-generate →
  ready-to-generate, promoted → approved. Episodes, characters and 3D sequences have no stage, so no
  ring. Rings fade out when a disc is only a few pixels across, so the kinds read when zoomed out.
- **Size** = links (distinct linked records, either direction): radius `6 + 3·√degree` world units.
- **The bench** = the outer ring: records with no link yet, grouped by kind and sorted by title.

## Using it

Everything is in the query string, so any view is a link:

| Param      | Meaning                                                        |
| ---------- | -------------------------------------------------------------- |
| `view`     | `list` for the text view (default: the map)                    |
| `kind`     | comma list of kinds to keep (`song,cutaway`)                   |
| `status`   | one production status                                          |
| `episode`  | an Episode Bible id: records linked to that episode            |
| `until`    | `YYYY-MM-DD`: the catalog as of that day (time scrubber)       |
| `q`        | search (the hub's MiniSearch index, loaded on the first query) |
| `node`     | selected record key, `<type>:<id>`                             |
| `renderer` | `2d` forces the Canvas 2D fallback                             |

Filtered-out records stay as faint ghosts; records added after the scrubber's day are not drawn
at all (records without an `added` date — episodes, characters, scenes — are always there). Play
walks the scrubber forward a day at a time.

Pointer: hover to light a record and its links, click to select (side panel: card, summary, links,
"Open page"), drag to pan, wheel or pinch to zoom. Keyboard on the focused map: arrows pan, `+`/`-`
zoom, `0` fits, `Escape` lets go. The **List** view is the same data as text (kind → record → what
it links to), under the same filters; it is the accessible way through the map, not an extra.

## How it is built

**Layout (codegen).** `scripts/content-index/catalog-map.ts` lays the graph out at build time and
`npm run codegen` writes `src/data/generated/catalog-map.ts` (position, degree, status, `added`,
linked episodes per node, in `catalogGraph.nodes` order). Each connected component gets a force
layout (pairwise repulsion weighted by degree, springs along links, gravity, then an overlap pass);
components are packed disc by disc along a spiral, largest in the middle; the bench rings go
outside. It is deterministic: every node starts from a hash of its key, nodes are processed in key
order, only `+ - * /` and `Math.sqrt` touch coordinates (the rings use a Taylor-series `sinCos`
because `Math.sin` may differ between engines), and coordinates are rounded to 0.1.
`codegen:check` fails when the committed layout is not the one the content produces, and
`catalog-map.test.ts` snapshots a fixture layout and re-derives the committed one.

Adding a record moves the picture a little (its component relaxes again); that is expected. Change
the constants in `catalog-map.ts` and the snapshot test asks you to look before you accept.

**Drawing (runtime).** `src/components/CatalogMap.tsx` (view, filters, URL state, search) and
`src/components/catalogMap/` (canvas, panel, list, scrubber) over the pure modules in
`src/lib/catalogMap/` (model, camera, filters, emphasis, picking). The canvas runs on the shared
`canvasStage`, so it pauses offscreen and in a hidden tab and follows the DPR cap; its loop runs
only while something eases (hover, a fly-to, the scrubber), so a still map costs nothing.

- WebGL (`render/webgl.ts`): two instanced draw calls a frame — discs as quads with a
  signed-distance fill and ring, links as quads stretched between discs — through the shared
  `src/lib/webgl` context, program and instancing helpers (WebGL2, or WebGL1 with
  `ANGLE_instanced_arrays`). GLSL ES 1.00.
- Canvas 2D (`render/canvas2d.ts`): the same picture, used without WebGL or instancing, or with
  `?renderer=2d`. The wrapper's `data-renderer` says which one ran.
- Labels are drawn on a 2D overlay canvas: the focused record and its links, search hits, the
  eight busiest records always, and others once their disc is big enough, never overlapping.

Under `prefers-reduced-motion` nothing eases: highlights, fly-tos and the scrubber jump.

**Checks.** `e2e/catalog-map.spec.ts` (real GL, every PR) clicks a disc at its computed screen
position on both renderers. `e2e/catalog-map.perf.ts` (in `npm run test:perf`) drives a zoom and a
hover every frame for 240 frames on software GL at 1280×720 and fails if the median interval is
over 17.5 ms or the p95 over 25 ms.

**OG card.** `public/og-catalog-map.webp` is a still drawn from the generated layout (1200×630). It
is not regenerated by codegen; redraw it when the picture has changed a lot.
