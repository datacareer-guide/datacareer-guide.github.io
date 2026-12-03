# Architecture — Data Career Guide

Status: living document. Describes the architecture as built: the Astro rewrite, the content
layer, the course model and the quality gates. Where a section still says M1/M3, that is the
original milestone plan, kept for the rationale; the status below says what actually exists.

## 1. Goals and constraints

- **Static first.** Every page must build to plain files and work with no runtime server: search,
  routing and filters run in the browser. Hosting is Cloudflare Workers with static assets, so a
  server is available when a feature genuinely needs one (the waitlist, progress sync) without
  changing the shape of the site.
- **Content is the product.** Adding a note, track, certification, or study resource must require
  editing Markdown + frontmatter only — never Svelte or build code.
- **Bilingual.** PT-BR is the default locale at `/`; English lives under `/en/`. Both locales share
  one content pipeline and one component set.
- **Progress is personal.** Study progress is client-owned and portable: `localStorage` today,
  exported as JSON on demand. There is no sign in and no server-side sync; the site must not
  promise one.
- **Cheap to run.** No database, no CMS, no serverless functions. CI is build + deploy.

## 1.1 What exists today

| Surface | State |
| --- | --- |
| Collections | `notes`, `tracks`, `certifications`, `study`, `lessons` |
| Routes | `/`, `/tracks`, `/tracks/[track]`, `/notes`, `/notes/[slug]`, `/certifications`, `/certifications/[cert]`, `/flashcards`, `/lessons/[lesson]`, `/privacy`, `/contributing`, `/404`, each mirrored under `/en/` |
| Course model | module = course, lesson = unit of study, note = reference entry (`docs/adr/0001-course-and-lesson.md`) |
| Progress | `studyState` over `localStorage`, keyed by slug, shared by notes and lessons |
| Search | Pagefind over `dist/`, 66 pages indexed, filters by locale at query time |
| Gates | `astro check` + `svelte-check`, 94 Vitest tests, `axe-core` on 11 built pages, CI on every push |

## 2. Stack and rendering model

| Concern | Choice | Why |
| --- | --- | --- |
| Site framework | Astro 7, `output: 'static'` | Ships HTML by default, hydrates only islands |
| Interactivity | Svelte 5 runes + `bits-ui` | Small islands (filters, progress, graph, command palette) |
| Styling | Tailwind CSS v4 via `@tailwindcss/vite` | No config file, CSS-first tokens, fast builds |
| Content | Content Layer collections + MDX | Typed frontmatter, components inside prose |
| Search | Pagefind over `dist/` | Static index, lazy WASM, no third party |
| Syntax highlight | Shiki, `github-dark-default` | Build-time highlighting, zero client JS |
| Runtime/tooling | Bun | Fast install, single lockfile (`bun.lock`) |
| Tests | Vitest (+ jsdom) | Pure logic: slugging, graph, store, i18n helpers |

Astro renders every page to HTML at build time. Svelte components are used in two modes:
**static** (rendered at build, no hydration) and **islands** (`client:visible` / `client:idle`)
only where interaction is genuinely needed. Anything that can be CSS or HTML stays that way.

## 3. Target project layout

```
astro.config.mjs        # site, i18n, integrations, vite/tailwind, shiki
svelte.config.js        # vitePreprocess
tsconfig.json           # astro/tsconfigs/strict + "@/*" -> "./src/*"
public/                 # CNAME, .nojekyll, favicon, robots.txt, static files
src/
  content.config.ts     # Content Layer collection schemas (zod)
  content/
    notes/<locale>/**    # Markdown notes (Zettelkasten)
    tracks/<locale>/**   # ordered learning tracks
    certifications/      # certification catalogue
    study/               # study resources / drills
  layouts/               # BaseLayout, DocLayout, TrackLayout
  components/            # Svelte islands + Astro components
  lib/                   # pure TS: slugs, wikilinks, graph, i18n, store adapters
  pages/                 # PT routes at "/", EN routes under "/en/"
  styles/global.css      # Tailwind entry + design tokens
tests/                   # Vitest units
docs/                    # this document, ADRs
```

## 4. Content layer schemas

Collections are declared in `src/content.config.ts` with `glob()` loaders and zod schemas. Every
schema is strict about required fields and permissive about extras so content can grow without
schema churn. Shared primitives: `locale` (`pt` | `en`), `slug`, `title`, `summary`, `updated`
(ISO date), `tags` (string array), `draft` (boolean, excluded from build).

### 4.1 `notes`

The Zettelkasten unit. One idea per file; the title is the idea.

```ts
{
  title: string;            // the atomic idea
  slug: string;             // stable id, used by wikilinks
  locale: 'pt' | 'en';
  summary: string;          // one-line abstract, used in lists/SEO
  tags: string[];           // taxonomy: role, skill, tool, concept
  roles: string[];          // data-engineer, data-analyst, ...
  level: 'beginner' | 'intermediate' | 'advanced';
  updated: string;          // ISO date
  draft?: boolean;
  aliases?: string[];       // alternate wikilink targets
}
```

### 4.2 `tracks`

Ordered curricula. A track references notes and certifications by slug, never by URL, so routing
changes cannot break content.

```ts
{
  title: string; slug: string; locale: 'pt' | 'en';
  summary: string;
  role: string;                    // primary career role
  level: 'beginner' | 'intermediate' | 'advanced';
  estimatedHours: number;
  modules: Array<{
    title: string;
    summary?: string;
    entries: Array<{
      note?: string;               // note slug
      certification?: string;      // certification slug
      study?: string;              // study resource slug
      optional?: boolean;
    }>;
  }>;
  updated: string; draft?: boolean;
}
```

Track order is data, not filesystem order: `modules[].entries[]` is authoritative, which keeps the
rendered path obvious and makes progress tracking a stable `track/module/entry` coordinate.

### 4.3 `certifications`

Curated catalogue of certifications, with cost and effort made explicit — the recurring failure
mode of career guides is listing certs without saying what they cost.

```ts
{
  title: string; slug: string; locale: 'pt' | 'en';
  provider: string;                // AWS, Google Cloud, Databricks, ...
  level: 'foundational' | 'associate' | 'professional' | 'specialty';
  roles: string[];
  costUsd?: number;                // list price at time of writing
  durationMinutes?: number;        // exam length
  validityMonths?: number;
  free?: boolean;                  // free training/credential available
  url: string;                     // official page
  notes?: string;                  // Markdown allowed
  verifiedAt: string;              // ISO date the facts were checked
  draft?: boolean;
}
```

`verifiedAt` is required: pricing and exam formats drift, and staleness must be visible rather
than implied.

### 4.4 `study`

Practice material: drills, datasets, project briefs, reading lists.

```ts
{
  title: string; slug: string; locale: 'pt' | 'en';
  kind: 'exercise' | 'project' | 'dataset' | 'reading' | 'course';
  roles: string[];
  level: 'beginner' | 'intermediate' | 'advanced';
  estimatedMinutes?: number;
  url?: string;                    // external resource, if any
  related?: string[];              // note slugs
  updated: string; draft?: boolean;
}
```

Body content is MDX, so a study item can embed live widgets (e.g. a query walkthrough) without
new infrastructure.

**Validation.** `astro check` + a Vitest content-contract test assert: unique `(locale, slug)`
per collection, every `tracks[].modules[].entries[]` reference resolves, every wikilink resolves
to a note in the same locale, and required dates parse.

## 5. Zettelkasten: wikilinks, backlinks, local graph

Notes are linked with Obsidian-style `[[slug]]` / `[[slug|label]]` syntax. The pipeline has four
stages, all at build time, all pure functions in `src/lib/`.

### 5.1 Parse and resolve

A remark plugin (`src/lib/markdown/remark-wikilinks.ts`) walks the mdast with `unist-util-visit`,
ignores `inlineCode` and `code` ancestors, and rewrites each wikilink into an anchor node. Each
rewrite emits an edge record:

```ts
type LinkEdge = {
  from: string;      // source note slug
  to: string;        // target note slug
  label: string;     // displayed text
  locale: 'pt' | 'en';
  line: number;      // source line, for diagnostics
};
```

Target text is normalised with `mdast-util-to-string` (for headings) and compared against
`slug` and `aliases`. Unresolved targets are a **build error** in production and a warning in
`astro dev`, with a suggestion list from the closest slugs — a dangling link in a Zettelkasten is
a content bug, not a stylistic choice.

### 5.2 Build the graph once

`src/lib/graph.ts` builds an adjacency structure per locale:

```ts
type Graph = {
  nodes: Map<string, { slug: string; title: string; tags: string[]; degree: number }>;
  outgoing: Map<string, string[]>;
  incoming: Map<string, string[]>;
};
```

It is computed once per build, memoised by locale, and reused by every page. Complexity is
`O(nodes + edges)` with no nested scans per note.

### 5.3 Backlinks and unlinked mentions

Each note page renders **backlinks** (nodes in `incoming`) and **outgoing** links with titles,
grouped by tag. A lightweight scan for the note's title inside other notes' prose produces
"unlinked mentions", giving the reader a way to connect notes the author forgot to link. Both are
rendered statically — no client cost.

### 5.4 Local graph island

The note page embeds a `client:visible` Svelte island that renders the note's **local graph**
(radius 1 by default, 2 on request) as an SVG force-free layout: the current node centred,
incoming/outgoing neighbours on a deterministic ring, edge colours by direction. Deterministic
layout keeps it stable across renders and snapshot-testable. Cost is bounded: the island receives
only the ego-network (nodes within radius 2), never the whole graph, so page payload stays flat as
the corpus grows.

## 6. StudyStore adapter

Progress is the only mutable state. It is defined as an interface so the storage strategy can be
swapped without touching components.

```ts
// src/lib/store/types.ts
export type ProgressEntry = {
  itemId: string;              // "track/module/entry" or note slug
  done: boolean;
  updatedAt: string;           // ISO timestamp, last local change
  source?: 'local' | 'remote';
};

export type SyncState = 'idle' | 'syncing' | 'synced' | 'offline' | 'error';

export interface StudyStore {
  readonly kind: 'local' | 'github';

  init(): Promise<void>;

  getProgress(itemId: string): ProgressEntry | undefined;
  listProgress(): ProgressEntry[];

  setProgress(itemId: string, done: boolean): Promise<void>;
  clearAll(): Promise<void>;

  /** Cross-device sync; no-op resolving immediately for local-only stores. */
  sync(): Promise<{ pushed: number; pulled: number; state: SyncState }>;

  /** Observable so islands can re-render without prop drilling. */
  subscribe(listener: (entries: ProgressEntry[]) => void): () => void;

  /** Last-write-wins merge uses updatedAt; ties keep the local entry. */
  export(): Promise<string>;
  import(payload: string): Promise<void>;
}
```

**M1 — `LocalStudyStore`.** `localStorage` under a versioned key (`dcg:study:v1`), one JSON blob,
write-through on mutation, guarded by `try/catch` for private-mode and quota failures. Emits to
subscribers synchronously. Degrades to an in-memory store when storage is unavailable so the UI
never throws.

**M3 — `GitHubStudyStore`.** Same interface, plus a remote file (a gist or a file in the user's own
repo) written with a fine-grained token the user grants through GitHub OAuth. Behaviour:

- `sync()` performs the merge, then writes: pull remote, merge by `updatedAt` (last write wins),
  push the merged blob.
- Token is held in memory only; no server component, no refresh token at rest in the page.
- Conflict handling is explicit: the merge result is shown ("3 items updated here, 1 elsewhere")
  rather than resolved silently.
- Offline writes queue in `localStorage` and flush on the next successful `sync()`.

Components depend on the interface only, resolved at island mount from a single factory, so
switching stores is a one-line change in `src/lib/store/index.ts`.

## 7. Bilingual routing

Astro's native i18n routing is configured with `defaultLocale: 'pt'`, `locales: ['pt', 'en']`, and
`prefixDefaultLocale: false`:

| Content | PT-BR (default) | EN |
| --- | --- | --- |
| Home | `/` | `/en/` |
| Notes | `/notas/<slug>/` | `/en/notes/<slug>/` |
| Tracks | `/trilhas/<slug>/` | `/en/tracks/<slug>/` |
| Certifications | `/certificacoes/` | `/en/certifications/` |

Rules:

- **Slugs are per locale and independent.** A note's PT and EN versions are two documents sharing
  a logical key (`translationKey` derived from `slug`), not two files pretending to be one.
- **Wikilinks never cross locales.** `[[slug]]` resolves inside the current locale; a missing
  translation falls back to a visible notice, never to a silent PT page under `/en/`.
- **UI strings** live in `src/lib/i18n/{pt,en}.ts`, typed so a missing key is a compile error.
- **`hreflang`** pairs are emitted from `translationKey`; pages without a counterpart emit a
  self-referencing canonical only.
- **Sitemap** (`@astrojs/sitemap`) includes both trees; `site` is fixed at
  `https://datacareer.guide` so absolute URLs and canonicals are correct.

## 8. Search

Pagefind indexes `dist/` after `astro build` (`bunx pagefind --site dist`). The command palette is
a Svelte island that lazy-loads Pagefind's WASM on first open — zero search bytes on page load.
`data-pagefind-body` marks the indexable region; nav, footers, and the graph island opt out.
Locale is passed as a Pagefind filter (`pt` / `en`) so results never mix languages.

## 9. Analytics and consent

Google Tag Manager container **`GTM-M5J5H4R`**, loaded only through **Consent Mode v2**:

1. Before any consent, `gtag('consent', 'default', {...})` sets
   `ad_storage`, `ad_user_data`, `ad_personalization`, and `analytics_storage` to `denied`, and
   `wait_for_update: 500`.
2. GTM loads; no cookies are written for denied categories.
3. The cookie banner writes the choice to `localStorage` and calls `gtag('consent', 'update', ...)`
   with granted categories only.
4. Choices are re-applied on every page load before GTM fires, so a returning visitor's consent is
   honoured without a flash of default-denied hits.
5. No analytics code in islands; all tagging is inside GTM. No PII is pushed to the data layer —
   event payloads carry route, locale, and content slugs only.

Consent is a hard gate: with JS disabled or consent denied, the site is fully functional and no
network calls to Google are made beyond the container itself.

## 10. Build, quality gates, deploy

`bun run check` → `astro sync && astro check && svelte-check`; `bun test` → Vitest; `bun run build`
→ Astro build + Pagefind. Deploy is `wrangler deploy` against `wrangler.jsonc`, which serves
`dist/` as static assets; the Worker script exists only when a dynamic route does. `main` is the
deploy branch; `feat/*` branches are verified locally before merge. The GitHub Pages workflow is in
the history if it is ever needed as a fallback.

## 11. Milestones

**M1 — Content foundation.** Content Layer schemas for `notes`, `tracks`, `certifications`,
`study`; layouts and design tokens; wikilink remark plugin, backlink index, local-graph island;
`LocalStudyStore` + progress UI; PT-BR routes with `/en/` scaffolding; Pagefind wired into the
build; Vitest coverage for slugging, wikilink parsing, graph construction, and store semantics.

**M2 — Content and navigation.** Full EN translation pass; certification catalogue with
`verifiedAt` provenance; track pages with per-module progress; command palette over Pagefind;
tag/role/level filter islands; accessibility and Core Web Vitals pass; sitemap and `hreflang`
verification.

**M3 — Accounts and sync.** `GitHubStudyStore` behind the existing `StudyStore` interface: GitHub
OAuth (no backend), merge/conflict UI, offline queue, import/export. Consent-gated analytics
reporting on track completion. No server, no database.

**M4 — Community and reach.** Contribution flow for notes and certifications (issue forms →
PRs, plus schema validation in CI), "suggest an edit" links, RSS/Atom for notes, print styles for
tracks, and periodic freshness sweeps over `verifiedAt` to retire stale certification facts.

## 12. Decisions and trade-offs

- **No client-side full-graph rendering.** A full Zettelkasten graph is impressive and expensive;
  local ego-networks answer the reader's real question ("what is near this idea?") at a fraction
  of the payload. A global map, if ever added, belongs on its own page with lazy loading.
- **Build-fail on dangling wikilinks.** Convenient resolution hides rot. A failing build is the
  cheapest possible enforcement.
- **Progress in the client, sync in the user's account.** Keeping progress out of a database keeps
  the project free to host and honest about privacy; the GitHub-backed store makes portability a
  feature rather than a promise.
- **TypeScript 5.9, not 7.x.** Pinned to satisfy `@astrojs/svelte` and `@astrojs/check` peer
  expectations; revisit when those integrations declare 7.x support.
