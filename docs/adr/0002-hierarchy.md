# ADR 0002 — A course is the middle of the hierarchy, whatever its source

- **Status:** accepted 2026-12-02 (the owner confirmed the hierarchy and the endings)
- **Date:** 2026-12-02
- **Related:** `docs/adr/0001-course-and-lesson.md`

## Context

The owner's rule: the site's job is structure, patterns, templates and UI/UX; content is theirs and
never comes from the vault. With the course ending decided (a deliverable with criteria) and the
lesson assessed by a quiz, the missing piece is the object graph: today a course only exists as a
`module` inside a track YAML, while a certification is a separate collection that lists domains and
notes but teaches nothing.

The owner also said, correctly, that a certification course is still a course — the difference is
where its syllabus comes from: an official exam guide instead of a career track.

## Decision (proposed)

One object graph, five levels:

| Level | Object | Answers | Lives in |
| --- | --- | --- | --- |
| 1 | **Track** | "which route, in which order" | `src/content/tracks/*.yaml` |
| 2 | **Course** | "what I study as a block, and what it ends on" | a track module **or** a certification |
| 3 | **Lesson** | "what I do in 20 minutes" | `src/content/lessons/<locale>/*.md` |
| 4 | **Quiz** | "did it land" | `quiz:` in the lesson, or in a study deck |
| 5 | **Note** | "what this term means" | `src/content/notes/<locale>/*.md` |

A **Course** carries: title, summary, source (`track` or `certification`), optional tier, its
lessons in order, and an ending. The ending depends on the source:

- a track module ends on a **project**: scenario, deliverable, criteria;
- a certification course ends on an **exam**: the official guide, the domains, and practice
  questions per domain.

That is the only real asymmetry, and it comes from the subject, not from the software.

## Naming, in the interface

`Trilha` → `Curso` → `Lição` → `Quiz`. A note is `Nota`, and it is never a lesson: lessons cite
notes, notes do not teach. "Módulo" disappears from the interface; the word is `Curso`, and a
certification is a course too.

## URLs

| Surface | URL | Shows |
| --- | --- | --- |
| Track | `/tracks/<track>` | the tier plate and the courses in order |
| Course in a track | `/tracks/<track>/<course>` | syllabus, lessons, project |
| Certification course | `/certifications/<cert>` | domains as sections, lessons inside them, the exam |
| Lesson | `/lessons/<lesson>` | one lesson, with the sidebar scoped to its course |
| Note | `/notes/<slug>` | the reference entry and its graph |

All mirrored under `/en/`.

## Consequences

- `lessons` gains a `courseId` that may name a module id or a certification id; one helper resolves
  either, and `LessonSidebar` works unchanged because it already takes a course, not a track.
- Certification pages stop being a list of domains and become a course page: syllabus, lessons per
  domain, exam link, quiz. That is a rewrite of `CertificationView`.
- The word "módulo" leaves the copy in both locales.
- Nothing changes for notes.

## Alternatives rejected

- **Two parallel hierarchies** (tracks with modules, certifications with domains). It duplicates the
  lesson page, the sidebar, the progress store and the quiz, and the reader learns two words for the
  same thing.
- **Everything under a track**, with certifications as modules of a meta-track. It forces a career
  order onto an exam syllabus that follows a vendor's domains.

## The ending of a course (confirmed)

- **Track course:** ends on **one project** — scenario, deliverable, criteria. One per course, not
  one per lesson.
- **Certification course:** ends on a **simulado** (a mock exam built from the official domains).
  The real exam is not the site's responsibility; the site prepares, the vendor certifies.
- **Progress:** undecided. The question is whether the reader marks progress per lesson (today's
  checkbox in the sidebar) or per course. Both readings are compatible with this graph; the sidebar
  is the only place that changes.

## What is built

- `lessons.courseId` names a track module or a certification; `getCourse` resolves either and the
  lesson page works for both.
- A lesson may carry `domainId` when its course is a certification, so the certification page can
  group lessons by exam domain.
- The certification page is a course page: header with the exam facts (length, price, format,
  validity, languages) and the vendor links (exam guide PDF, registration, sample questions,
  official learning path, certification page), then the syllabus transcribed from the official
  guide — sections, weights and sub-areas, each with the vendor documentation that covers it —
  then lessons per domain when they exist, then the notes that cite the certification.
- The PDE page was rebuilt from the guide itself (5 pages, fetched 2026-12-02): five sections with
  their published weights, not the four invented before.
- A certification course ends on the exam: the lesson page shows the exam ending (guide, domains,
  weights) instead of a project.

## Next feature: simulados

A simulado is a course-ending assessment, not a lesson quiz. It needs what the lesson quiz
deliberately does not have: a bank of questions large enough to sample, a time limit or none, a
breakdown by domain (Magoosh's "result details" pattern), and a pass line taken from the vendor's
published score. Its result screen should reuse the quiz's result screen — percentage, verdict,
breakdown — adding the domain table.

What exists today: the `exams` collection (certId, time limit, pass score and scale, questions
grouped by domain), the route `/certifications/<cert>/simulado` in both locales, the facts block
(questions, domains, time, pass score) and the skeleton state while the bank is empty. The runner
reuses the lesson quiz for answering; the domain breakdown arrives with the first bank, because it
cannot be designed against no data.

## Open questions

1. Do track courses keep "tiers" (101/201/301) as their only grouping, or does a tier become a course
   with several sub-courses?
2. Progress per lesson or per course (above).
