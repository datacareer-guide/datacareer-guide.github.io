<script lang="ts">
  /**
   * The only fixed thing on a lesson: one action that moves the reader forward.
   * While the quiz is unanswered it points at the quiz; once the quiz is done it
   * becomes the way to the next lesson. Content scrolls behind it.
   */
  import { studyState } from '@/lib/study-state.svelte';
  import type { Locale } from '@/lib/i18n';

  interface Props {
    lessonKey: string;
    /** Anchor of the quiz on this page, or null when the lesson has none. */
    quizAnchor: string | null;
    nextHref: string | null;
    nextTitle: string | null;
    previousHref: string | null;
    locale: Locale;
    /** Storybook and tests: pretend the quiz is done without touching storage. */
    initialDone?: boolean | null;
  }

  let {
    lessonKey,
    quizAnchor,
    nextHref,
    nextTitle,
    previousHref,
    locale,
    initialDone = null,
  }: Props = $props();

  const done = $derived(
    initialDone === null ? studyState.getStatus(lessonKey) === 'done' : initialDone,
  );

  const copy = $derived(
    locale === 'en'
      ? {
          previous: 'Previous',
          takeQuiz: 'Take the quiz',
          review: 'See the result',
          next: 'Next lesson',
          finish: 'End of the course',
        }
      : {
          previous: 'Anterior',
          takeQuiz: 'Responder o quiz',
          review: 'Ver resultado',
          next: 'Próxima lição',
          finish: 'Fim do curso',
        },
  );
</script>

<div class="footer">
  <div class="inner">
    <div class="side">
      {#if previousHref}
        <a class="previous" href={previousHref}>← {copy.previous}</a>
      {/if}
    </div>

    <div class="actions">
      {#if done && quizAnchor}
        <a class="secondary" href={quizAnchor}>{copy.review}</a>
      {/if}

      {#if done}
        {#if nextHref}
          <a class="primary" href={nextHref}>
            {copy.next}
            <span class="next-title">{nextTitle}</span>
          </a>
        {:else}
          <a class="primary" href="#dcg-course-end">{copy.finish}</a>
        {/if}
      {:else if quizAnchor}
        <a class="primary" href={quizAnchor}>{copy.takeQuiz}</a>
      {:else if nextHref}
        <a class="primary" href={nextHref}>
          {copy.next}
          <span class="next-title">{nextTitle}</span>
        </a>
      {/if}
    </div>
  </div>
</div>

<style>
  /* Fixed, so the way forward never scrolls away. The page reserves its height. */
  .footer {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
    z-index: 20;
    background-color: var(--surface);
  }

  .inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    max-inline-size: 78rem;
    margin-inline: auto;
    padding: 0.75rem var(--margin);
  }

  .side {
    min-inline-size: 8rem;
  }

  .previous {
    font-size: var(--step-small);
    color: var(--ink-secondary);
  }

  .previous:hover {
    color: var(--accent);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-inline-start: auto;
  }

  .primary {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 2.75rem;
    padding-inline: 1.15rem;
    background-color: var(--accent);
    color: var(--accent-fg);
    font-weight: 500;
  }

  .primary:hover {
    opacity: 0.92;
  }

  .next-title {
    max-inline-size: 18rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 400;
    opacity: 0.85;
    font-size: var(--step-small);
  }

  .secondary {
    font-size: var(--step-small);
    color: var(--ink-secondary);
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .secondary:hover {
    color: var(--accent);
  }

  @media (max-width: 48rem) {
    .next-title {
      display: none;
    }

    .side {
      min-inline-size: 0;
    }
  }
</style>
