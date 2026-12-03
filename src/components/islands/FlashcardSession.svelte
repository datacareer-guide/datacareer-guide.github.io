<script lang="ts">
  import { untrack } from 'svelte';
  import { ArrowLeft, ArrowRight } from '@lucide/svelte';

  import Button from '@/components/ui/Button.svelte';
  import type { StudyFlashcard } from '@/lib/graph';
  import {
    createSession,
    currentCardId,
    hide,
    isFinished,
    move,
    recordVerdict,
    reveal,
    storageKey,
    summary,
    verdictToStatus,
    type Verdict,
  } from '@/lib/flashcard-session';
  import { pickLocalized, type Locale } from '@/lib/i18n';
  import { studyState } from '@/lib/study-state.svelte';

  let {
    studyId,
    cards,
    locale,
    deckHref,
    initialVerdicts = {},
  }: {
    studyId: string;
    cards: StudyFlashcard[];
    locale: Locale;
    deckHref: string;
    /** Seeds a resumed/finished pass; used by Storybook to render the finished state. */
    initialVerdicts?: Record<string, Verdict>;
  } = $props();

  const cardIds = $derived(cards.map((card) => card.id));
  let session = $state(untrack(() => createSession(cardIds, initialVerdicts)));

  const currentId = $derived(currentCardId(session));
  const card = $derived(cards.find((item) => item.id === currentId));
  const finished = $derived(isFinished(session));
  const counts = $derived(summary(session));

  const copy = $derived(
    locale === 'en'
      ? {
          front: 'Front',
          back: 'Answer',
          reveal: 'Reveal answer',
          hide: 'Hide answer',
          sabia: 'Knew it',
          revisar: 'Review',
          of: 'of',
          previous: 'Previous',
          next: 'Next',
          keys: 'Space or Enter reveals · 1 knew it · 2 review · ← goes back',
          summaryTitle: 'Session done',
          summaryLead: 'One pass through the deck, with your verdicts below.',
          sabiaCount: 'knew',
          revisarCount: 'to review',
          backToDeck: 'Back to the deck',
          restart: 'Study again',
          empty: 'This deck has no cards yet.',
        }
      : {
          front: 'Frente',
          back: 'Verso',
          reveal: 'Revelar resposta',
          hide: 'Esconder resposta',
          sabia: 'Sabia',
          revisar: 'Revisar',
          of: 'de',
          previous: 'Anterior',
          next: 'Próxima',
          keys: 'Espaço ou Enter revela · 1 sabia · 2 revisar · ← volta',
          summaryTitle: 'Sessão concluída',
          summaryLead: 'Uma passada pelo baralho, com seus vereditos abaixo.',
          sabiaCount: 'sabidas',
          revisarCount: 'para revisar',
          backToDeck: 'Voltar ao baralho',
          restart: 'Estudar de novo',
          empty: 'Este baralho ainda não tem cartas.',
        },
  );

  const difficultyLabel = $derived(
    card?.difficulty === 'easy'
      ? locale === 'en'
        ? 'Easy'
        : 'Fácil'
      : card?.difficulty === 'hard'
        ? locale === 'en'
          ? 'Hard'
          : 'Difícil'
        : locale === 'en'
          ? 'Medium'
          : 'Médio',
  );

  function setVerdict(verdict: Verdict): void {
    if (finished) return;
    const id = currentCardId(session);
    if (id === undefined) return;
    studyState.setStatus(storageKey(studyId, id), verdictToStatus(verdict));
    session = recordVerdict(session, verdict);
  }

  function toggleReveal(): void {
    session = session.revealed ? hide(session) : reveal(session);
  }

  function moveCard(delta: number): void {
    session = move(session, delta);
  }

  function restart(): void {
    session = createSession(cardIds);
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.repeat) return;
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

    if (finished) return;

    switch (event.key) {
      case '1':
        event.preventDefault();
        setVerdict('sabia');
        break;
      case '2':
        event.preventDefault();
        setVerdict('revisar');
        break;
      case 'ArrowLeft':
        event.preventDefault();
        moveCard(-1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        moveCard(1);
        break;
      case ' ':
      case 'Enter':
        // A focused button/action already handles Space/Enter natively.
        if (tag === 'button' || tag === 'a') return;
        event.preventDefault();
        toggleReveal();
        break;
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="flex flex-col gap-4">
  {#if finished}
    <div class="flex flex-col gap-3" role="status">
      <p class="t-head">{copy.summaryTitle}</p>
      <p class="t-lead text-ink-secondary">{copy.summaryLead}</p>
      <dl class="flex flex-wrap gap-x-10 gap-y-4 tabular-nums">
        <div>
          <dt class="t-small text-ink-muted">{copy.sabiaCount}</dt>
          <dd class="t-head">{counts.sabia}</dd>
        </div>
        <div>
          <dt class="t-small text-ink-muted">{copy.revisarCount}</dt>
          <dd class="t-head">{counts.revisar}</dd>
        </div>
      </dl>
      <div class="flex flex-wrap items-center gap-2">
        <Button href={deckHref}>{copy.backToDeck}</Button>
        <Button variant="outline" onclick={restart}>{copy.restart}</Button>
      </div>
    </div>
  {:else if card}
    <div class="flex items-center justify-between gap-3">
      <span class="tabular-nums t-small text-ink-muted">
        {session.index + 1} {copy.of} {cards.length}
      </span>
      <span class="t-small text-ink-muted">{difficultyLabel}</span>
    </div>

    <div class="card" class:revealed={session.revealed}>
      <p class="t-small card-side">{session.revealed ? copy.back : copy.front}</p>
      <p class="card-text">
        {session.revealed ? pickLocalized(card.back, locale) : pickLocalized(card.front, locale)}
      </p>
    </div>

    {#if session.revealed}
      <div class="actions">
        <Button variant="primary" size="md" onclick={() => setVerdict('sabia')}>
          {copy.sabia}
        </Button>
        <Button variant="outline" size="md" onclick={() => setVerdict('revisar')}>
          {copy.revisar}
        </Button>
      </div>
    {:else}
      <div class="actions">
        <Button variant="primary" size="md" onclick={toggleReveal}>
          {copy.reveal}
          <kbd class="key">Space</kbd>
        </Button>
      </div>
    {/if}

    <p class="t-small keys">{copy.keys}</p>
  {:else}
    <p class="t-small text-ink-muted">{copy.empty}</p>
  {/if}
</div>

<style>
  .card {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    margin-block: 1.25rem;
    padding: clamp(1.25rem, 3vw, 2rem);
    background-color: var(--surface);
    min-block-size: 9rem;
  }

  .card-side {
    margin: 0;
    color: var(--ink-muted);
  }

  .card-text {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: clamp(1.2rem, 1.9vw, 1.5rem);
    line-height: 1.3;
    color: var(--ink);
  }

  .revealed .card-text {
    font-family: inherit;
    font-size: var(--step-body);
    line-height: 1.55;
    color: var(--ink-secondary);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .key {
    margin-inline-start: 0.5rem;
    padding: 0.05rem 0.4rem;
    border: 1px solid color-mix(in srgb, var(--accent-fg) 45%, transparent);
    border-radius: 3px;
    font-size: 0.7rem;
    letter-spacing: 0.04em;
  }

  .keys {
    margin-block-start: 1.25rem;
    color: var(--ink-muted);
  }
</style>
