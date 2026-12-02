<script lang="ts">
  /**
   * The study sidebar: one course at a time, not the whole track. The pattern is
   * LDEFF's (ldeff.io): the panel names the course, counts the lessons and shows
   * a progress bar, lists only that course's lessons, and closes with the way to
   * the neighbouring course. Progress is the shared localStorage `studyState`,
   * keyed by lesson slug, so a lesson marked here is marked in every locale.
   * Under 64rem the panel collapses to a drawer.
   */
  import { studyState } from '@/lib/study-state.svelte';

  export interface SidebarLesson {
    slug: string;
    title: string;
    href: string;
    minutes: number;
    /** A lesson without a body is part of the plan, not a destination. */
    ready?: boolean;
  }

  export interface SidebarCourseLink {
    title: string;
    href: string;
  }

  interface Props {
    locale: 'pt' | 'en';
    trackTitle: string;
    trackHref: string;
    courseTitle: string;
    courseCode: string;
    lessons: SidebarLesson[];
    currentSlug: string;
    previousCourse?: SidebarCourseLink | null;
    nextCourse?: SidebarCourseLink | null;
    /**
     * The course ends on something that is not a checkbox. When present, the
     * panel says so under the lessons, because finishing every lesson is not
     * finishing the course.
     */
    courseEndHref?: string | null;
    courseEndLabel?: string | null;
    /** Store key of the course project, so the panel can show its state. */
    courseEndKey?: string | null;
    /**
     * Storybook and tests pass a fixed list of finished lessons, so every state
     * can be seen without touching localStorage. Null reads the real store.
     */
    doneSlugs?: string[] | null;
  }

  let {
    locale,
    trackTitle,
    trackHref,
    courseTitle,
    courseCode,
    lessons,
    currentSlug,
    previousCourse = null,
    nextCourse = null,
    courseEndHref = null,
    courseEndLabel = null,
    courseEndKey = null,
    doneSlugs = null,
  }: Props = $props();

  let drawerOpen = $state(false);

  const isDone = (slug: string): boolean =>
    doneSlugs === null ? studyState.getStatus(slug) === 'done' : doneSlugs.includes(slug);

  const doneCount = $derived(lessons.filter((lesson) => isDone(lesson.slug)).length);
  const totalLessons = $derived(lessons.length);
  const percent = $derived(totalLessons === 0 ? 0 : Math.round((doneCount / totalLessons) * 100));
  const position = $derived(Math.max(lessons.findIndex((lesson) => lesson.slug === currentSlug), 0) + 1);

  const copy = $derived(
    locale === 'en'
      ? {
          panel: 'Course contents',
          toggle: 'Course contents',
          progress: (n: number, m: number) => `Lesson ${n} of ${m}`,
          done: (n: number, m: number) => `${n} of ${m} done`,
          min: 'min',
          soon: 'coming soon',
          course: 'Course',
          previous: 'Previous course',
          next: 'Next course',
          courseEnd: 'The course ends on',
          projectDone: 'marked as delivered',
          projectTodo: 'not marked yet',
          track: 'Back to the track',
        }
      : {
          panel: 'Conteúdo do curso',
          toggle: 'Conteúdo do curso',
          progress: (n: number, m: number) => `Lição ${n} de ${m}`,
          done: (n: number, m: number) => `${n} de ${m} concluídas`,
          min: 'min',
          soon: 'em breve',
          course: 'Curso',
          previous: 'Curso anterior',
          next: 'Próximo curso',
          courseEnd: 'O curso termina em',
          projectDone: 'marcado como entregue',
          projectTodo: 'ainda não marcado',
          track: 'Voltar para a trilha',
        },
  );

  function toggleLesson(slug: string, done: boolean): void {
    studyState.setStatus(slug, done ? 'done' : 'todo');
  }
</script>

<aside class="sidebar" aria-labelledby="dcg-sidebar-title">
  <h2 id="dcg-sidebar-title" class="sr-only">{copy.panel}</h2>

  <button
    type="button"
    class="drawer-toggle"
    aria-expanded={drawerOpen}
    aria-controls="dcg-sidebar-panel"
    onclick={() => (drawerOpen = !drawerOpen)}
  >
    <span>{copy.toggle}</span>
    <span class="drawer-count t-small tabular-nums">{copy.progress(position, totalLessons)}</span>
  </button>

  <div id="dcg-sidebar-panel" class="panel" class:open={drawerOpen}>
    <p class="course-code t-small tabular-nums">{courseCode}</p>
    <p class="course-title">{courseTitle}</p>

    <div class="progress">
      <p class="progress-label t-small tabular-nums">{copy.progress(position, totalLessons)}</p>
      <div
        class="progress-track"
        role="progressbar"
        aria-label={copy.done(doneCount, totalLessons)}
        aria-valuenow={doneCount}
        aria-valuemin={0}
        aria-valuemax={totalLessons}
      >
        <div class="progress-fill" style={`width: ${percent}%`}></div>
      </div>
      <p class="progress-done t-small tabular-nums">{copy.done(doneCount, totalLessons)}</p>
    </div>

    <ol class="lessons">
      {#each lessons as lesson, index (lesson.slug)}
        {@const done = isDone(lesson.slug)}
        <li class="lesson" class:done class:current={lesson.slug === currentSlug}>
          <input
            id={`lesson-${lesson.slug}`}
            type="checkbox"
            checked={done}
            disabled={lesson.ready === false}
            onchange={(event) => toggleLesson(lesson.slug, event.currentTarget.checked)}
          />
          <label for={`lesson-${lesson.slug}`}>
            <span class="lesson-index t-small tabular-nums">{index + 1}</span>
            <span class="lesson-body" class:not-ready={lesson.ready === false}>
              {#if lesson.ready === false}
                <span>{lesson.title}</span>
                <span class="lesson-minutes t-small">{copy.soon}</span>
              {:else}
                <a
                  href={lesson.href}
                  aria-current={lesson.slug === currentSlug ? 'page' : undefined}
                >
                  {lesson.title}
                </a>
                <span class="lesson-minutes t-small tabular-nums">{lesson.minutes} {copy.min}</span>
              {/if}
            </span>
          </label>
        </li>
      {/each}
    </ol>

    {#if courseEndHref && courseEndLabel}
      <p class="course-end">
        <a href={courseEndHref}>{copy.courseEnd}: {courseEndLabel}</a>
        <span class="course-end-state">
          {courseEndKey && studyState.getStatus(courseEndKey) === 'done' ? copy.projectDone : copy.projectTodo}
        </span>
      </p>
    {/if}

    <nav class="course-nav" aria-label={copy.course}>
      {#if previousCourse}
        <a class="course-link" href={previousCourse.href}>
          <span class="t-small course-link-label">{copy.previous}</span>
          <span class="course-link-title">{previousCourse.title}</span>
        </a>
      {/if}
      {#if nextCourse}
        <a class="course-link" href={nextCourse.href}>
          <span class="t-small course-link-label">{copy.next}</span>
          <span class="course-link-title">{nextCourse.title}</span>
        </a>
      {/if}
      <a class="t-small track-link" href={trackHref}>{copy.track}: {trackTitle}</a>
    </nav>
  </div>
</aside>

<style>
  /* Separates from the article by a tone step, never a border. */
  .sidebar {
    background-color: var(--surface);
    padding: clamp(1rem, 2.5vw, 1.5rem);
  }

  .drawer-toggle {
    display: none;
    width: 100%;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    min-height: 44px;
    background: none;
    border: 0;
    padding: 0;
    color: var(--ink);
    font-family: var(--font-serif), serif;
    font-size: var(--step-lead);
    font-weight: 600;
    text-align: start;
  }

  .drawer-toggle:hover {
    color: var(--accent);
  }

  .drawer-count {
    color: var(--ink-muted);
    font-family: var(--font-sans), sans-serif;
    font-weight: 400;
  }

  .course-code {
    margin: 0;
    color: var(--ink-muted);
  }

  .course-title {
    margin: 0.1rem 0 0;
    font-family: var(--font-serif), serif;
    font-size: 1.25rem;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  .progress {
    margin-block-start: 0.9rem;
  }

  .progress-label,
  .progress-done {
    margin: 0;
    color: var(--ink-muted);
  }

  .progress-track {
    margin-block-start: 0.4rem;
    height: 6px;
    background-color: var(--surface-muted);
  }

  .progress-fill {
    height: 100%;
    background-color: var(--accent);
    transition: width 220ms ease-out;
  }

  .progress-done {
    margin-block-start: 0.3rem;
  }

  .lessons {
    list-style: none;
    margin: 1.25rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
  }

  .lesson {
    display: grid;
    grid-template-columns: 1rem minmax(0, 1fr);
    gap: 0.6rem;
    align-items: start;
    padding-block: 0.3rem;
  }

  .lesson input {
    inline-size: 1rem;
    block-size: 1rem;
    margin-block-start: 0.18rem;
    accent-color: var(--accent);
  }

  .lesson label {
    display: grid;
    grid-template-columns: 1.35rem minmax(0, 1fr);
    gap: 0.35rem;
    cursor: pointer;
  }

  .lesson-index {
    color: var(--ink-muted);
    padding-block-start: 0.1rem;
  }

  .lesson-body {
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
  }

  .lesson-body a {
    color: var(--ink);
  }

  .lesson-body a:hover {
    color: var(--accent);
  }

  .lesson.current .lesson-body a {
    color: var(--accent);
    font-weight: 500;
  }

  .lesson-body.not-ready {
    color: var(--ink-muted);
  }

  .lesson.done .lesson-body a {
    color: var(--ink-muted);
  }

  .lesson-minutes {
    color: var(--ink-muted);
  }

  .course-end {
    margin: 1.5rem 0 0;
    padding-block-start: 1rem;
    background-color: var(--surface-muted);
    margin-inline: calc(clamp(1rem, 2.5vw, 1.5rem) * -1);
    padding-inline: clamp(1rem, 2.5vw, 1.5rem);
    padding-block-end: 0.9rem;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  .course-end a {
    color: var(--ink);
  }

  .course-end a {
    display: block;
  }

  .course-end a:hover {
    color: var(--accent);
  }

  .course-end-state {
    display: block;
    margin-block-start: 0.15rem;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  .course-nav {
    margin-block-start: 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.9rem;
  }

  .course-link {
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
  }

  .course-link-label {
    color: var(--ink-muted);
  }

  .course-link-title {
    font-family: var(--font-serif), serif;
    font-size: 1.0625rem;
  }

  .course-link:hover .course-link-title {
    color: var(--accent);
  }

  .track-link {
    color: var(--ink-muted);
  }

  .track-link:hover {
    color: var(--accent);
  }

  @media (max-width: 63.99rem) {
    .sidebar {
      padding: 0;
      background-color: transparent;
    }

    .drawer-toggle {
      display: flex;
    }

    .panel {
      display: none;
      margin-block-start: 0.75rem;
      background-color: var(--surface);
      padding: 1rem;
    }

    .panel.open {
      display: block;
    }
  }

  @media (min-width: 64rem) {
    .panel {
      display: block;
    }
  }
</style>
