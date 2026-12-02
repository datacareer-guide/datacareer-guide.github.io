<script lang="ts">
  /**
   * The lesson's quiz: multiple choice, checked on demand, one explanation per
   * question. There are no open exercises in this product. Same question shape
   * the study decks use, so one mental model covers both.
   */
  import { pickLocalized, type Locale } from '@/lib/i18n';

  interface QuizOption {
    id: string;
    text: { pt: string; en: string };
  }

  interface QuizQuestion {
    id: string;
    question: { pt: string; en: string };
    options: QuizOption[];
    answer: string;
    explanation: { pt: string; en: string };
  }

  let {
    quiz,
    locale,
  }: {
    quiz: QuizQuestion[];
    locale: Locale;
  } = $props();

  const copy = $derived(
    locale === 'en'
      ? {
          title: 'Quiz',
          question: (n: number, m: number) => `Question ${n} of ${m}`,
          check: 'Check answer',
          next: 'Next question',
          again: 'Start over',
          correct: 'Right.',
          incorrect: 'Not this one.',
          why: 'Why',
          score: (right: number, total: number) => `${right} of ${total} right`,
        }
      : {
          title: 'Quiz',
          question: (n: number, m: number) => `Pergunta ${n} de ${m}`,
          check: 'Conferir',
          next: 'Próxima pergunta',
          again: 'Começar de novo',
          correct: 'Certo.',
          incorrect: 'Não é esta.',
          why: 'Por quê',
          score: (right: number, total: number) => `${right} de ${total} certas`,
        },
  );

  let index = $state(0);
  let chosen = $state<Record<string, string>>({});
  let revealed = $state<Record<string, boolean>>({});

  const question = $derived(quiz[index]);
  const selected = $derived(question === undefined ? undefined : chosen[question.id]);
  const checked = $derived(question !== undefined && revealed[question.id] === true);
  const right = $derived(
    quiz.filter((item) => chosen[item.id] !== undefined && chosen[item.id] === item.answer).length,
  );
  const finished = $derived(quiz.length > 0 && quiz.every((item) => revealed[item.id] === true));

  function choose(optionId: string): void {
    if (question === undefined || checked) return;
    chosen = { ...chosen, [question.id]: optionId };
  }

  function check(): void {
    if (question === undefined) return;
    revealed = { ...revealed, [question.id]: true };
  }

  function next(): void {
    index = Math.min(index + 1, quiz.length - 1);
  }

  function restart(): void {
    chosen = {};
    revealed = {};
    index = 0;
  }
</script>

{#if quiz.length > 0}
  <section class="quiz" aria-labelledby="dcg-lesson-quiz">
    <div class="head">
      <h2 id="dcg-lesson-quiz" class="t-head">{copy.title}</h2>
      <p class="t-small count tabular-nums">{copy.question(index + 1, quiz.length)}</p>
    </div>

    {#if question}
      <p class="prompt">{pickLocalized(question.question, locale)}</p>

      <ul class="options">
        {#each question.options as option (option.id)}
          {@const isAnswer = option.id === question.answer}
          {@const isChosen = selected === option.id}
          <li>
            <button
              type="button"
              class="option"
              class:chosen={isChosen}
              class:right={checked && isAnswer}
              class:wrong={checked && isChosen && !isAnswer}
              aria-pressed={isChosen}
              disabled={checked}
              onclick={() => choose(option.id)}
            >
              <span class="mark" aria-hidden="true"></span>
              <span>{pickLocalized(option.text, locale)}</span>
            </button>
          </li>
        {/each}
      </ul>

      {#if checked}
        <div class="feedback" role="status">
          <p class="verdict">{selected === question.answer ? copy.correct : copy.incorrect}</p>
          <p class="t-small why-label">{copy.why}</p>
          <p class="t-body why">{pickLocalized(question.explanation, locale)}</p>
        </div>
      {/if}

      <div class="actions">
        {#if !checked}
          <button type="button" class="btn" disabled={selected === undefined} onclick={check}>
            {copy.check}
          </button>
        {:else if index < quiz.length - 1}
          <button type="button" class="btn" onclick={next}>{copy.next}</button>
        {:else}
          <p class="t-small score tabular-nums">{copy.score(right, quiz.length)}</p>
          <button type="button" class="again t-small" onclick={restart}>{copy.again}</button>
        {/if}
      </div>
    {:else if finished}
      <p class="t-small score tabular-nums">{copy.score(right, quiz.length)}</p>
    {/if}
  </section>
{/if}

<style>
  .quiz {
    margin-block-start: var(--section-gap);
    max-inline-size: 42rem;
  }

  .head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
  }

  .count {
    margin: 0;
    color: var(--ink-muted);
  }

  .prompt {
    margin-block-start: 0.9rem;
    font-size: var(--step-lead);
    line-height: 1.35;
  }

  .options {
    list-style: none;
    margin: 1.25rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .option {
    display: grid;
    grid-template-columns: 0.9rem minmax(0, 1fr);
    gap: 0.7rem;
    align-items: start;
    inline-size: 100%;
    text-align: start;
    padding: 0.6rem 0.75rem;
    background: none;
    border: 0;
    color: var(--ink-secondary);
    font-size: var(--step-body);
    line-height: 1.45;
    cursor: pointer;
  }

  .option:hover:not(:disabled) {
    color: var(--ink);
  }

  .option:disabled {
    cursor: default;
  }

  .option .mark {
    margin-block-start: 0.5rem;
    inline-size: 8px;
    block-size: 8px;
    border: 1.5px solid var(--ink-muted);
    border-radius: 50%;
    flex: none;
  }

  .option.chosen .mark {
    background-color: var(--ink);
    border-color: var(--ink);
  }

  .option.right {
    color: var(--ink);
    background-color: var(--status-done-soft);
  }

  .option.right .mark {
    background-color: var(--status-done);
    border-color: var(--status-done);
  }

  .option.wrong {
    color: var(--ink);
    background-color: var(--status-progress-soft);
  }

  .option.wrong .mark {
    background-color: var(--status-progress);
    border-color: var(--status-progress);
  }

  .feedback {
    margin-block-start: 1.25rem;
  }

  .verdict {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: 1.0625rem;
  }

  .why-label {
    margin: 0.6rem 0 0;
    color: var(--ink-muted);
  }

  .why {
    margin: 0.15rem 0 0;
    color: var(--ink-secondary);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-block-start: 1.5rem;
  }

  .btn {
    min-height: 2.75rem;
    padding-inline: 1.15rem;
    background-color: var(--accent);
    color: var(--accent-fg);
    border: 0;
    font: inherit;
    font-weight: 500;
    cursor: pointer;
  }

  .btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .again {
    background: none;
    border: 0;
    padding: 0;
    color: var(--ink-muted);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }

  .score {
    margin: 0;
    color: var(--ink);
  }
</style>
