# ADR 0001 — A course is a module, and its unit is the lesson

- **Status:** accepted (structure validated; content pending)
- **Date:** 2026-12-02
- **Supersedes:** nothing. Extends the direction recorded in `DESIGN.md`.

## Context

The site shipped a track page and a set of atomic notes. The owner's verdict was
precise: "hoje eu não estou vendo isso como um curso, um conjunto de aulas. hoje
parece uma lista (o roadmap) e algumas notas aleatórias." Two objects existed
(a syllabus and a glossary) and the object a reader actually studies was missing.

The references the owner brought point the same way: LDEFF shows one course at a
time with "Lesson 3 of 25" and closes with a badge and an exam; DataTalksClub runs
7 weeks of modules plus 3 weeks of project plus a certification; Gabriel Greco
splits 728 lessons into parts.

## Decision

1. **Lesson is the unit of study.** A lesson has a goal (what you can do when it
   ends), a duration of roughly 20 minutes, a multiple-choice quiz, the primary
   sources it teaches from, and a body in Markdown. It lives in
   `src/content/lessons/<locale>/`. There are no open exercises: the owner ruled
   them out, and the project at the end of a course is where work happens.
2. **A module is a course.** Three to six lessons plus a deliverable. The module
   declares the contract (`outcome.can`, `outcome.deliverable`, `outcome.effort`),
   which the owner writes.
3. **A note is a reference entry, never a lesson.** Lessons cite notes; notes do
   not teach. The graph is what ties them: a note can feed a lesson and an exam
   domain at once.
4. **The sidebar shows one course at a time.** Course title, `Lição N de M`, a
   progress bar backed by the existing `studyState`, that course's lessons with a
   checkbox each, then the neighbouring course. The track tree belongs to the
   track page.
5. **The atlas is navigation, not study.** It answers "which route", and it is
   never the place where content is read.

## Consequences

- Content work multiplies: every module needs 3-6 lessons, and every lesson needs
  a body the owner writes. That is the cost of having a course.
- The lesson page can carry study affordances the note page never could: position
  in the course, next step, exercise, sources.
- `studyState` keys lessons by slug, so progress survives a locale switch and
  needs no new store.
- Seeding one module (de-101-databases, 3 lessons) proved the shape; the other 29
  modules are empty on purpose, and `bun run content:gaps` reports them.

## Alternatives rejected

- **Keep notes as the content and call the track a course.** It is what shipped,
  and the owner rejected it: a list of lessons without a body is a syllabus.
- **One long page per module.** Loses the position, the exercise and the progress
  per lesson; the sidebar has nothing to count.
- **Show the whole track tree in the sidebar** (the first implementation). It
  reads as a site map next to a single lesson, and the reader cannot tell which
  course they are in.

## Course ending (decided 2026-12-02)

A course ends on its **deliverable**, not on a badge or a recap. The last lesson shows the
project's scenario, what the reader hands in, and a short "it is right when" checklist they run
against their own work, followed by the certification that covers the course and the next course.

Evidence: Learn to Cloud closes each topic on a verified submission ("progress means more than
checking off lessons"); DataTalksClub Zoomcamp closes on a final project with peer review and
issues the certificate only for a project delivered in a cohort. Neither rewards ticking lessons,
so the `3/3` seal prototype was discarded. The project schema therefore carries
`deliverable` and `criteria`, matching the scenario/deliverable/criteria shape the owner already
writes by hand.
- Should a lesson without a written body appear at all, or stay hidden until it
  has one? Current behaviour: it appears and says the body is pending.
