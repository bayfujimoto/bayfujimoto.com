# Decisions

This file records confirmed decisions, provisional decisions, open questions, and deferred choices for the archive project.

Its purpose is to prevent drift, repetition, and silent contradictions over time.

---

## Status key

- confirmed: decided and should guide current work
- provisional: current default, but may change later
- open: unresolved and should be revisited
- deferred: intentionally postponed until a later phase

---

## Confirmed decisions

### Homepage: a flat composition (2026-12-13)
Status: confirmed

The homepage is a flat composition of the desk's documents, laid out by hand on a design canvas and recorded in `src/content/home-layout.json` (a 1440 × 900 desktop screen scaled to the window; a 390-wide phone column that scrolls). Each sheet is painted by `paper.js` into a 2D canvas. There is no WebGL on the homepage; Three.js loads only with a card that shows a turning model.

- Clusters are series; documents are subcollections. A document opens its subcollection's grid.
- The series level is the homepage with that cluster in focus (the others dim). The fan (the lifted bundle) and the text-list series sheet are removed. The breadcrumb keeps its four levels, and its root is still "desk".
- The intro beside the composition is the Guide's intro. The three accumulation documents are fixed records, as laid out.
- The admin's Desk layout editor is removed, with no replacement for now; the layout is edited in the JSON file.
- A hover hint overlay explaining the homepage is planned separately.
- The 3D papers desk it replaces is kept, unchanged, on the `desk-3d` branch.
- No loading screen (removed 2026-12-13 at Bay's ask): the page opens straight onto the dark ground and the documents paint in as they load.
- Public-site cursor (2026-12-13): the admin's square/crosshair cursor, on fine pointers only, in one of two cream shades chosen by the luminance beneath it (#eee6d2 on dark, #1a1914 on light; at least 4:1 contrast) (`src/app/cursor.js`).

Why: the 3D desk read as disorderly, with no hierarchy, and was slow to load (3.3 s to lift the loading screen, measured live). Supersedes "Desk realism" and the desk-object interaction below where they conflict.

### Project identity
- status: confirmed
- decision: The site is a personal archive, not a conventional portfolio.
- reason: The project is structured around records, artifacts, documents, logs, and material traces rather than simplified personal-brand sections.

### Core structure
- status: confirmed
- decision: The archive is organized as collection > series > subcollection > item.
- reason: Archival hierarchy is foundational to the concept and keeps the project legible as it grows.

### Top-level structure
- status: confirmed
- decision: The site has six top-level objects: Guide (meta item), plus five series (Identity, Labor, Consumption, Creation, Accumulation).
- reason: These categories define how material enters or leaves a life and provide the main navigational structure. Guide separates self-referential content (finding aid, sitemap, philosophy) from archival content, signaling the distinction through visual treatment.
- note: Series renamed from Work to Labor (confirmed decision below).

### Series naming: Work → Labor
- status: confirmed
- decision: The Work series is renamed to Labor.
- reason: "Labor" emphasizes effort, process, and human work over portfolio output. More consistent with the archive's tone and voice.
- date: 2026-04-17

### Labor structure (flat, no subcollections)
- status: confirmed
- decision: Labor uses a flat browse model with no subcollections, similar to Accumulation. Items are filtered by `context` metadata field (academic, professional, personal).
- reason: The prior subcollection split (projects + artifacts) was context-based and fragile. Flat + metadata filtering is more durable and aligns with the Accumulation model.
- url_pattern: `/labor/all/`, `/labor/academic/`, `/labor/professional/`, `/labor/personal/`
- date: 2026-04-17

### Labor context filter removed from UI
- status: confirmed
- decision: No context filter UI is exposed in the labor browse view. Browse is flat and chronological. The `/labor/academic/`, `/labor/professional/`, `/labor/personal/` URL routes remain in the router for future use but no navigation element exposes them.
- reason: With 2–3 items per year, filtering adds no navigational value. A flat chronological list is sufficient and less cluttered.
- date: 2026-05-03

### Labor item view: horizontal scroll panels
- status: confirmed
- decision: Clicking a labor item opens a full-bleed horizontal scroll view (not the standard centered modal). Panel order: (1) Three.js object panel, (2) thesis text panel, (3) image panels with caption below. Title and metadata remain in the bottom-right layer-meta overlay, not inside the scroll container.
- reason: Labor items are projects with multiple assets and a thesis. The horizontal scroll panel structure is consistent with the browse strip and the bio-document container pattern, while giving each asset sufficient space.
- date: 2026-05-03

### Labor item view: caption style
- status: confirmed
- decision: Image captions sit below the image inside the same panel, separated by a 0.5px border-top hairline. Monospace, small, dim.
- reason: Always visible, no interaction required, consistent panel structure.
- date: 2026-05-03

### Labor item view: image panel sizing
- status: confirmed
- decision: Image panel width is computed from the `dimensions` field ("WxH" in pixels) against the container height (75vh). Formula: `panelWidth = (W / H) * containerHeightPx`. Minimum 140px. `object-fit: contain`, left-aligned within the panel.
- reason: Preserves aspect ratio without cropping. Left-alignment is appropriate for architectural drawings which typically have content at a predictable edge.
- date: 2026-05-03

### Labor item view: 3D object
- status: confirmed
- decision: Each labor item may have a `model` field (bare GLB filename). The Three.js object panel renders the GLB via an isolated WebGLRenderer with OrbitControls. If `model` is absent or fails to load, a BoxGeometry fallback renders automatically. Models live at `public/models/labor/` locally.
- reason: The object panel should show the physical artifact from the box. BoxGeometry fallback ensures the panel always renders something meaningful during development.
- date: 2026-05-03

### Typography: serif-primary with Commit Mono for IDs
- status: confirmed
- decision: EB Garamond is the default typeface across the public site. Commit Mono (self-hosted woff2) is reserved for archive ID strings and code elements only (.overlay-id and equivalents). Admin interface retains monospace.
- reason: Serif-primary reinforces the archival, document-like character of the site. Monospace IDs distinguish machine-readable identifiers from prose-like metadata and navigation.
- date: 2026-04-19

### Homepage concept
- status: confirmed
- decision: The homepage is a sparse desk with five primary objects.
- reason: The desk is the framing device and highest-level orientation layer.

### Progressive disclosure
- status: confirmed
- decision: The site reveals complexity in layers: desk, category interior, record system, item inspection.
- reason: The archive should not ask users to understand everything at once.

### Strongest material zones
- status: confirmed
- decision: Material metaphor should be strongest on the homepage and in item inspection.
- reason: Mid-level browse systems need clarity more than simulation.

### Writing tone
- status: confirmed
- decision: Writing should avoid startup language and generic portfolio copy.
- reason: The archive should feel specific, careful, and archival rather than promotional.

### End-state interaction
- status: confirmed
- decision: The long-term goal includes selective 3D or pseudo-3D objects and Resident Evil–influenced item inspection.
- reason: Object attention and inspection intensity are central references, but should remain selective and non-horror-themed.

### Growth model
- status: confirmed
- decision: The archive must support ongoing growth over time.
- reason: This is a living archive, not a one-time project launch.

### Admin workflow
- status: confirmed
- decision: The project should include an admin-facing add-item interface.
- reason: Routine archive maintenance should not require constant manual repository editing.

### Single-scene navigation model
- status: confirmed
- decision: The entire experience — desk, category interior, browse, and item inspection — exists in one continuous spatial scene. There is no page navigation at any layer.
- reason: Everything should feel like it exists in the same physical space. Page transitions would break the spatial continuity that the desk-object-splitting interaction depends on.

### Desk object interaction
- status: confirmed
- decision: Clicking a desk object causes it to lift toward the camera and split into its subcollection parts (e.g., papers separating from a clipboard stack). Subcollections emerge physically from the object.
- reason: The split reveals the internal structure of the series without leaving the scene. It is the spatial equivalent of opening a container.

### URL and history model
- status: confirmed
- decision: The History API (`pushState`) updates the URL at each layer transition. Back/forward and deep links work. No page reloads.
- reason: Spatial continuity requires no page navigation, but browser history and deep linking must still work. `pushState` gives both.
  - `/` — desk
  - `/work/` — Work series open
  - `/work/projects/` — Projects subcollection open
  - `/work/projects/?item=PROJ-001` — item inspection

### Rendering model
- status: confirmed
- decision: A persistent full-screen WebGL canvas (Three.js) sits as the base layer. HTML panels fade in/out on top of the canvas as the user navigates deeper. All content — browse lists, metadata, labels — lives in the HTML overlay, not in the canvas. The canvas is visual only.
- reason: Screen readers and keyboard users must be able to access all content. 3D is a progressive enhancement. The HTML overlay is the accessible source of truth.

### Item inspection delivery
- status: confirmed
- decision: Item inspection uses a modal overlay, not a routed page.
- reason: Everything should feel like it exists in the same physical space. The browse view behind dims and blurs heavily. Deep-linking is preserved via URL query param (e.g. `/accumulation/ephemera/?item=EPH-2025-041`).

### Default item inspection: catalog card
- status: confirmed
- decision: The default item inspection view is a catalog card — ruled label/value fields beside a calibrated plate (standard field 325 mm, scales attached to the inside of the top and left edges with ticks pointing inward, reproduction inset at the scale origin at true proportion). The card is the terminal view: the old centered "full view" was removed. Magnification lives in the plate foot — an "overturn" text button for recto/verso plus a zoom slider (pinch on the plate drives the same value). Zooming shrinks the visible field span and redraws the plate: the reproduction enlarges from the top-left origin (clipped to the box) and the scales relabel to the new span, so the calibration stays truthful at every zoom. The scales sit on the inside of the top and left box edges (which are the container borders), ticks pointing inward, numbers on the inner side of the ticks. Biography, CV, and labor keep their custom inspection views. The `inspection:` frontmatter field remains the hook for per-record overrides later.
- reason: The card asserts that the item is an entry in a system — material evidence over narrative — and the constant field makes physical scale comparable across the whole archive. Chosen after a seven-variant mockup comparison; see `docs/catalog-card-analysis.md`.
- notes:
  - Scale annotations are relational ("field 325 mm", "reduced 1:2", "enlarged 5:1") — never "1:1", because a screen millimetre is not a millimetre.
  - Field labels use the site's own vocabulary, not borrowed typkort terms.
  - Unrecorded fields are suppressed, never faked: no dimensions → plain image cell without scales; no reproduction → fields-only card with a "no reproduction" line.
  - Non-published status renders as a faint stamp on the card rather than a field row.
- date: 2026-06-12

### Folded matter — closed and open states
- status: confirmed
- decision: Folded ephemera (brochures, fold-out guides, folded maps) carry a second state on the catalog card. The record keeps one canonical size: `dimensions` remains the closed W x H (grid relative scale, default plate); `dimensions_open` is the measured unfolded size. Two asset roles, `inside` and `outside`, hold the open faces; `front` / `back` stay the closed recto / verso and the thumbnail stays the closed recto. The plate foot gains `unfold` / `fold` beside the overturn control, renamed `flip` on every card; flip turns the object within a state, unfold switches states (landing on the inside; folding lands on the recto). Folded records show no recto/verso text in the foot — two buttons and the zoom slider must share one line — so the state is carried by the buttons' accessible names. The plate's field ratio is computed from the larger state and held for both, so folding and unfolding changes the object's extent on the plate at one scale — never a shrink on unfolding. Zoom is kept across the switch; pan resets. No fold animation: faces swap as flip does. The grid is unchanged (objects as filed). A record is folded when it carries an open-state scan — no `fold` field: the fold family (half, tri, accordion) is not a mechanism, and when worth recording it goes in `extent` in the archivist's words.
- reason: `rendering-strategy.md` prescribes alternate states over physics for folded documents; a per-state ratio would contradict the plate's true-proportion claim; the grid compares objects as they lie in the flat file.
- notes:
  - The open size is typed, never derived (a tri-fold's tucked panel is cut narrower than 3 × closed).
  - An open state without `dimensions_open` draws the unlabelled scale grid ("open size not recorded") — the existing honest state for no measurement claim.
  - The admin-only `contraption` states model was not reused: it is never rendered on the site and has no per-state dimensions.
  - Plan of record: `docs/brochure-fold-states-plan.md`.
- date: 2026-09-03

### Item card field schema: spine + typed slots
- status: confirmed
- decision: The catalog card's fields are defined by a single declarative schema keyed by `item_type` (`src/shared/field-schema.js`), imported by both the admin form and `renderCard`, replacing the prior union-list-with-suppression. The card is a fixed spine — accession (`id`, shown as "ID", + `item_type`), `title`, responsibility (creator), `date` — followed by up to three type-specific slots, then physical (`extent` + `dimensions`), note, and riders (`related_ids`, `tags`). Status renders as a stamp, not a row. Scope is the card-using series (Consumption, Creation, Accumulation); Labor and Identity keep their custom views.
- sub-decisions:
  - Creator defaults to the archive subject for Creation types and is suppressed when it equals the subject, shown only on exception (collaborator, commission, found object). Authorship is asserted once on the Creation series sheet (rule of non-repetition).
  - `source` is split: Consumption's "where seen" becomes `seen_via`; `source` is reserved for Accumulation provenance. Carried out as an isolated data migration over the YAML records.
  - `extent` is a literal field (count of physical pieces), decoupled from the plate's recto/verso `1/1` view control; `extent > 1` signals a file-level record.
  - Ephemera shows `place` and `event` together in one split row; `source` (provenance) follows.
  - Every editable field carries an `example` string rendered as the admin input's placeholder.
  - Card-visible fields are limited to spine + slots + note + riders + tags; all other metadata stays record-only.
- reason: The field set was implicit and triplicated across `type-fields.js`, `renderCard`, and `content-model.md`, and had already drifted (`rating` displayed but uneditable; `place`/`dimensions` editable only for ephemera yet printed for any type). A single source of truth makes the card concise and comparable and prevents future drift. Extends the "Default item inspection: catalog card" decision (2026-06-12).
- open: music slot 2; book slot 2; whether `rating` stays a slot or becomes record-only; whether `note` records get a plate; the description-control ("described by / on") line. Tracked in `docs/field-schema.md`.
- reference: `docs/field-schema.md`, `src/shared/field-schema.js`
- date: 2026-06-13

### Catalog card typography: register by provenance
- status: confirmed
- decision: On the catalog card, typographic register encodes provenance. Monospace (Commit Mono) is the default for the record's data — system codes (`id`, `type`), transcribed/given facts (creator names, `date`, `year`, `dimensions`, `extent`), and all discrete catalog tokens (`seen_via`, `origin`, `place`, `event`, etc., plus `tags` and see-also references). Serif (EB Garamond) is reserved for the archivist's voice: the `context_note` and titles the archivist devised (Creation and Accumulation records). Consumption titles, being transcribed work titles, are monospace. `rating` is a hybrid — a serif score with a monospace ` / 5` scale.
- reason: Register encodes the transcribed-vs-authored distinction that cataloguing already marks (DACS brackets devised titles; the Leiden Conventions separate the document from editorial supply). It dovetails with the creator self-default — the same self-vs-other axis that suppresses the creator row makes a Creation title serif. Bringhurst reads monospace as the register of the document, supporting mono as the record's voice.
- scope: the catalog card only. Elsewhere (browse, biography, CV, labor, guide) serif stays primary; this extends, not replaces, "Typography: serif-primary with Commit Mono for IDs" (2026-04-19).
- implementation: `cell()` marks slot tokens mono; `renderCard` applies serif to the note and devised titles; `titleIsGiven()` drives the title register via a per-type `titleGiven` flag; rating is special-cased (serif score + mono scale). CSS: `.item-card__title--mono`, `.item-card__note p`, `.item-card__rider`.
- reference: `docs/field-schema.md` (Typographic register), `src/shared/field-schema.js`, `src/app/panels.js`, `src/styles/main.css`
- date: 2026-06-13

### Desk realism
- status: confirmed
- decision: The homepage desk is a literal scene with wood texture and desk lighting. It should feel like a real physical surface.
- reason: The desk is the primary framing device and should carry genuine material weight, not be an abstracted background treatment.

### Responsive desk layouts (rearrange on the surface)
- status: confirmed
- decision: The homepage desk objects are rearranged on the desk surface per viewport regime, defined as placement maps in `scene.js` (`LAYOUTS`). Only each object's position on the surface (x = left/right, z = near/far depth) changes between regimes; its size and resting height on the desk are identical everywhere, and the camera is left untouched. Three regimes by viewport width: `wide` (>1024px) is the original landscape composition; `square` (600–1024px) clusters the objects inward for near-square tablets; `vertical` (<600px) arranges them into a single column down the desk for portrait phones. Objects re-arrange on resize when a breakpoint is crossed (e.g. phone rotation) without reloading models.
- reason: The original positions were tuned for a landscape laptop, so the left/right-spread objects fell off the sides of a portrait phone. The camera sits nearly top-down, so shuffling an object to a different spot on the surface changes neither its apparent size nor its distance from the desk — the objects keep laying on the desk exactly as composed, just relocated. (Two earlier attempts were wrong: one shrank the objects via per-object scale multipliers, the other zoomed the camera out instead of moving anything; both changed how the objects read. The kept approach moves position only, no scaling, no camera change.)
- note: The DOM `.desk-objects` grid remains the accessible navigation source of truth (hidden, feeds the skip menu); the 3D layer is visual. The square and vertical coordinates are tuned by eye and need an on-device pass — large objects (especially the identity dossier) may need their column spacing nudged to avoid overlap.
- date: 2026-06-29

### Category interior container metaphors
- status: confirmed
- decision: Each series interior uses its object metaphor as a physical container. Subcollections appear as pages, tabs, or sections within that container rather than as tile grids. Series without subcollections use flat browse with view-based filtering.
- reason: Preserves the material logic of the archive through the browse layers, not just on the desk and in inspection.
  - Identity: dossier packet (subcollections: biography, cv, contact)
  - Labor: open binder or folio (flat browse, filtered by context)
  - Consumption: open ledger with edge tabs per subcollection (films, books, music, coffee, games)
  - Creation: open sketchbook or tray (sketches, photos, prototypes, videos, notes)
  - Accumulation: open flat file or drawer (flat browse)

### Consumption subcollections (updated)
- status: confirmed
- decision: Consumption subcollections are films, books, music, coffee, and games.
- reason: Expands log coverage and removes inflated "influences" category (better as a metadata filter).
- note: UI labels can read "film log", "reading log" etc.; keys are bare plurals.
- date: 2026-04-17

### Creation subcollections (updated)
- status: confirmed
- decision: Creation subcollections are sketches, photos, prototypes, videos, and notes.
- reason: Organized by material type, not by project context. "Projects" belongs in Labor, not Creation. Adds "notes" for textual and sketch ideas.
- date: 2026-04-17

### Accumulation browse model
- status: confirmed
- decision: Accumulation uses a single flat ephemera browse with no subcollection tabs. The `ephemera` key is the only subcollection. All item subtypes (tickets, receipts, brochures, documents, handouts) share the ephemera record model, distinguished by `item_type`.
- reason: The ephemera/documents distinction was weak — "handouts" appeared in both definitions and `documents` was always empty. A flat browse grouped by year, event, place, or type serves the content better.
- deferred: Grouping/sort UI (year · constellation · place · type) is deferred to Phase 7. (Event-based grouping is subsumed by Constellations, 2026-08-22.)

### Admin shell architecture: three-pane TUI
- status: confirmed
- decision: The admin interface is a single-page three-pane shell modeled on a vim-style database client. `[e] Explorer` (collapsible tree of the archive) sits on the left; `[r] Record` (edit form / empty state / new-item wizard) on the top-right; `[l] Log` (pending changes + commit button + session history) on the bottom-right. Each pane has a notched `[letter] Name` label and a draggable gutter between it and its neighbors; sizes persist to localStorage. The shell sits inside a centered window on a tray-grey backdrop.
- reason: A single-pane routed admin (Dashboard / Browse / New / Edit) felt unnatural for an archive that grows over time. Tree + record + log fits the editorial loop (browse → open → review pending → commit) better than a sequence of routed views, and keeps every layer visible at once. The model mirrors a TUI database client (see docs/tui.gif for the visual reference).
- reference: docs/admin-tui-overhaul.md
- date: 2026-05-12

### Admin interaction model: vim modality (desktop)
- status: confirmed
- decision: Desktop admin uses vim-style modal interaction. Four modes — normal (keyboard shortcuts), insert (a text input has focus, keys flow to it), command (`:` opens an inline command bar in the status row), filter (`/` opens an in-pane filter at the top of the focused pane). Auto-transitions: focusing any editable input flips NORMAL → INSERT; blurring returns to NORMAL. The keymap legend at the bottom of the window is contextual on (mode, focused pane).
- reason: Keyboard-first navigation suits an archive that grows over time. A consistent mode model makes the legend self-documenting (it lists the bindings that are live for the current state). Auto-INSERT on focus avoids requiring explicit `i` before typing.
- date: 2026-05-12

### Admin palette: cool-grey body with Solarized accents
- status: confirmed
- decision: The admin uses a cool-grey body (`#d5d8db`) with Solarized accent colors used semantically — green for ok/added, red for error/deleted, violet for in-flight, yellow for pending edits, orange for filter matches. Blue is reserved for the `-- NORMAL --` mode chip only. Foreground inversion: `--fg` (vibrant ink `#1f2226`) is the focus/active text color; default body text sits at `--fg-muted` medium charcoal.
- reason: The earlier amber-on-black terminal aesthetic was distinct from the public site but limited semantic vocabulary. A neutral grey + Solarized palette gives the admin its own identity while supporting four-plus semantic states (pending / saving / saved / error / matched). The vibrant-ink-as-focus pattern matches the gif's "active text = same hue, brighter version of default" idiom, inverted for light theme.
- date: 2026-05-12

### Admin mobile model: bottom tabstrip, no vim
- status: confirmed
- decision: At ≤700px the three-pane shell collapses to a single visible pane controlled by an iOS-style bottom tabstrip (`[e Explorer] [r Record] [l Log]`). Vim modality strictly disables — `modes.js` short-circuits all four handlers (keydown, focusin, focusout, mousedown) via a media-query check. The mode chip, clock, and keymap legend hide; the status row collapses to its state text only. Native form focus and tap interactions carry the entire mobile model. Opening an item from the Explorer auto-switches the active tab to Record.
- reason: Vim-style keyboard interaction doesn't translate to phones. The bottom-tab pattern is familiar and the form fields keep the 16px input minimum to suppress iOS zoom-on-focus.
- date: 2026-05-12

### Constellations: cross-series grouping (Phase 1 — field, registry, flat route)
- status: confirmed
- decision: The cross-series lists concept (`docs/cross-series-lists.md`) is named **Constellations** and enters the archive metadata-first, ahead of any desk object. Item records carry an optional `constellations` field — an **array** of constellation slugs — preserving the many-to-many direction (one record, several contexts; no item is moved or duplicated out of its series). Each constellation is defined once by a **registry record** at `src/content/constellations/<slug>.md` (title, slug, date or date range, optional short note); `build-data.js` resolves item references against the registry and warns on unresolved slugs.
- sub-decisions:
  - **Scope:** all record types except Identity (biography, cv, contact) may carry the field.
  - **`event` is replaced.** Genuine groupings among existing `event` values (e.g. `atxsf road trip`, `Lassen Volcanic NP Roadtrip`) migrate to constellations; stray source-context values (e.g. `Film screening`) reclassify into `source` / `context_note`. The field is removed from the schema.
  - **Tags stay separate.** In practice tags are occasion descriptors (venue, companions, format) — properties of an item, not contexts it belongs to. No migration; the two coexist.
  - **Browse now:** a flat public route `/constellations/<slug>/` renders each constellation as a cross-series, chronological browse using the same contact-sheet grid as the Accumulation subcollection view. This subsumes the deferred Accumulation event-filter idea (`/accumulation/sxsw-2026/`, Phase 7).
  - **Card display:** constellations print on the catalog card as **their own rider row** near tags — never a split row, uniform across all card-using types. Each value is **clickable**, navigating to `/constellations/<slug>/`. Ephemera's slot 1 becomes `place` alone (the former place + event split row is retired with the field). Register: monospace (index/navigation token), like tags and see-also.
  - **Admin intake:** the constellation input on any item form autocompletes against the registry, with an inline "create new constellation" path when no match exists (title → suggested slug → registry file added to pending changes alongside the item). See `docs/admin-interface.md`.
  - **Slugs:** year-first kebab-case for dated constellations (`2026-atx-sf`, `2024-paralympics`); thematic, undated constellations omit the year.
- deferred to the meta-object phase: curation (authored member order, per-item captions), the desk object and its name-register, placement near the Guide. The field gives exhaustive, derived membership now; the curated layer arrives later on top of it, not instead of it.
- reason: Preserves provenance-based arrangement (respect des fonds) while adding the lateral access layer archival practice locates in description rather than arrangement — the finding aid's subject index given a data model (Peter Scott's series system: many-to-many links between records and contexts). Field-first sequencing gets the plumbing and the migration done before the object metaphor is designed.
- reference: `docs/cross-series-lists.md`, `docs/content-model.md`, `docs/field-schema.md`, `docs/information-architecture.md`, `docs/admin-interface.md`
- date: 2026-08-22

### Accumulation URL model
- status: confirmed
- decision: Accumulation uses a view-based second URL segment rather than a subcollection key.
  - `/accumulation/all/` — unfiltered browse (default)
  - `/accumulation/sxsw-2026/` — filtered by event slug (superseded: the event field and this filter idea are subsumed by Constellations — see "Constellations: cross-series grouping", 2026-08-22; the view segment remains available for future grouping/sort views)
  - `/accumulation/all/?item=EPH-2025-001` — item inspection, unfiltered context
  - `/accumulation/sxsw-2026/?item=EPH-2025-001` — item inspection, filter context preserved
- reason: `/accumulation/ephemera/` exposes the internal data key rather than describing a view. The view segment will later carry the active filter/group, making URLs semantically meaningful and shareable. Back from a filter view goes to `/accumulation/all/`.
- note: This is Accumulation-specific. All other series keep `/series/subcollection/`. The `subcollection` state field stays `"ephemera"` as the data key; `view` is a separate state field for the URL segment.

---

### Photo entries — display treatment
- status: confirmed
- decision: Photo reproductions are always shown in their entirety, with padding — never cropped. In the browse grid, every photo record renders as a pile of prints in its cell (a single-photo record is a pile of one: slightly rotated, whole photo visible; multi-photo records show the cover print over rotated sheet edges). In the inspection card, multi-photo records use a contact strip under the plate: the plate shows the selected exposure whole, and each exposure appears in its entirety in the strip.
- reason: Chosen from the photo-entry layout studies (mockups/photo-entries/, rev 3). The pile reads physically at a glance without breaking the grid's rhythm; the strip keeps the whole set visible while the catalog card stays unchanged.
- date: 2026-09-01

---

### Labor items — catalog-card inspection
- status: confirmed
- decision: The bespoke labor item view (horizontal panel scroll, 3D model scene, per-image width_vw) is retired. Labor items open in the standard catalog card: subitems render as the record's gallery (whole-image plate, contact strip, prev/next stepping), the thesis renders as the card's prose row (labelled "thesis"), and context/role/organization render as typed rows via the shared field schema. The admin's labor editor is unchanged; `model` and `width_vw` are still stored but no longer displayed.
- reason: One inspection grammar across the archive; the photo/gallery card treatment covers what the bespoke view did, with less machinery.
- date: 2026-09-02

---

### The papers desk (the desk is one open folder)

- decision: The homepage desk is **one open folder holding five bundles of documents clipped together**, one bundle per series, in place of the five containers (dossier, box, sphere, stamp-and-paper, bundle). The papers are the fonds; the things that are not paper — the Guide's key, an amber block, the stamp, and the clips — are the only objects, and they stand on the paper. Each bundle holds **one document per subcollection**, typeset from the archive (the CV, the timetable, the calling card, the log) or a real scan at true size (Accumulation, from each record's `dimensions`; a scan still on the red scanning ground never reaches the desk). Clicking a bundle lifts its documents into a row across the screen — a column on a phone — and the fan is the series layer at the series address; a document opens its browse; a flat series opens its grid directly. The folder and papers are a DOM layer between the wood and an objects canvas; the phone has its own portrait composition and the objects keep their size relative to the papers. Implemented 2026-09-07 in `src/app/desk-alt.js` / `src/styles/desk-alt.css`; the five-container desk is kept on the `original-desk-objects` branch. Plan and history: `docs/desk-papers-plan.md`; the earlier container essay `docs/desk-objects.md` stands as the record of what it replaced.
- reason: It realises the interaction model's founding sentence — an object lifts toward the camera and splits into its subcollection parts — literally; it gives the desk and the inspection card one grammar (recto, verso, reproduction, caption); it makes the key's difference categorical rather than positional; and, in a bundle of real ephemera, the desk shows the archive's own contents.
- open: the Guide's frames still describe the five containers and their models — to be rewritten for the bundles; the clips are CC-BY models (blacksheeptal, risteralline, rxf10240) and the site owes a credit line; the key's lift-and-turn is not yet wired into this desk; the amber block is a placeholder and its purpose unresolved.

### The desk in the scene, with two lights

- decision: The desk is rendered entirely in WebGL (`src/app/desk-scene.js`): the wooden desk with its own materials, the folder, every document as a plane whose texture is drawn from a spec (`src/app/desk-docs.js` → `src/app/paper.js`), and the objects and clips — one scene, real shadows. It has **two modes**, switched with the **Space key** on the desk (only there; only that key). **Light** is the overhead lamp as the desk has always been lit — a warm spot above the desk leaning toward the pointer. **Dark** is a handheld flashlight held low on an arc at the near edge, on the cursor's side, aimed at the point under the cursor, with a cookie on the spot, a volumetric cone, dust through the room lit by the beam, bloom on the hotspot, grain over the frame, and a blue-black palette for the layers above (`src/styles/desk-dark.css`, `[data-mode="dark"]`). The mode follows the system colour scheme on arrival. Going dark, the overhead goes out, a beat of darkness, then the flashlight stutters on; coming back, the flashlight clicks off, a beat, and the lamp flickers back. Reduced motion switches at once. Implemented 2026-09-07; the DOM papers desk (`desk-alt.js`) and the earlier look switch (`look.js`) are retired; `/home-alt` and `/home-metal` resolve to `/`.
- reason: Bay's realism pass on the flashlight (a real light print, dust through the whole room, a real surface for the beam to rake across, no lag) could not be met with papers in the DOM, so the papers moved into the scene; and once they were there, the lamp lit them better than the DOM overlay ever had. Two lights on one desk is cheaper and truer than two desks. Space alone as the switch is Bay's call (no tap or screen-reader path yet — see open).
- open: a tap-reachable switch for phones and a labelled control for screen readers; the fan's in-hand lighting is a flat rig rather than the desk's light; the Guide's frames still describe the five containers.

### Guide — inspection card of desk objects
- status: confirmed
- decision: The Guide opens as a catalog card in the photo card's grammar (`buildCardWrap`, Guide mode), not as a prose box. Its frames are the six desk objects in strip order — the key first, then identity, labor, consumption, creation, accumulation — each a still in the contact strip and, on the plate, the object's own 3D model (a trackball: drag to turn it freely in any direction, no pole and no fixed up; it holds still until touched — no idle rotation; the still stands in when WebGL is unavailable). The fields column is rebuilt per frame: `object` (what sits on the desk) and `type` (`meta` / `series`), `title`, `container` (printed only where it differs from the object), `holds`, `extent` (published record and subcollection counts), `model` (the GLB filename), and a `note`. The key frame's note is the intro (the body of `src/content/guide.md`); each object's note is its `description` from the file's front matter (`objects.<key>.description`), edited in the admin's Guide form. Each frame describes the series its object **opens** — the box frame is Accumulation and the bundle frame Labor, following `DESK_CLICK_REMAP` — so the Guide tells the truth about what clicking does. Frames are addressable at `/guide/<key>/` (the bare `/guide/` is the key); stepping replaces rather than pushes history, so Back leaves the Guide in one step. The card does not link onward to the series — the Guide describes the desk; the desk is where you open things. Thumbnails are pre-rendered by `scripts/render-desk-thumbnails.js` to `public/thumbnails/desk/<key>.png` and committed with the code. The six model filenames and the click remap now live in one shared table, `src/shared/desk-objects.js`, used by the scene, the card, the build, and the scripts.
- reason: The Guide is the finding aid; it should describe the objects a visitor actually sees on the desk, in the archive's one inspection grammar (see "Labor items — catalog-card inspection"), rather than in a separate prose treatment. The plate carries the object because the object is the thing being described; the plate is presentational, not calibrated, and the scale note says so. Plan: `docs/guide-inspection-card-plan.md`.
- date: 2026-09-05

---

### CV — inspection card with a timeline plate
- status: confirmed
- decision: The CV opens as one catalog card whose contact strip holds every `cv-entry` record, most recent first (`sort_date` order, all categories together), replacing the grouped document box. The plate is the calibrated plate with a **year scale** in place of millimetres (`src/app/timeline-plate.js`): time runs up the plate, every entry is a bar in its category's column (employment, education, … in a fixed order; overlapping bars step into lanes), the selected entry is lit and named by its mark, open-ended spans run dashed to a `now` rule drawn from the client clock, and clicking a bar steps the card. No zoom, no pan. Strip cells are typographic **tiles** — a short `mark` over the years — since these records have nothing to photograph; `mark` is an optional record field (authored on the six entries: LDO, Rice, RSAP, SHoP, Weiss, Rice) derived from the organization when absent (`deriveMark`, `field-schema.js`), and the build writes the resolved marks and the set's year range beside the items (`cv.marks`, `cv.range`). The fields column is rebuilt per frame and avoids repeating itself: `ID · type`, title, organization only where it is not already the title, role, category, and one `date` row carrying the recorded range with the derived duration appended (`Sept 2023 – June 2024 · 9 mo`; open spans `· ongoing`), then the note and riders. Entries are addressable at `/identity/cv/?item=<id>` — the archive's existing item address, so `related_ids` from anywhere land on a frame; the bare `/identity/cv/` is the most recent entry; stepping replaces history. Built on a generalised **frames mode** of `buildCardWrap` (`ctx.frames`: fields, plate, tile, onFrame) that the Guide now uses as well — no third inspection view.
- reason: The CV was the last records-backed surface outside the one inspection grammar. With nothing to scan, the honest thing for the plate to measure is time, in the plate's own dress. One card rather than a grid of cards because six spans of time attached to names are one document, legible only against each other; the grid-and-card-per-entry study (`mockups/cv-entries/02`) remains the promotion path if the CV outgrows a strip. Plan: `docs/cv-inspection-card-plan.md`; studies: `mockups/cv-entries/`.
- date: 2026-09-05

---

### Contact — one record, a calling card on the plate
- status: confirmed
- decision: Contact is **one record** (`CONTACT-2026-001`, title `Contact`) with a `channels` list — the three one-channel records are folded into it — and opens directly from the Identity sheet in the standard catalog card; `/identity/contact/` and `/identity/contact/?item=<id>` are the same sheet. The plate is the ordinary calibrated mm plate carrying a **calling card at true scale** (89 × 51 mm, `dimensions` on the record): when the record has no scan, the card is typeset from it (`src/app/calling-card.js` — `name`, `role_line`, the channels — an inline SVG drawn in millimetres, handed to `buildPlate` as the reproduction, so fit zoom, pan and the ratio note work unchanged); when a scan is recorded (`assets.front`, optionally `back`), the scan takes the plate and the typeset card is never shown. The verso is blank, so the typeset card has no flip. Every channel is a row in the fields column whose value is a **live link** — `mailto:` for an address, the profile URL for the handles the archive uses (`channelHref`, `field-schema.js`), authored `href` winning — and the values are links on the card itself. `extent` autofills `N channels`. No brand marks or icons: channels are named in words. The three-cell browse grid and its `contact` special case are retired; the admin contact form gains `name`, `role_line`, `dimensions` and the asset group for a scan.
- reason: The generic card showed a contact's ID, type and title and nothing else — `channels` was outside the field schema, so the address and handles were never rendered. A contact is the one record with a natural physical form, so the plate needs no new machinery: the card the archivist would hand a visitor, at its real size, on the plate that already measures things. One record rather than a frame per channel because three channels are one address-book entry, not three objects, and a strip of three sits half empty (`mockups/contact/02`, `03` kept as studies). Plan: `docs/contact-inspection-card-plan.md`.
- date: 2026-09-05

### Biography — a homed constellation of memorable items
- status: confirmed
- decision: The biography stops being a prose record. It is a **constellation** — a registry record at `src/content/constellations/biography.md` whose members are the archive's favorite or memorable items, joined from any series through the ordinary `constellations` chip field — and it is **homed** in the Identity dossier: its address stays `/identity/biography/` (breadcrumb desk / Identity / biography; `/constellations/biography/` redirects there), the view is the constellation grid as it stands (contact-sheet grid, year-grouped, newest first — no time spine, no authored order), and in a constellation grid every record keeps its own subcollection's treatment (photo pile, padded cover, disc, true-relative ephemera) and a **film shows its poster** — the object among objects; the ribbon alone stays backdrops (`scripts/enrich-film-posters.js` fills posters the CSV ingest never recorded, backdrop standing in as a still until then) — and the one-paragraph description moves out of the document and into the **layer-meta as the registry's note**, under the title and date (`overlay-subtitle--note`), where every constellation's voice already sits. Member cards do **not** print `biography` in their constellations rider row — the biography is reached through the dossier, not from its members (`CONSTELLATION_HOMES` in `src/app/router.js` declares the home; `homedConstellationSlug` resolves an address to its registry slug). The `biography` record type, its two BIO records, its template, and its admin form (`short_bio` / `long_bio`, roles, location, links) are retired; the Identity sheet counts the constellation's members for the subcollection.
- reason: A reader infers a life better from material evidence than from self-description (`docs/biography-format-options.md` set the premise; this takes the shortest of its paths, the existing constellation grid, rather than the time spine, and defers curation to the meta-object phase with every other constellation). One mechanism for membership — the registry — rather than an ordered `path` on the record, so the admin's chip field and the build's derived membership work unchanged. Homed rather than a plain constellation because the biography belongs to the dossier's three documents, and a token reading "Biography" on a ticket's card would say less than it seems to.
- date: 2026-09-05

### Games — the cover set into the platform's box
- status: confirmed
- decision: A game record is shown as the **physical edition it was met as**: the cover asset is bare key art, and at upload the admin sets it into the box template of the `platform` it was played on (`src/shared/game-box.js` — nine cases: Switch 2, Switch, PS3, Wii U, Wii, GameCube, 3DS, DS, Steam; DS / DS Lite / DSi share the DS case; Steam is an invented case for anything played on a computer, digital console purchases still get the console's box). The composite is **baked as a derivative** (transparent PNG in `cutouts/`, display and thumbnail from it, `?v=` token `bx<template>-<hash>`), the raw art stays the master, and `scripts/rebuild-game-boxes.js` re-derives every box from the same manifest with sharp when a template changes. `platform` becomes a **controlled vocabulary** because it chooses the case; `esrb` (North American rating letter, no descriptors, official icons in `public/game-boxes/esrb/`) fills the case's slot; `cover_fit` records a zoom/offset nudge when cover-fill is wrong. Boxes open like a book, so the front faces are asymmetrical — the hinge side has no edge and the art runs to it; no edge is invented there. Front face only. A SteamGridDB title search in the admin (Netlify proxy, key server-side) supplies key art; developer, year and rating stay hand-entered. On the site a box asset takes the cut-out chain (the case's corners are the silhouette); the boxed-edition CSS rounding remains only for pre-template retail scans.
- reason: Retailer images are inconsistent and often absent for older games, so a consistent look has to be produced rather than found; rendering at upload (not at view time) keeps the site a reader of derivatives like every other cut-out, and keeping the art raw keeps the boxes rebuildable. Templates and ESRB icons are Bay's files; the code owns geometry and compositing only. Mockups: `mockups/game-boxes/`.
- date: 2026-09-11

### Games on the desk — a cartridge, not a save slip
- status: confirmed
- decision: The document standing for **games** in the consumption bundle is a **Switch 2 cartridge at true size** (21 x 31 x 3.4 mm at the desk's `PX_PER_MM`), replacing the save slip that described a game rather than resembling one. It is a **3D object**, not a sheet: its silhouette is geometry — a rounded rectangle extruded to the card's thickness (`cardGeometry()` in `desk-scene.js`, reached by `object: "card"` on a document) — so it takes the lamp along its edges, casts the shadow of a solid, and rises into the fan as a card among papers. Its face is composed the way a game box is (see "Games — the cover set into the platform's box"): the most recent game's **bare key art** cover-fitted into the label window of Bay's cartridge template (`public/desk/switch2-cartridge.webp`, a template with the label cut out), the shell over it, and the record's **accession number overprinted on the serial strip** in place of the printed `LB-XXXXX-XXX-0`. A document may now be `bare` (no stock, no grain — it is moulded, not made of paper), may ask for `fit: "cover"` on an image layer, and may ask for more texels with `texScale`. The label art comes from a new desk-sized derivative, `display/<base>-art-desk.webp`, cropped to the window and written by `scripts/publish-desk-assets.js --art`, with the master as fallback.
- reason: Every other document in the bundle is the thing itself — the log is a log, the receipt a receipt, the sleeve a sleeve — and only games was a description of one. A cartridge is small enough to read as an object among sheets at its true size, and the template Bay drew carries a label window, so the object can say *which* game without a word of text. Making it solid rather than flat costs one geometry function and removes the alpha-masking the flat version would have needed.
- amendment (same day): a card drawn at desk size and a card magnified into the fan want different thicknesses, because the sheets beside it in the fan are planes and it is the only solid among them. `handDepth` on a document eases its depth alone down as it rises and back as it lands; the desk keeps the real 3.4 mm.
- consequence: The games sheet in the opened consumption fan is now a small card — measured at 55 x 81 px on a desktop and 20 x 28 px on a phone, under the 44 px touch floor, so **fan buttons now grow their hit area to 44 px** while the drawn sheet and the one-scale rule stay as they are. That fixes the identity bundle's biography slip at the same time.
- date: 2026-09-11

### Music on the desk — a compact disc
- status: confirmed
- decision: The document standing for **music** in the consumption bundle is a **compact disc at true size** — 120 mm across, a 15 mm spindle, 1.2 mm thick — replacing the record sleeve with a drawn vinyl peeking from behind it. Like the games cartridge it is a **3D object**: `discGeometry()` in `desk-scene.js` (reached by `object: "disc"`) extrudes a circle with the spindle pushed into `shape.holes`, so the hole is real and the desk shows through it. Its face is drawn by one new `cd` layer in `paper.js`: the most recent album's cover printed on the ring from 36 to 118 mm, the clear mirror band inside it, and the **accession number stamped around that band** where a pressed disc carries its matrix and catalogue codes. The vinyl `disc` layer goes out with the sleeve it served, as the procedural `strip` case went out with the drawn film strip. **The change is the desk only**: the browse grid, the catalog card and `dimensions` keep the 12″ vocabulary of `docs/music-display-plan.md`, where the exception is now recorded.
- reason: The same argument as the cartridge — every other document in the bundle is the thing itself, and music was a description of one. A disc needs no new derivative, because a music cover's display copy *is* the art; and at a hundredth of its diameter the edge needs no thinning in hand, unlike the card.
- amendment (same day): the album's title is written across the label in **silver marker**, skewed and set up and to the left of the spindle rather than centred on it — a new `marker` layer in `paper.js` that strokes as well as fills the glyphs (nib at 8% of the size) and inks them with a gradient across the stroke, because metallic is not one colour. Nothing is laid underneath: the ink sits straight on the disc. It takes NO `inkDropout` either — that composites destination-out, and a hole punched in a solid's face shows the shell material through it. **The silver is a surface, not a colour**: `renderSurface()` writes the same strokes into two data canvases — roughness in the green channel, specular strength as a grey — which `desk-scene.js` hangs on the face as `roughnessMap` and `specularColorMap`, with the scalars moved to 1 so the material away from the ink is unchanged. The ink is far smoother and more reflective than the lacquer around it, so it takes the flashlight as a flare where the printed label stays matte. Placed left, the creation sheet covers most of it on the desk and the fan shows it whole; past about x = 0.47 of the diameter it clears that sheet again.
- consequence: At true size the disc is the largest object in the bundle, which is at capacity, so it cannot be placed without lying over something. It sits over the labor bundle's specification sheet and blueprint — documents that carry no subcollection (`sub: null`) — rather than over any of consumption's own, and it clears the books receipt's printed lines. The desk lamp's specular had to be spread (clearcoat 0.75 rather than a truer 0.95) or it washed out a third of the label.
- date: 2026-09-11

### Books on the desk — a library due-date slip
- status: confirmed
- decision: The document standing for **books** in the consumption bundle is a **library pocket slip at true size** — 75 x 125 mm on **soft yellow card** (`legal` stock, #f0e6b4) — replacing the thermal receipt that priced three titles at 12.00 each. It is printed the way a slip is: a `DATE DUE` heading, a rule under it, **six ruled lines** and a column rule dividing a date column from a title column. The **last five books read** fill it live: each date stamped in the red date-stamp face in **MM/DD/YY**, the wheels a date stamp actually carries (`stampBox`, rotated, its own nudge and speckle seed per row), and the title written beside it in the **log's own hand** (Homemade Apple), so the two documents that list books are in one handwriting. Six lines are printed and five are written on: a form is printed before it is used, and the sixth falls under the disc. `stampBox` now takes `size`, `padX`, `boxH`, `lineWidth`, `letterSpacing` and its own dropout seed, because five stamps in a 36 px column cannot be the 9 px office stamp the labor sheet carries; the defaults are unchanged, so that sheet is untouched.
- reason: A receipt is a description of books bought; a due-date slip is the record of books **read**, which is what the subcollection holds. It is also the only document in the bundle that carries dates on its face — the archive keeping its reading the way a library keeps its lending.
- consequence: At 75 mm the two columns need the whole card, so the slip could not stay at the receipt's x: a stamp half-covered by the films log is a stamp that cannot be read. It sits about 23 mm further right, its printed margin still under the log's edge, and higher in the bundle than the receipt sat, so all three stamped rows clear the disc — a solid rides on its **whole thickness**, so the disc's face is above this sheet however early its slot is. What the disc covers is the slip's unused half, which is the right half to lose. Titles are truncated at 22 characters and lose a trailing series parenthetical, because the hand has a 55 px line and two of them per row.
- date: 2026-09-11

### Coffee on the desk — a cupping form
- status: confirmed
- decision: The document standing for **coffee** in the consumption bundle is a **cupping form at true size** (90 x 115 mm, white), replacing the thermal café receipt that priced three coffees at 4.50 each. Roaster and coffee are set in serif at the head with origin, process and date in mono opposite; five short scales — aroma, acidity, body, finish, overall — run on the SCA's 6 to 10, each with a pencilled mark and the score written beside it, and the record's note is written in pencil at the foot. The five scores are **new fields on the coffee record** (`cupping: true` on the `bag` type; `cuppingFields()` gives the admin its own Cupping group) and are `RECORD_ONLY` — three card slots are already spoken for, and a score reads as a form, not as a catalog row. **An unscored bag prints an unmarked form**: a blank form is a truthful document, an invented mark is not.
- reason: A receipt is a description of coffee bought; a cupping form is the record of coffee **tasted**, which is what the subcollection holds. It is also the first document on the desk that carries a judgement rather than a transaction. A café tab was drawn as the alternative and is kept in `mockups/coffee/` — it needed a café-visit record type the archive does not have, so its drink line would have been typeset dressing.
- consequence: The ring is a **real one**: Bay's scan, cut out, kept at `public/desk/coffee-ring.webp` with its alpha. A new `stainImage` layer multiplies it onto the sheet, and it takes the **ring's** outside diameter (65 mm, a saucer) plus a `ring` fraction saying how much of the cropped image the ring spans — 0.9018 here, the rest being splatter — so the scale is right whatever the crop. The drawn `stain` case stays for documents that want a suggestion rather than a photograph. A `crumple` layer was written alongside it for the café tab (a network of creases, each drawn as a highlight and a shadow and blurred, because a hard line reads as pen); the form does not use it. On the desk the films log covers everything but the form's left edge, so the ring sits on the bottom LEFT corner where it can be seen, and the form moved 9 mm further left to widen that strip — the whole left column of scale labels now reads from across the room, and the fan shows the form entire.
- date: 2026-09-12

---

### Creation sketches — a tracing on vellum
- status: confirmed
- decision: The document standing for **sketches** in the creation bundle is a **sheet of vellum carrying a tracing after Ellsworth Kelly's *Magnolia*** — ink line only, no signature, a pencil caption "after E. Kelly, Magnolia" — in place of the procedural sketch sheet (the drawn box, the scribble, the seal). The drawing is an asset, `public/desk/magnolia-ink.webp`, made by `scripts/prep-magnolia.js` from a source photograph kept out of the repo: luminance to alpha, the signature block erased, because a tracing carries no signature. The sheet keeps the old sheet's size and place; its lower edge at y≈92 is what the print, the cartridge and the disc are set against.
- reason: The sketches sheet was the one document in the bundle that was invented rather than reproduced — a made-up drawing on a made-up page. The other creation documents are the things themselves (a print, a strip of film). A tracing of a favourite drawing is a real act of the hand, and the record of one: the sheet is evidence of looking, not a portfolio piece.
- how: `vellum` is a document flag beside `rough`, `torn`, `cutout`, `bare`. In `paper.js` it lays a cool off-white at 84 % alpha instead of a stock colour (a first cut at 62 % read as glass and lost the line) — the alpha IS the material — with the faint burnish drafting vellum has along its edges, then fine tooth and a faint fibre mottle (source-atop), no vignette; the sheet is handled, not pristine — a `crumple` of soft creases in from the edges, one fold across a corner, worn corners, a `rough` edge — and its material carries the shared paper normal map at a low scale so the raking light finds the tooth. The image layer composites source-over so the ink's own partial alpha survives above the stock's; pressed harder in the asset (prep gamma 0.6) and laid in two `passes`, so a 1-px line holds at desk scale under the lamp. No `inkDropout`, no cutout mask — both would punch holes through the stock. In `desk-scene.js` the sheet is a `MeshPhysicalMaterial` plane with `alphaTest: 0`, `depthWrite: false` (it must not occlude the sheets under it in the depth pass), a little sheen, **no transmission and no metalness** (environmentIntensity is 0 under the lamp; opacity is the whole effect), and it **casts no shadow** — a translucent sheet over a black slab reads as glass. Its hover lift is scaled to 0.7 of the peak, since the wood shows through.
- consequence: The film strip's sprockets and the disc's left third read faintly through the sheet, on the desk and in the fan. The caption sits beside the stem rather than at the foot, which the print covers on the desk.
- deferred: a museum loan-style tag with tombstone metadata was planned for this sheet and set aside — not rejected.
- date: 2026-09-15

### Films on the desk — a box-office ticket
- status: confirmed
- decision: The document standing for **films** in the consumption bundle is a **box-office thermal ticket** — an 80 mm roll fed sideways and cut short, 150 × 62 mm — lying across the lower half of the Log. The Log stays on the desk as it was but is no longer a subcollection's sheet (`sub: null`), so the fan lifts the ticket for films. Chosen from four live mockups (admission stub, thermal, strip of three, punch card — `mockups/movie-ticket/`, `docs/movies-ticket-plan.md`).
- reason: The Log records everything consumed and did not say "films" when the fan opened it; its still was a placeholder besides, because film images live on Letterboxd's host and the canvas cannot draw them. The ticket is typographic only, so it needs no image plumbing, and it is landscape like the Log, the disc and the cartridge — the slip and the cupping form are the bundle's portrait sheets.
- how: Thermal print is not clean, and the ticket says so: the title printed inverse (white on a thermal-black bar), leader-dotted tally lines (ADULT / RATING / LOGGED), a line of fine print, a header with the venue, the date and a transaction number taken from the record id, a barcode seeded from the id, ADMIT ONE and a large 1 at the stub end, a few faint bands where the print head faded, and the roll's pink end-stripe along the top edge. The right end is cut by the machine: a new `serrated` edge option in `paper.js` (a fine regular sawtooth, distinct from the ragged hand-`torn` edge; a sheet may have one of each). Drawn at `texScale: 2` like the slip, because the dots and the fine print are small type at desk size.
- fields: film records gain two optional slots, **`venue`** and **`format`** (`src/shared/field-schema.js`, a split row on the card; the admin form picks them up through `schemaMetaGroup`; the Letterboxd ingests leave them blank). The ticket prints them when present and says "CINEMA" and the `seen_via` value (or "DIGITAL") until they are filled in.
- consequence: On the desk the ticket covers the Log's handwritten line and its right end sits under the disc; the fan shows it whole. The Log's still stays as it was (a gradient placeholder) — a separate question.
- not done: no poster or still on the ticket; no seat, screen or price, which are not recorded.
- date: 2026-09-15

## Provisional decisions

### Tech stack
- status: confirmed
- decision: Vite + Three.js + a custom Node data script (`scripts/build-data.js`). Deployed on Netlify. GitHub as source of truth.
- reason: The site is a single-page spatial app with a persistent WebGL canvas. 11ty's core value is generating HTML pages — suppressing that output to serve an SPA was the wrong fit. Vite handles JS bundling (including Three.js), HMR, and asset pipeline natively. The data script replaces 11ty's collection system with ~50 lines of plain Node that reads Markdown front matter and writes `public/data/archive.json`.
- supersedes: the earlier provisional decision to use Eleventy + GitHub + Netlify

### Content format
- status: provisional
- decision: Store records primarily as Markdown with front matter, with JSON/YAML data where useful.
- reason: Markdown is legible, portable, and human-editable. `scripts/build-data.js` reads front matter directly via gray-matter and outputs `archive.json`. The format is build-tool-agnostic.
- revisit_when: content volume and relationships become clearer

### Admin implementation
- status: superseded
- decision: Originally provisional — start with the simplest admin layer that respects the schema, potentially Decap CMS or a custom lightweight form.
- superseded_by: the confirmed decisions above for the three-pane TUI shell, vim modality, palette, and mobile model. The admin is a custom GitHub-backed app served from `/admin.html`; no external CMS is used.
- date: 2026-05-12

### Public/private split
- status: provisional
- decision: Keep the admin interface on a separate protected route such as `/admin/` or `/studio/`.
- reason: The public archive and maintenance interface have different goals and should remain separate.
- revisit_when: auth and deployment planning

### Inspection pattern
- status: provisional
- decision: Use overlays or focused dedicated views for item inspection, depending on item type.
- reason: Different records may need different levels of isolation and context.
- revisit_when: wireframing item inspection

### Record depth
- status: provisional
- decision: Support two entry levels: lightweight log and full archival record.
- reason: Fast-growing categories need low-friction entry, while meaningful items need richer treatment.
- revisit_when: admin form design

---

## Open questions

### Homepage object fidelity
- status: open
- question: Should the first public build use flat illustrations, pseudo-3D objects, image-based objects, or real-time 3D on the homepage?
- why_it_matters: This affects scope, rendering strategy, asset production, and performance.
- current_bias: start with pseudo-3D or image-based objects

### Desk realism
- status: open
- question: How literal should the desk scene be?
- why_it_matters: Too literal may feel gimmicky; too abstract may weaken the framing device.
- current_bias: restrained, sparse, not overly theatrical

### Category interior treatment
- status: open
- question: How distinct should each category interior feel visually?
- why_it_matters: Too much variation may fragment the site; too little may flatten material differences.
- current_bias: shared structural language, category-specific material cues

### Item inspection delivery
- status: open
- question: Should inspection happen in modal overlays, routed pages, or a hybrid system?
- why_it_matters: This affects URL structure, browse continuity, accessibility, and implementation complexity.

### Search timing
- status: open
- question: Should search be in the first public release or added after the archive has enough depth?
- why_it_matters: Search may be unnecessary too early but essential later.
- current_bias: provide archive guide and browse first, add stronger search once content grows

### Content thresholds
- status: open
- question: What makes an item worthy of full archival treatment instead of a lightweight log?
- why_it_matters: Without thresholds, metadata effort may become inconsistent.
- current_bias: significance, inspectability, contextual richness, or relationship density


### Creation boundaries
- status: open
- question: What belongs in Work versus Creation when an item overlaps both?
- why_it_matters: Ambiguous classification can confuse both ingest and browse.
- current_bias: Work for project/case-study framing, Creation for experimentation and authored side practice

### Accumulation scale
- status: open
- question: How much everyday ephemera is enough before the section becomes noisy?
- why_it_matters: This category can grow fastest and become visually or structurally overwhelming.
- current_bias: preserve breadth, but rely on filtering and selective highlighting

### Writing density
- status: open
- question: How much reflective writing belongs alongside metadata?
- why_it_matters: Too little may feel cold; too much may dilute the archival structure.
- current_bias: concise notes by default, longer writing selectively

### 3D threshold
- status: open
- question: What specific criteria justify actual 3D rather than image-based or pseudo-3D inspection?
- why_it_matters: Prevents unnecessary scope and performance cost.
- current_bias: actual 3D only when spatial reading materially improves understanding

### Constellations meta-object (desk object for the cross-series layer)
- status: open (narrowed)
- question: What physical object represents Constellations on the desk, and where does it sit? Does the curated layer (authored member order, per-item captions) arrive with the object?
- resolved (2026-08-22): the name (**Constellations**), the data model (item-side `constellations` array + registry records, cross-reference/index, many-to-many), the flat browse route, the card rider, and the admin intake — see "Constellations: cross-series grouping" under confirmed decisions.
- why_it_matters: The object choice affects the desk composition, naming register, and whether curation is authored per-list; the earlier bias toward a meta-object near the Guide (a sibling of the finding aid, not of the series) still stands.
- current_bias: meta-object near the Guide; curated layer ships with the object, on top of the exhaustive field-derived membership
- see: `docs/cross-series-lists.md` (candidate objects and constraints)

### Auth model
- status: open
- question: How should the admin interface be authenticated?
- why_it_matters: Affects Netlify setup, editing flow, and implementation complexity.

### Desk layout as data (2026-09-15)
- status: confirmed
- decision: Where everything on the desk sits — each bundle's position, turn and place in the pile; each sheet's position, turn and place in its stack; the key, amber and stamp; the clips; and which records lie on the accumulation bundle — is data in `src/content/desk-layout.json`, per regime (`wide` ≥ 600 px, `vertical` below), in stage px and degrees. `desk-docs.js` reads it (`regimeOf`, `resolveDoc`, `orderedDocs`, `resolveClip`); what the file does not say falls back to the doc specs in code, so a document added in code appears where the code puts it until it is moved. The accumulation list, when present, replaces the size-rule picker.
- how it is edited: the admin's Desk layout view (`[~] Desk layout` in the Explorer, or `:desk`) holds the real desk in an iframe at `/?edit=desk` — a 1440 × 900 or 390 × 844 viewport, scaled — and drives it over postMessage: sliders for position and turn, under/over for the pile and the stack, add/remove for accumulation records, a click on the desk to pick. Save writes the file (dev) and stages it for `:w` like the guide. The desk in production never listens for messages unless it is in an iframe on the same origin with `?edit=desk`.
- reason: composition was constants in two files, tuned by eye and rebuilt to see; the desk and the phone desk are one design in two arrangements, and both should be adjustable by looking at them, not by editing S() arithmetic. Keeping stage/folder dimensions in code and everything movable in data keeps the file legible and the fallbacks safe.
- revisit: if bundles ever gain per-regime document sets (they now share one, positioned per regime); clips are movable but not addable from the admin.

### Books as bound volumes (2026-09-30)
- status: confirmed
- decision: A book cover in the grid and on the inspection plate carries a shading overlay reading as light falling across a case binding — at the left edge the spine roll, the joint, and the board edge catching the lamp; a flat face; a shadow at the tail; and, in the grid, a soft contact shadow behind the volume. The overlay shades the artwork's own pixels: nothing is drawn outside the cover, so the trim stays true and both the grid's mm scaling and the plate's ruler are unaffected. Two blended passes (`multiply` for the shadows, `screen` for the lights) so it holds on a near-black board and a near-white one alike. `.item-grid__vol` in the grid, `.item-card__repro--volume` on the plate; `isVolume` / `volumeWrap` in `panels.js`. Constellation cells get it too, via the existing per-cell kind.
- human decisions: one overlay for every book — no per-binding variant and no thickness-derived gutter. Both were built and rejected: a paperback given a weaker, jointless treatment read as a worse hardcover beside a cased one, and gutters scaled to page count made the row uneven. The overlay therefore encodes nothing; it is a lighting convention saying "this is a bound object", not a measurement. Depth scaled to a spine thickness derived from page count and binding was mocked up and set aside — see `mockups/book-hardcover/`, last section.
- reason: after Apple Books, which shades the cover rather than building geometry around it. A cover that reads as an object rather than a picture matches the treatment games (boxed editions) and music (picture discs) already get, without claiming a dimension the archive does not measure — book trim is itself estimated from binding, and a fabricated thickness on top of that compounds the estimate.
- revisit: a cut-out cover is excluded (it carries its own silhouette and often a photographed spine, which the overlay would shade twice) — same exclusion the games treatment makes. The contact shadow is nearly invisible against the scene's black; separation is carried by the rim hairline instead, and a warm glow picking up the desk lamp may suit the dark scene better than a shadow.

### Book dimensions from the edition shown (2026-09-30)
- status: confirmed
- decision: A book's height comes from the best available source for the edition whose cover the site is actually showing, and its width is that height times the cover image's measured aspect ratio. `dimensions_source` records the provenance per record: `google` (Google Books, a real measurement of that edition — the record loses `dimensions_estimated`), `marc` (MARC 300$c, whole centimetres rounded up, centred by subtracting 5 mm, ±5 mm, stays flagged), `binding` (the former behaviour — a standard trim height for the Goodreads binding, stays flagged). Result over 158 records: google 95, binding 60, marc 3; 63 still carry `dimensions_estimated` and show "≈" on the card.
- edition identity: the size is a property of the edition, and the edition on screen is the one whose cover is displayed — not necessarily the one in the Goodreads export, which records the copy that was read. A `…/b/isbn/<isbn>` cover pins the ISBN by construction; a `…/b/id/<cover_i>` cover resolves through `search.json?q=cover_i:<id>` → `works/<key>/editions.json` → the one edition carrying that cover (always exactly one across this library). Shared helpers in `scripts/utils/book-editions.js`, used by both the enrichment pass and `scripts/probe-book-dimensions.js`.
- reason: the binding estimate assumed every hardcover was a 235 mm trade edition. Surveyed against Google's height on the 96 records where both existed, it was off by a median of 10 mm and by more than 10 mm on 46 of them — Gratitude 235 → 180, Watchmen 210 → 260, Parade 210 → 160. Since the books grid is drawn to physical scale, that is a false claim about the objects, not a cosmetic error.
- human decisions: width is derived from the height and the cover's aspect rather than taken from Google, which reports one — the jacket and the board are not the same rectangle, and the aspect is measured from the artwork the grid actually draws, so the proportion on screen stays true to the image.
- gotchas: Google's `volumes?q=isbn:` returns a TRIMMED volumeInfo with `dimensions` omitted; only the individual volume resource carries it, so the lookup is a two-step fetch (~2 calls per book against a 1,000/day quota, key in `.env.local` as `GOOGLE_BOOKS_API_KEY`). Its ISBN search can also land on a different printing — an omnibus, a boxed set — so a height is refused when the page count disagrees by more than 16 pages AND more than a fifth of the larger count; catalogues routinely differ by a dozen pages on the same printing depending on whether front matter is counted, so a tighter threshold rejects nearly every good match.
- revisit: 60 records still fall back to the binding estimate, mostly ones Google has no dimensions for. Google also returns thickness for ~100 records, which is real per-edition data if the books' hardcover overlay is ever driven by thickness (see "Books as bound volumes", where a derived thickness was rejected for being fabricated).


### Asset storage
- status: confirmed
- decision: Originals and web derivatives are stored in Cloudflare R2 and served via public bucket URL. Asset paths in record front matter should be full URLs. The VITE_R2_BASE_URL env variable controls the bucket root. During transition, paths starting with /assets/ are automatically expanded to full R2 URLs by build-data.js.
- reason: Keeps binary assets out of git history, scales independently of the repo, and separates content from build infrastructure.

---

## Deferred decisions

### Full search system
- status: deferred
- decision: Defer advanced search implementation details until the archive has enough records to justify it.
- revisit_in_phase: browse systems / polish

### Batch import tooling
- status: deferred
- decision: Defer automation for importing film logs, reading logs, and other recurring records until the manual schema is validated.
- revisit_in_phase: admin tools expansion

### Actual 3D stack
- status: deferred
- decision: Defer final choice between model-viewer, Three.js, or another 3D solution until after non-3D inspection patterns are validated.
- revisit_in_phase: selective 3D enhancement

### Public archive guide depth
- status: resolved (2026-09-05)
- decision: Neither minimal nor essay-like: one short intro paragraph plus a note per desk object, read frame by frame on the Guide card. See "Guide — inspection card of desk objects".

---

## Decision rules

When making future decisions:
- prefer clarity over spectacle
- prefer hierarchy over novelty
- prefer scalable systems over one-off effects
- prefer lightweight solutions before heavy custom tooling
- prefer selective 3D over universal 3D
- prefer the smallest metadata schema that still preserves meaning
- prefer archive coherence over feature accumulation

## Update rule

When a meaningful project decision is made:
1. add it here
2. mark its status
3. note why it was made
4. note when it should be revisited if not fully settled
### Homepage hover: chalk oval and captions (2026-12-13)
- decision: Pointing at a homepage document (mouse hover or keyboard focus) draws a dense white chalk oval around that document's series and writes "Series, subcollection" beside it (subcollection lowercase, e.g. "Consumption, films") in the same chalk (written on from the moment of hover; moving to another document of the same series rewrites only the subcollection; both oval and label fade when the pointer leaves the documents) (`src/app/home-chalk.js`). Every oval differs: it starts near the top, runs counter-clockwise, sits loosely (off-centre, not always enclosing every piece), leans, overshoots its start, bends one way throughout (no change of direction), runs at an even speed and trails off at the tail. Reduced motion shows it at once. The bottom-right text (bottom-aligned above the wordmark) swaps to that subcollection's caption (`home-layout.json` → `captions`, keyed `series/subcollection` or `series`).
- decision: On touch there is no hover, so the first tap shows the oval and caption and a second tap on the same document opens it. On the phone layout, which has no intro, the caption shows as a line at the foot of the screen.
- note: The captions are placeholder text for now; Bay will write the final wording.
