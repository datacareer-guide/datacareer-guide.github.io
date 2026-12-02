# Visual Design Contract

> **Decision record.** Light-first technical studio: engineering-notebook typography and a
> branching track atlas, built from IBM Plex on hairline surfaces. Rejected the warm-cream /
> terracotta / serif editorial reflex and the dark-only neon-dashboard reflex. Four themes share
> one semantic token contract in `src/styles/themes.css`; no component names a raw colour.

This document is the visual contract only. It says what things look like, how they behave on
interaction, and what they must never look like. It says nothing about product scope or file
layout.

---

## 1. Foundations

### 1.1 Semantic colour tokens

Four themes — `light` (default, `:root`), `dark`, `sepia`, `nord` — each define the same 27 tokens.
A theme is a token override and nothing else. Components reference semantic names only, so a
theme swap is a repaint, never a redesign.

| Group | Tokens |
| --- | --- |
| Surfaces | `--bg` `--surface` `--surface-muted` `--border` `--border-strong` |
| Ink | `--ink` `--ink-secondary` `--ink-muted` |
| Accent | `--accent` `--accent-soft` `--accent-border` `--accent-fg` |
| Done | `--status-done` `--status-done-soft` `--status-done-border` |
| In progress | `--status-progress` `--status-progress-soft` `--status-progress-border` |
| Branch / track | `--branch` `--branch-soft` `--branch-border` |
| Certification | `--cert` `--cert-soft` `--cert-border` |
| Code | `--code-bg` `--code-fg` |

Each token is exposed to Tailwind as a utility by `@theme inline` (`--color-bg` → `bg-bg`,
`--color-ink-muted` → `text-ink-muted`, `--color-border-strong` → `border-border-strong`). Because
the block is `inline`, the emitted utility carries `var(--bg)` rather than a resolved literal, so
`data-theme` repaints without regenerating a single class.

`:root` and `[data-theme="sepia"]` declare `color-scheme: light`; `[data-theme="dark"]` and
`[data-theme="nord"]` declare `color-scheme: dark`, so native scrollbars, form controls and
carets follow the palette.

Reference values — `light`: `#ffffff` canvas, `#f8fafc` surface, `#f1f5f9` muted fill, `#e2e8f0`
border, `#808f9f` strong border, `#0f172a` ink, `#475569` secondary, `#64748b` muted, `#1d4ed8`
cobalt accent, `#047857` done emerald, `#b45309` progress amber, `#7c3aed` branch violet, `#0369a1`
cert cyan-blue, `#0f172a` on `#e2e8f0` for code.

### 1.2 Measured contrast (WCAG 2.2 AA)

| Theme | ink / bg | secondary / bg | muted / bg | accent / bg | border-strong / bg |
| --- | --- | --- | --- | --- | --- |
| light | 17.85 | 7.58 | 4.76 | 6.70 | 3.31 |
| dark | 17.19 | 12.68 | 7.34 | 11.29 | 3.47 |
| sepia | 14.42 | 7.74 | 5.93 | 7.65 | 3.19 |
| nord | 10.84 | 9.25 | 6.80 | 6.24 | 3.37 |

All eight status/accent text tokens clear `4.5:1` on both `--bg` and `--surface` in all four
themes; `--accent-fg` on `--accent` and `--code-fg` on `--code-bg` clear `4.5:1`.

Two families are deliberately below `3:1` and are exempt from WCAG 1.4.11, because they are never
the sole carrier of information:

- `--border` — a 1px decorative separator, redundant to whitespace.
- `--status-*-border`, `--branch-border`, `--cert-border`, `--accent-border` — a hairline around a
  chip whose tinted fill **and** text label already carry the state.

If either family ever becomes the only signal for a control or a status, it must be promoted to
`--border-strong` behaviour (`>= 3:1`). The amber in progress is `#b45309`, not `#d97706`: only the
darker value clears `4.5:1` on `--status-progress-soft`. The same reasoning makes the light done
emerald `#047857`, not `#059669` (3.77:1).

### 1.3 Typography

- **IBM Plex Sans** — interface and body: 400 regular, 500 medium, 600 headings and emphasis,
  700 reserved for page titles.
- **IBM Plex Mono** — 101/201/301 track codes, breadcrumb segments, SQL and code, numeric
  counters, progress readouts. Any digit the reader may compare in a column is mono and
  `font-variant-numeric: tabular-nums` (`.tabular-nums`).
- Modular scale (rem): `0.75` meta · `0.8125` small controls · `0.875` code · `0.9375` dense
  tables · `1` body · `1.1875` h3 · `1.5` h2 · `2` page title.
- Body `line-height: 1.6`; prose `1.7`. Prose measure is `68ch` — headings, tables, quotes and
  lists all cap at it, so a wide viewport never produces a 140-character line.
- Heading tracking is `-0.01em`; body tracking is `0`. Mono is never letter-spaced.
- Code disables ligatures: `=` and `-` must read as themselves in SQL.

### 1.4 Spacing

A 4px base grid: `2 · 4 · 6 · 8 · 12 · 16 · 24 · 32 · 48 · 64` px. Vertical rhythm inside a card is
`12/16`px; between sections `32`px; between page regions `48–64`px. Nothing is spaced to "look
right" off-grid; a value outside the scale is a bug, not a nuance.

### 1.5 Radii — concentric

Inner radius must equal outer radius minus padding minus border, so nested corners stay parallel:

```
inner = outer - padding - border
```

Named steps: `--radius-chip` 4px · `--radius-control` 6px · `--radius-card` 8px ·
`--radius-panel` 12px. A 6px control inside a 12px panel with 24px padding is a mismatched corner
and reads as sloppy. Pills (`999px`, wikilinks only) are exempt because they have no corner.

### 1.6 Elevation

Depth is drawn with **1px borders**, not drop shadows. A surface is separated by `--border`; an
interactive or raised surface by `--border-strong`. The single permitted shadow is a 1px bottom
line plus `0 1px 2px rgba(15,23,42,0.08)` for menus and dialogs — enough to lift, not enough to
notice. No blurred cards, no glow, no ambient gradient.

### 1.7 Motion

- Named properties only: `color, background-color, border-color, box-shadow, opacity, transform`.
  `transition: all` is forbidden — it animates layout and tanks paint.
- `150ms` with `cubic-bezier(0.4, 0, 0.2, 1)`. Nothing longer than `200ms` in the interface; nothing
  bounces.
- Under `@media (prefers-reduced-motion: reduce)` every duration drops to `0.01ms` and
  `scroll-behavior` becomes `auto`. The end state is identical — motion is never load-bearing.
- Hover styling lives inside `@media (hover: hover) and (pointer: fine)`. A touch user never gets
  a state that cannot be exited.

### 1.8 Accessibility and UI craft rules

- `:focus-visible` draws a `2px` `--accent` outline at `2px` offset, inherited across every
  interactive element. Never `outline: none` without a replacement; never a focus ring that is
  less than `2px` or lower than `3:1` against its background.
- Hit targets are `>= 40px` on fine pointers and `>= 44px` on coarse ones. Icon buttons are
  square and never smaller than the control beside them.
- Body text `>= 4.5:1`, large text (`>= 18.66px` bold or `>= 24px`) and meaningful UI boundaries
  `>= 3:1`.
- Status is **never colour alone**: every state pairs its colour with a text label and, in dense
  layouts, a glyph (✓ done, ▸ in progress, ⑂ branch, ◆ certification).
- Every image carries an `alt`; every icon-only control carries `aria-label`; every form field
  has a visible label, not just a placeholder.
- `prefers-color-scheme` is respected on first paint, and an explicit choice always wins over it.

---

## 2. Component visual contracts

### 2.1 Buttons

`primary` — `--accent` fill, `--accent-fg` text, transparent border. `secondary` — `--surface-muted`
fill, `--border` edge. `outline` — `--bg` fill, `--border-strong` edge. `ghost` — no fill, no edge,
`--ink-secondary` text; on hover it gains `--surface-muted` and `--ink`.

Sizes: `sm` (32px tall, 13px text, 10px inline padding), `md` (40px / 44px coarse, 14px text,
14px inline padding), `icon` (square 40px / 44px coarse, `size-4` glyph). Radius
`--radius-control`. Weight 500 always. Disabled: `opacity 0.55`, `pointer-events: none` — never a
lighter text colour, which would be invisible in some themes. `href` renders an `<a>` that keeps
the same shape; a link that looks like a label is a bug.

### 2.2 Badges

Inline pill, `--radius-chip`, `px-2 py-0.5`, 12px / 500 text, `1px` border, `whitespace-nowrap`.
Variants `default` (neutral), `accent`, `done`, `progress`, `branch`, `cert` each pair their
`-soft` fill with the matching text token. A trailing counter is `--ink-muted` and tabular so a
row of badges aligns. Badges are labels, never buttons: no hover state, no pointer cursor.

### 2.3 Tabs

A single `1px` `--border` baseline across the list. The active trigger draws a `2px` `--accent`
underline sitting **on** the baseline (`-mb-px`), and its label moves from `--ink-secondary` to
`--ink` — position and weight change, not only colour. Triggers are `>= 40px`/`44px` tall with
`rounded-t-control` corners. Optional counts are mono, tabular, `--ink-muted`. Panel spacing is
`16px` above the first element. Keyboard: arrows move, `Home`/`End` jump, `Enter`/`Space`
activate. Focus ring wraps the trigger, never the whole list.

### 2.4 Dialogs

Centred panel, `w-[min(calc(100vw-2rem),32rem)]`, `--radius-panel`, `--surface` fill,
`--border-strong` edge, 24px padding, the one permitted shadow. Backdrop is `--ink` at 55% through
`color-mix(in oklab, …)` with a `1px` blur — it dims, it does not tint the page violet.

Title 16px/600 in `--ink`; description 14px/1.6 in `--ink-secondary`; body 14px/1.6. The close
control is a 36px (44px coarse) square at the top-right, `--ink-muted` → `--ink` on hover, with an
inline 1.75-weight `stroke="currentColor"` X and `aria-label`. No `lucide-svelte` dependency for a
single glyph.

Behaviour: focus is trapped, `Escape` closes, the backdrop click closes, body scroll locks, focus
returns to the trigger. There is exactly one close affordance in the corner plus the caller's own
actions — never a corner X *and* a redundant "Close" button.

### 2.5 ProgressBar

A `1.5px`-high track — deliberately thin, because a career track is not a loading spinner. Track
fill is `--progress-soft` with a `--progress-border` hairline; the filled portion is `--progress`
(both `--done` when the row is finished). `--radius-chip` on both, so the fill never pokes past the
track's corner. `role="progressbar"` with `aria-valuenow`/`min`/`max` and `aria-valuetext`; the
optional `label` doubles as the accessible name and the visible caption. The readout
(`clamped/max`) is mono, tabular, `--ink-muted`. Zero progress renders a 0-width fill, not an empty
box.

### 2.6 Track Nodes

The atlas is built from nodes, not cards. A node is a `--surface` chip with a `1px` `--branch-border`
edge and a `6px` `--branch` dot at its leading edge. The code (`101`, `201`, `301`) sits in mono
above the title in `--ink-muted`; a status badge sits below. Selected node: `--branch-soft` fill,
`--branch` edge, `2px` inset ring — three simultaneous signals. Connector lines are `1px`
`--border-strong` orthogonal segments with a `--radius-control` corner; they never cross a node
label. Nothing here glows.

### 2.7 Checklist Rows

A row is a `32px`-minimum horizontal flex: `40px` checkbox, label, optional `--ink-muted` meta on
the right. The checkbox is a `16px` square, `--radius-chip`, `--border-strong` edge; checked fills
`--status-done` with a `--accent-fg`-equivalent tick. A completed row does **not** grey out its
label by default — it moves the label to `--ink-secondary` and adds a `--status-done` left edge,
so the reader keeps reading. Row hover is a `--surface-muted` wash. The whole row is the target,
not just the box.

### 2.8 Wikilinks

An inline pill: `--accent-soft` fill, `--accent-border` edge, `--accent` text, `0.875em`,
`999px` radius, `2px/8px` padding. Distinguished from prose links by **shape plus colour**, and its
underline is dashed and offset — so it survives forced-colours mode and colour blindness. An
unresolved wikilink drops to `--surface-muted` / `--border-strong` / `--ink-secondary` and keeps
the pill shape: the reader can still see it is a link, and can see it leads nowhere yet.

### 2.9 Backlink Cards

A `--surface` row, `--border` edge, `--radius-card`, 12px padding, separated by a `1px` `--border`
divider rather than gaps — the reader reads one column, not floating fragments. Source note title
in `--ink` at 14px/500; the matched context line clamps to two lines in `--ink-secondary`; the
track code is mono `--ink-muted` on the right. The matched phrase is marked with `--accent-soft`
background and `--ink` text — a wash, never bold-italic. Hover lifts the edge to `--border-strong`
via `@media (hover: hover)` only.

### 2.10 Code Blocks

`--code-bg` background, `--code-fg` text, `1px` `--border-strong` edge, `--radius-card`, 16px/20px
padding, `0.875rem`/1.65 mono, horizontal scroll rather than wrap — wrapped SQL lies about its
indentation. Inline code uses `--surface-muted` fill with a `--border` edge and a `0.34em` inline
radius, sized `0.875em` so it sits on the text baseline. Copied state is announced by a label
change, not by a green flash. No line numbers unless the reader is meant to cite a line.

### 2.11 Consent Banner

A bottom-anchored `--surface` bar, full width, `1px` `--border-strong` top edge, no shadow, no
modal. Height `>= 56px`, 14px text in `--ink-secondary`, actions right-aligned: `primary`
"Accept" and `ghost` "Only essential" — equal visual weight for the real choice, and the refusal
is never hidden or shrunk. It does not cover the primary content: it reserves its own space.
Dismissal persists; it does not reappear on the next navigation.

---

## 3. Layout and responsive breakpoints

**TopNav** is `56px` tall, sticky, `--bg` with 85% opacity plus `1px` blur so text scrolling beneath
stays legible, and a `1px` `--border` bottom edge instead of a shadow. Inside: 24px page gutters,
product wordmark left, primary destinations centre-left, theme switcher and search right. Below
`768px` the destinations collapse into a single "Menu" trigger at `>= 40px`; the theme switcher
stays visible because it is the one control a reader needs in bright light.

**Track Atlas** is a CSS multi-column grid: `repeat(auto-fill, minmax(240px, 1fr))`, `24px` gaps,
inside a `max-width: 1200px` container with `24px` gutters. It reflows `4 → 3 → 2 → 1` columns with
no breakpoint-specific markup, and each node keeps its own intrinsic height. Track codes stay
mono and tabular across columns so the vertical rhythm reads as a ledger.

**Study Workspace** is a three-column shell:
`260px / minmax(0, 1fr) / 260px` — notes index, note body, backlinks. The middle column is
`minmax(0, 1fr)` so long code blocks scroll instead of widening the page. Below `1024px` the
right column drops beneath the note body as a full-width backlinks section. Below `768px` the left
index becomes a collapsible drawer above the note. The prose measure (`68ch`) caps readability at
every width; the shell grows, the text does not.

---

## 4. UI voice and visual non-goals

Copy is calm, direct, engineering-honest. It states what a track contains, what a prerequisite is,
and what the reader will be able to do — in the second person, present tense, at the length the
fact needs. No exclamation marks, no "supercharge", no "unlock your potential", no invented
urgency. Empty states say what is missing and what to do next; errors say what failed and what to
try, without apology theatre.

Never:

- decorative gradients, mesh backgrounds, glassmorphism, glows, or blurred blobs;
- the warm-cream / terracotta / serif editorial reflex, and its inverse, the dark-only neon
  dashboard;
- emoji as iconography, or an icon where a word would be clearer;
- hidden tracking chrome, surprise modals, "AI" chat bubbles, or a cookie wall in front of content;
- carousels, auto-advancing anything, or content that moves without being asked;
- colour as the only difference between two states;
- a second typeface, a third accent hue, or a radius value that is not on the scale.
