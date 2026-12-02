<script lang="ts">
  /**
   * Note / Flashcards / Quiz tabs.
   *
   * The note panel is server-rendered Astro slot content: it stays mounted and
   * is only hidden, because destroying the slot would drop the island's own
   * HTML and any focus inside the prose.
   */
  import { ArrowLeft, ArrowRight, Check, CircleX, RotateCcw } from '@lucide/svelte';
  import type { Snippet } from 'svelte';

  import Badge from '@/components/ui/Badge.svelte';
  import Button from '@/components/ui/Button.svelte';
  import type { StudyFlashcard, StudyQuizQuestion } from '@/lib/graph';
  import { pickLocalized, t, type Locale } from '@/lib/i18n';
  import { cn } from '@/lib/utils';

  type TabValue = 'note' | 'flashcards' | 'quiz';

  let {
    locale,
    flashcards = [],
    quiz = [],
    children,
  }: {
    locale: Locale;
    flashcards?: StudyFlashcard[];
    quiz?: StudyQuizQuestion[];
    children?: Snippet;
  } = $props();

  const tabs: { value: TabValue; label: string; count?: number }[] = $derived([
    { value: 'note', label: t(locale, 'study.note') },
    { value: 'flashcards', label: t(locale, 'study.flashcards'), count: flashcards.length },
    { value: 'quiz', label: t(locale, 'study.quiz'), count: quiz.length },
  ]);

  const groupLabel = $derived(locale === 'en' ? 'Study material' : 'Material de estudo');

  let active = $state<TabValue>('note');
  let tabEls: HTMLButtonElement[] = [];

  function onTabKeydown(event: KeyboardEvent, index: number): void {
    const last = tabs.length - 1;
    let next: number | null = null;
    if (event.key === 'ArrowRight') next = index === last ? 0 : index + 1;
    else if (event.key === 'ArrowLeft') next = index === 0 ? last : index - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = last;
    if (next === null) return;
    event.preventDefault();
    active = tabs[next].value;
    tabEls[next]?.focus();
  }

  let cardIndex = $state(0);
  let flipped = $state(false);
  const card = $derived(flashcards[cardIndex]);

  function moveCard(delta: number): void {
    const total = flashcards.length;
    if (total === 0) return;
    cardIndex = (cardIndex + delta + total) % total;
    flipped = false;
  }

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

  const difficultyVariant = $derived(
    card?.difficulty === 'easy' ? 'done' : card?.difficulty === 'hard' ? 'branch' : 'progress',
  );

  let questionIndex = $state(0);
  let answers = $state<Record<string, string>>({});
  let revealed = $state<Record<string, boolean>>({});

  const question = $derived(quiz[questionIndex]);
  const checked = $derived(question !== undefined && revealed[question.id] === true);
  const selected = $derived(question === undefined ? undefined : answers[question.id]);
  const answeredCount = $derived(quiz.filter((item) => revealed[item.id] === true).length);
  const score = $derived(
    quiz.filter((item) => revealed[item.id] === true && answers[item.id] === item.answer).length,
  );
  const allAnswered = $derived(quiz.length > 0 && answeredCount === quiz.length);

  function selectOption(questionId: string, optionId: string): void {
    if (revealed[questionId] === true) return;
    answers = { ...answers, [questionId]: optionId };
  }

  function checkAnswer(questionId: string): void {
    if (answers[questionId] === undefined) return;
    revealed = { ...revealed, [questionId]: true };
  }

  function moveQuestion(delta: number): void {
    const total = quiz.length;
    if (total === 0) return;
    questionIndex = (questionIndex + delta + total) % total;
  }

  function resetQuiz(): void {
    answers = {};
    revealed = {};
    questionIndex = 0;
  }
</script>

<div class="flex min-w-0 flex-col gap-4">
  <div
    role="tablist"
    aria-label={groupLabel}
    class="flex min-w-0 flex-wrap items-center gap-1 border-b border-border"
  >
    {#each tabs as tab, index (tab.value)}
      <button
        type="button"
        role="tab"
        id={`dcg-tab-${tab.value}`}
        aria-selected={active === tab.value}
        aria-controls={`dcg-panel-${tab.value}`}
        tabindex={active === tab.value ? 0 : -1}
        bind:this={tabEls[index]}
        onclick={() => (active = tab.value)}
        onkeydown={(event) => onTabKeydown(event, index)}
        class={cn(
          '-mb-px inline-flex min-h-10 items-center gap-2 rounded-t-control border-b-2 px-3',
          'text-sm font-medium coarse:min-h-11',
          active === tab.value
            ? 'border-accent text-ink'
            : 'border-transparent text-ink-secondary hover:text-ink',
        )}
      >
        {tab.label}
        {#if tab.count !== undefined}
          <span class="tabular-nums text-xs text-ink-muted">{tab.count}</span>
        {/if}
      </button>
    {/each}
  </div>

  <!--
    The note panel keeps its server-rendered slot. `hidden` toggles visibility
    only; the DOM node and everything inside it survives every tab switch.
  -->
  <div
    id="dcg-panel-note"
    role="tabpanel"
    aria-labelledby="dcg-tab-note"
    tabindex={0}
    hidden={active !== 'note'}
    class="min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
  >
    {@render children?.()}
  </div>

  <div
    id="dcg-panel-flashcards"
    role="tabpanel"
    aria-labelledby="dcg-tab-flashcards"
    tabindex={0}
    hidden={active !== 'flashcards'}
    class="min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
  >
    {#if flashcards.length === 0 || card === undefined}
      <p class="text-sm text-ink-muted">{t(locale, 'study.empty')}</p>
    {:else}
      <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between gap-3">
          <span class="tabular-nums font-mono text-xs text-ink-muted">
            {cardIndex + 1} {t(locale, 'study.cardOf')} {flashcards.length}
          </span>
          <Badge variant={difficultyVariant}>{difficultyLabel}</Badge>
        </div>

        <button
          type="button"
          onclick={() => (flipped = !flipped)}
          aria-label={t(locale, 'study.flipCard')}
          class="min-h-32 w-full rounded-card border border-border-strong bg-surface p-4 text-left hover:border-accent-border"
        >
          <span class="block text-xs uppercase tracking-[0.08em] text-ink-muted">
            {flipped ? t(locale, 'study.showAnswer') : t(locale, 'study.flipCard')}
          </span>
          <span class="mt-2 block text-sm leading-6 text-ink">
            {flipped ? pickLocalized(card.back, locale) : pickLocalized(card.front, locale)}
          </span>
        </button>

        <div class="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onclick={() => moveCard(-1)}>
            <ArrowLeft class="size-4" aria-hidden="true" focusable="false" />
            {t(locale, 'study.previous')}
          </Button>
          <Button variant="secondary" size="sm" onclick={() => (flipped = !flipped)}>
            {flipped ? t(locale, 'study.flipCard') : t(locale, 'study.showAnswer')}
          </Button>
          <Button variant="outline" size="sm" onclick={() => moveCard(1)}>
            {t(locale, 'study.next')}
            <ArrowRight class="size-4" aria-hidden="true" focusable="false" />
          </Button>
        </div>
      </div>
    {/if}
  </div>

  <div
    id="dcg-panel-quiz"
    role="tabpanel"
    aria-labelledby="dcg-tab-quiz"
    tabindex={0}
    hidden={active !== 'quiz'}
    class="min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
  >
    {#if quiz.length === 0 || question === undefined}
      <p class="text-sm text-ink-muted">{t(locale, 'study.empty')}</p>
    {:else}
      <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between gap-3">
          <span class="tabular-nums font-mono text-xs text-ink-muted">
            {questionIndex + 1} {t(locale, 'study.cardOf')} {quiz.length}
          </span>
          <span class="tabular-nums font-mono text-xs text-ink-muted">
            {t(locale, 'study.score')} {score}/{quiz.length}
          </span>
        </div>

        <p class="text-sm font-medium leading-6 text-ink">
          {pickLocalized(question.question, locale)}
        </p>

        <ul class="flex flex-col gap-1.5">
          {#each question.options as option (option.id)}
            {@const isAnswer = option.id === question.answer}
            {@const isChosen = selected === option.id}
            <li>
              <label
                class={cn(
                  'flex min-h-10 cursor-pointer items-start gap-2 rounded-card border px-3 py-2 text-sm leading-6 coarse:min-h-11',
                  checked && isAnswer
                    ? 'border-done-border bg-done-soft text-done'
                    : checked && isChosen
                      ? 'border-progress-border bg-progress-soft text-progress'
                      : 'border-border bg-surface text-ink-secondary hover:border-border-strong',
                )}
              >
                <input
                  type="radio"
                  name={`dcg-quiz-${question.id}`}
                  value={option.id}
                  checked={isChosen}
                  disabled={checked}
                  onchange={() => selectOption(question.id, option.id)}
                  class="mt-1 size-4 shrink-0 accent-accent"
                />
                <span class="min-w-0">
                  {pickLocalized(option.text, locale)}
                  {#if checked && isAnswer}
                    <span class="ml-1 inline-flex items-center gap-1 text-xs font-medium">
                      <Check class="size-3.5" aria-hidden="true" focusable="false" />
                      {t(locale, 'study.correct')}
                    </span>
                  {:else if checked && isChosen}
                    <span class="ml-1 inline-flex items-center gap-1 text-xs font-medium">
                      <CircleX class="size-3.5" aria-hidden="true" focusable="false" />
                      {t(locale, 'study.incorrect')}
                    </span>
                  {/if}
                </span>
              </label>
            </li>
          {/each}
        </ul>

        {#if checked}
          <div class="rounded-card border border-border bg-surface-muted p-3">
            <p class="text-xs font-medium text-ink">{t(locale, 'study.showAnswer')}</p>
            <p class="mt-1 text-sm leading-6 text-ink-secondary">
              {pickLocalized(question.explanation, locale)}
            </p>
          </div>
        {/if}

        <div class="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onclick={() => moveQuestion(-1)}>
            <ArrowLeft class="size-4" aria-hidden="true" focusable="false" />
            {t(locale, 'study.previous')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={checked || selected === undefined}
            onclick={() => checkAnswer(question.id)}
          >
            {t(locale, 'study.checkAnswer')}
          </Button>
          <Button variant="outline" size="sm" onclick={() => moveQuestion(1)}>
            {t(locale, 'study.next')}
            <ArrowRight class="size-4" aria-hidden="true" focusable="false" />
          </Button>
          <Button variant="ghost" size="sm" onclick={resetQuiz}>
            <RotateCcw class="size-4" aria-hidden="true" focusable="false" />
            {locale === 'en' ? 'Restart' : 'Reiniciar'}
          </Button>
        </div>

        {#if allAnswered}
          <p role="status" class="tabular-nums text-sm font-medium text-ink">
            {t(locale, 'study.score')}: {score} {t(locale, 'study.cardOf')} {quiz.length}
          </p>
        {/if}
      </div>
    {/if}
  </div>
</div>
