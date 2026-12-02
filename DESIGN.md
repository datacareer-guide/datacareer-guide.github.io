# Visual Design Contract

> **Decision record.** Direction **B · Manual**: the guide is a printed technical manual. Serif
> display, paper ground, one ink-red accent, and the prerequisite graph drawn as a **schematic
> plate** — a few rails, stops and curves, never the whole 17-module map. Chosen on 2026-12-02
> against PoC A (transit map) and PoC C (study instrument); both remain readable references for the
> atlas page and the workspace page, not for the landing page.
>
> Replaces the earlier "light-first technical studio" contract (IBM Plex on hairline surfaces,
> four palettes). That version is what the owner rejected as generic.

This document is the visual contract only: what things look like, how they behave on interaction,
and what they must never look like. Product scope and file layout live elsewhere.

---

## 1. Foundations

### 1.1 Colour

One ground, one ink, one accent. No second accent, no gradient, no shadow on a resting element.

| Token | Paper (default) | Use |
| --- | --- | --- |
| `--bg` | `#f6f1e7` | page ground |
| `--surface` | `#efe7d8` | a section that needs to separate by tone |
| `--ink` | `#17130f` | display type and running text |
| `--ink-secondary` | `#4b4238` | supporting text |
| `--ink-muted` | `#7a6c5c` | captions, counts, metadata |
| `--accent` | `#a51c30` | the one action, the selected node, the live position |
| `--rule` | `#b3a595` | diagram strokes only — never a divider between text blocks |

A dark variant is deferred until the components exist. The PoC `poc/manual` inverts nothing.

### 1.2 Type

Two faces, decided once:

- **Display and figures:** `'Iowan Old Style', 'Palatino Linotype', Georgia, serif`. Headlines,
  module titles, figure captions (italic), the footer mark.
- **Interface and body:** `Jost` (self-hosted via `@fontsource/jost`). Navigation, labels, running
  text, buttons, numbers.

Scale (five steps, no more):

| Step | Size | Use |
| --- | --- | --- |
| display | `clamp(44px, 6.4vw, 76px)` | `h1` only, leading `0.98`, tracking `-0.02em` |
| head | `clamp(28px, 3.4vw, 40px)` | section headings and module titles in the specimen |
| lead | `clamp(18px, 1.6vw, 21px)` | the one supporting sentence under a headline |
| body | `16px` / `1.55` | running text, max `62ch` |
| small | `13px` / `1.4` | captions, counts, metadata |

Numbers that align use `tabular-nums`. No monospace outside `<pre>` / `<code>`.

### 1.3 Space and frame

- One pair of outer margins: `clamp(16px, 5vw, 64px)`, equal on both sides at every width.
- Section rhythm: `clamp(28px, 5vw, 56px)` inside a section, `clamp(40px, 7vw, 96px)` between them.
- Text blocks share at most three left edges on a page.
- No hairline dividers, no outlined cards, no 1px boxes. Separate with space or a tone step.

## 2. The graph

The prerequisite graph is the product's one drawing. It is a **schematic**, not a data dump:

- Three rails, one per track, drawn in `--rule` at 1.4px; the selected path in `--accent` at 2px.
- Stops are open circles (4px radius, ground fill, 1.4px stroke); the selected stop is a filled
  `--accent` circle at 7px.
- Rails bend with a 45° diagonal, never an arbitrary curve.
- Labels name the rail above its left end. One stop may carry a label: the module in focus.
  Everything else is unlabelled in the plate and named in the index below it.
- The plate previews the graph. The full atlas lives on `/tracks/[track]` and may carry more
  stops, but keeps the same rail language.

## 3. Components

- **Navigation.** Plain text links, no bar chrome, no border, no blur, no pill. The wordmark is the
  serif name. Language switch is text (`PT · EN`), never a flag or a toggle.
- **Primary action.** One per screen: filled `--accent`, ground-coloured label, square corners,
  `min-height: 44px`. No arrow suffix inside the sentence; an arrow is its own glyph if needed.
- **Links inside prose.** Ink with a 2px `--accent` underline offset below the baseline.
- **Specimen entry.** Level and track above, serif title, lead paragraph, then three columns:
  *Exige antes*, *Nota ligada*, *Prova*. No boxes, no chips, no icons.
- **Index.** Tier label, then two columns of module titles with a right-aligned count of notes.
- **Figure.** Plate, then an italic serif caption that states what the figure is.
- **Footer.** Serif mark, one row of links, copyright. No sitemap columns.

### 3.1 Course sidebar

The study panel shows **one course at a time**, not the track tree. Reference: LDEFF
(ldeff.io), where the panel names the course, counts "Lesson 3 of 25" and lists only that course's
sections, closing with the badge and the exam.

- Header: tier code in small muted, course title in serif.
- One line: `Lição N de M`, then a 6px progress track (`--surface-muted`) with an `--accent` fill,
  then `N de M concluídas`.
- The course's lessons, numbered, each with a real checkbox and its minutes. The current lesson is
  accent; finished ones step back to `--ink-muted`.
- Footer: previous and next course (only when they exist) and `Voltar para a trilha`.
- Under 64rem the panel is a drawer whose closed state still states the position (`Lição N de M`).

The track tree is not shown here. It belongs to `/tracks/[track]`.

Under the lessons, a tone-step band names what closes the course when that is not a checkbox:
`O curso termina em: <projeto>`. Finishing every lesson is not finishing the course.

### 3.2 Quiz

One component serves a lesson and a note's study material.

- Flow: introduction → one question at a time with a progress bar → no feedback between questions →
  score → review. The author decides whether the quiz can be retaken (`retake` in the quiz block).
- A question takes one answer or several (`type: single | multiple`); the answer set is always an
  array, so the shape does not change with the type.
- The result screen follows how Duolingo, Magoosh and Coursera close an assessment: a percentage as
  the headline, the fraction beside it, one verdict line that states only what is true, one bar
  segment per question, the question list as the door into review, then review and retake actions.
- Review shows every question, the right answer, the reader's answer and the explanation. Marks use a
  glyph (✓ / ×), never colour alone.

## 4. States

| State | Rendering |
| --- | --- |
| hover | ink darkens to `--accent` on links; filled action darkens 8% |
| focus-visible | 2px `--accent` outline, 3px offset, never removed |
| selected node | filled accent stop plus its label in accent serif |
| empty (no note, no cert) | the column states `Sem nota ligada` in `--ink-muted`; never a blank box |
| loading | none: the site is static, nothing streams |

## 5. Voice

- Sentence case for headings. No eyebrow labels above a heading.
- State the fact: track name, level, module count, what it requires. No metaphor in product copy.
- One sentence after a headline says what the thing is.
- Portuguese first, English second; both written, never machine-shaped.
- Never claim a feature the product does not have: there is no sign in and no GitHub sync.

## 6. Non-goals

- No icon cards, no pill badges, no gradient, no glass, no monospace labels, no `01 / 02 / 03`
  numbering, no decorative emoji.
- No dark theme until the components are settled.
- No animation beyond link feedback on the landing page; motion belongs to the workspace later.

---

## 7. Current status

- Chosen direction: **B · Manual** (2026-12-02), in production on every page.
- Course model recorded in `docs/adr/0001-course-and-lesson.md`: a module is a course, the lesson is
  the unit of study, a note is a reference entry.
- Components with states in Storybook: `Plate`, `SearchTrigger`, `LessonSidebar`.
- Pending: the course ending (three variants prototyped), the owner's module outcomes and lesson
  bodies, and the findings list. `docs/decisions-needed.md` is the queue.
