<script lang="ts">
  /**
   * The only fixed thing on a lesson: one action that moves the reader forward.
   * While the quiz is unanswered it points at the quiz; once the quiz is done it
   * becomes the way to the next lesson. Content scrolls behind it.
   */
  import { primaryAction, showsRetake, type FooterState } from '@/lib/lesson-footer';
  import { studyState } from '@/lib/study-state.svelte';
  import type { Locale } from '@/lib/i18n';

  interface Props {
    lessonKey: string;
    /** The quiz step, or null when the lesson has no quiz. */
    quizHref: string | null;
    nextHref: string | null;
    nextTitle: string | null;
    /** Where the last lesson sends the reader: the course page. */
    endHref?: string | null;
    previousHref: string | null;
    /** The site footer's links ride in the same bar, so nothing is missing. */
    links: { label: string; href: string; external?: boolean }[];
    locale: Locale;
    /** Storybook and tests: pretend the quiz is done without touching storage. */
    initialDone?: boolean | null;
    /** On the quiz step the only forward action is the next lesson. */
    variant?: 'lesson' | 'quiz';
  }

  let {
    lessonKey,
    quizHref,
    nextHref,
    nextTitle,
    endHref = null,
    previousHref,
    links,
    locale,
    initialDone = null,
    variant = 'lesson',
  }: Props = $props();

  const done = $derived(
    initialDone === null ? studyState.getStatus(lessonKey) === 'done' : initialDone,
  );

  const state = $derived<FooterState>({ done, variant, quizHref, nextHref, endHref });
  const action = $derived(primaryAction(state));

  const copy = $derived(
    locale === 'en'
      ? {
          previous: 'Previous',
          takeQuiz: 'Take the quiz',
          review: 'Retake the quiz',
          next: 'Next lesson',
          finish: 'Go to the course',
          cookies: 'Cookies',
          answering: 'Answer every question to finish',
          backToLesson: 'Back to the lesson',
        }
      : {
          previous: 'Anterior',
          takeQuiz: 'Responder o quiz',
          review: 'Refazer o quiz',
          next: 'Próxima lição',
          finish: 'Ir para o curso',
          cookies: 'Cookies',
          answering: 'Responda todas para concluir',
          backToLesson: 'Voltar para a lição',
        },
  );
</script>

<div class="footer">
  <div class="inner">
    <div class="side">
      {#if previousHref}
        <a class="previous" href={previousHref}>
          ← {variant === 'quiz' ? copy.backToLesson : copy.previous}
        </a>
      {:else}
        <ul class="links">
          {#each links as link (link.href)}
            <li>
              <a
                href={link.href}
                rel={link.external ? 'noreferrer noopener' : undefined}
                target={link.external ? '_blank' : undefined}>{link.label}</a>
            </li>
          {/each}
          <li>
            <button type="button" data-dcg-consent-settings>{copy.cookies}</button>
          </li>
        </ul>
      {/if}
    </div>

    <div class="actions">
      {#if showsRetake(state)}
        <a class="secondary" href={quizHref}>{copy.review}</a>
      {/if}

      {#if action.kind === 'waiting'}
        <span class="waiting">{copy.answering}</span>
      {:else if action.kind === 'takeQuiz'}
        <a class="primary" href={action.href}>{copy.takeQuiz}</a>
      {:else if action.kind === 'next'}
        <a class="primary" href={action.href}>
          {copy.next}
          <span class="next-title">{nextTitle}</span>
        </a>
      {:else if action.kind === 'end'}
        <a class="primary" href={action.href}>{copy.finish}</a>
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

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  .links a:hover,
  .links button:hover {
    color: var(--accent);
  }

  .links button {
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    color: inherit;
    cursor: pointer;
    text-align: start;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-inline-start: auto;
  }

  .primary {
    display: inline-flex;
    white-space: nowrap;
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

  .waiting {
    font-size: var(--step-small);
    color: var(--ink-muted);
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
    .waiting {
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  .next-title {
      display: none;
    }

    .side {
      min-inline-size: 0;
    }

    /* On a phone the bar keeps the one link that has nowhere else to live. */
    .links li:not(:last-child) {
      display: none;
    }
  }
</style>
