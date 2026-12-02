<script lang="ts">
  /**
   * The way out of a lesson is earned: it appears once the quiz is done. The
   * check happens in the browser, because that is where the progress lives, so
   * the server renders the locked state and hydration can open it.
   */
  import { studyState } from '@/lib/study-state.svelte';
  import type { Locale } from '@/lib/i18n';

  interface Props {
    href: string;
    title: string;
    lessonKey: string;
    /** A lesson with no quiz has nothing to finish. */
    gated: boolean;
    locale: Locale;
  }

  let { href, title, lessonKey, gated, locale }: Props = $props();

  const done = $derived(!gated || studyState.getStatus(lessonKey) === 'done');

  const copy = $derived(
    locale === 'en'
      ? { next: 'Next', locked: 'Finish the quiz to move on' }
      : { next: 'Próxima', locked: 'Conclua o quiz para seguir' },
  );
</script>

{#if done}
  <a class="link" href={href}>
    <span class="label">{copy.next}</span>
    <span class="title">{title}</span>
    <span aria-hidden="true">→</span>
  </a>
{:else}
  <p class="locked">
    <span class="label">{copy.next}</span>
    <span>{copy.locked}</span>
  </p>
{/if}

<style>
  .link {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.1rem;
    text-align: end;
  }

  .link:hover .title {
    color: var(--accent);
  }

  .label,
  .locked {
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  .title {
    font-family: var(--font-serif), serif;
    font-size: 1.0625rem;
  }

  .locked {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.1rem;
    margin: 0;
    max-inline-size: 16rem;
    text-align: end;
  }
</style>
