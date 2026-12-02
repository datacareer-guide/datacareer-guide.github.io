# ADR 0002 — A course is the middle of the hierarchy, whatever its source

- **Status:** proposed (needs the owner's yes/no)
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

## Open questions for the owner

1. Does a certification course also end on a project, or only on the exam? My reading: only the
   exam, since the vendor already defines the bar.
2. Do track courses keep "tiers" (101/201/301) as their only grouping, or does a tier become a course
   with several sub-courses?
