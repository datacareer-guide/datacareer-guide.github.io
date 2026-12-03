<script lang="ts">
  /**
   * The quiz: one component for a lesson and for a note's study material.
   *
   * Flow, decided with the owner: answer, go to the next question, no feedback
   * between questions. When every question is answered the score appears, with a
   * separate review that shows each question, what you answered, the right answer
   * and the explanation. A question can take one answer or several, and the
   * answer set is always an array so the shape never changes with the type.
   */
  import { untrack } from 'svelte';

  import { studyState } from '@/lib/study-state.svelte';

  import { gradeExam } from '@/lib/exam-result';
  import { pickLocalized, type Locale } from '@/lib/i18n';

  export type QuizQuestionType = 'single' | 'multiple';

  interface QuizOption {
    id: string;
    text: { pt: string; en: string };
  }

  interface QuizLink {
    label: string;
    href: string;
    external?: boolean;
  }

  interface QuizQuestion {
    id: string;
    /** Which exam domain the question belongs to; set only for a simulado. */
    domainId?: string;
    type?: QuizQuestionType;
    question: { pt: string; en: string };
    options: QuizOption[];
    answers: string[];
    explanation: { pt: string; en: string };
    /** Where to go after reading the explanation: ours first, then the source. */
    links?: QuizLink[];
  }

  interface QuizBlock {
    /** The author decides whether the quiz can be taken again. */
    retake: boolean;
    questions: QuizQuestion[];
  }

  /** One exam domain with its reader-facing title, for the simulado result. */
  interface ExamResultDomain {
    id: string;
    title: { pt: string; en: string };
  }

  /** The exam part of a simulado: its domains and the vendor's cut score. */
  interface ExamResultOptions {
    domains: ExamResultDomain[];
    passScore?: number;
    passScoreScale?: number;
  }

  interface Props {
    quiz: QuizBlock | null | undefined;
    locale: Locale;
    title?: string;
    /**
     * Storybook and tests seed the flow so every phase is visible without
     * clicking through it. Null starts at the introduction.
     */
    initialPhase?: Phase | null;
    initialPicked?: Record<string, string[]> | null;
    initialIndex?: number;
    /** A simulado may be timed; a lesson quiz never is. */
    timeLimitMinutes?: number | null;
    /** Start answering straight away, for a dedicated run route. */
    autostart?: boolean;
    /**
     * Store key to mark done once every question is answered. The quiz is the
     * only thing that can complete a lesson, so this is not a callback a page
     * supplies by hand.
     */
    completionKey?: string | null;
    /**
     * A simulado passes its exam here so the result is graded by domain and
     * against the vendor's cut score. A lesson quiz never sets it.
     */
    exam?: ExamResultOptions | null;
  }

  let {
    quiz,
    locale,
    title,
    initialPhase = null,
    initialPicked = null,
    initialIndex = 0,
    timeLimitMinutes = null,
    autostart = false,
    completionKey = null,
    exam = null,
  }: Props = $props();

  type Phase = 'intro' | 'answering' | 'result' | 'review';

  const copy = $derived(
    locale === 'en'
      ? {
          title: title ?? 'Quiz',
          intro: (n: number) => (n === 1 ? '1 question.' : `${n} questions.`),
          start: 'Start',
          question: (n: number, m: number) => `Question ${n} of ${m}`,
          hintSingle: 'One answer.',
          hintMultiple: 'Select every answer that applies.',
          next: 'Next question',
          finish: 'Continue',
          fraction: (right: number, total: number) => `${right} of ${total} right`,
          allRight: 'All right.',
          toReview: (n: number) => (n === 1 ? '1 to review.' : `${n} to review.`),
          breakdown: 'Questions',
          domains: 'Domains',
          passed: 'Passed',
          failed: 'Did not pass',
          review: 'Review answers',
          retake: 'Take it again',
          back: 'Back to the result',
          yourAnswer: 'Your answer',
          rightAnswer: 'Right answer',
          why: 'Why',
          unanswered: 'No answer',
        }
      : {
          title: title ?? 'Quiz',
          intro: (n: number) => (n === 1 ? '1 pergunta.' : `${n} perguntas.`),
          start: 'Começar',
          question: (n: number, m: number) => `Pergunta ${n} de ${m}`,
          hintSingle: 'Uma resposta.',
          hintMultiple: 'Marque todas as que valem.',
          next: 'Próxima pergunta',
          finish: 'Continuar',
          fraction: (right: number, total: number) => `${right} de ${total} certas`,
          allRight: 'Todas certas.',
          toReview: (n: number) => (n === 1 ? '1 para revisar.' : `${n} para revisar.`),
          breakdown: 'Perguntas',
          domains: 'Domínios',
          passed: 'Aprovado',
          failed: 'Reprovado',
          review: 'Revisar respostas',
          retake: 'Refazer',
          back: 'Voltar ao resultado',
          yourAnswer: 'Sua resposta',
          rightAnswer: 'Resposta certa',
          why: 'Por quê',
          unanswered: 'Sem resposta',
        },
  );

  /* Storybook seeds the flow; read once, untracked, so it never re-runs. */
  const limitSeconds = $derived.by(() => {
    const minutes = untrack(() => timeLimitMinutes);
    return minutes === null || minutes === undefined ? null : minutes * 60;
  });

  let phase = $state<Phase>(
    untrack(() => initialPhase) ?? (untrack(() => autostart) ? 'answering' : 'intro'),
  );
  let remaining = $state<number | null>(
    (untrack(() => initialPhase) === 'answering' || untrack(() => autostart))
      ? untrack(() => limitSeconds)
      : null,
  );
  let index = $state(untrack(() => initialIndex));
  /** questionId -> chosen option ids. */
  let picked = $state<Record<string, string[]>>(untrack(() => initialPicked) ?? {});

  const questions = $derived(quiz?.questions ?? []);
  const retake = $derived(quiz?.retake ?? false);
  const total = $derived(questions.length);
  const current = $derived(questions[index]);
  const selection = $derived(current ? (picked[current.id] ?? []) : []);
  const answeredCount = $derived(questions.filter((item) => (picked[item.id] ?? []).length > 0).length);

  const sameSet = (a: string[], b: string[]): boolean =>
    a.length === b.length && [...a].sort().every((value, position) => value === [...b].sort()[position]);

  const rightCount = $derived(
    questions.filter((item) => sameSet(picked[item.id] ?? [], item.answers)).length,
  );

  const isCorrect = (item: QuizQuestion): boolean => sameSet(picked[item.id] ?? [], item.answers);

  const percent = $derived(total === 0 ? 0 : Math.round((rightCount / total) * 100));
  const wrongCount = $derived(total - rightCount);

  const examDomains = $derived(exam?.domains ?? []);
  const examResult = $derived(
    exam
      ? gradeExam(
          exam.domains,
          questions.map((item) => ({
            id: item.id,
            domainId: item.domainId ?? '',
            answers: item.answers,
          })),
          picked,
          { passScore: exam.passScore, passScoreScale: exam.passScoreScale },
        )
      : null,
  );

  function openReview(target = 0): void {
    phase = 'review';
    if (typeof document === 'undefined') return;
    requestAnimationFrame(() => {
      document.getElementById(`dcg-quiz-review-${target}`)?.scrollIntoView({ block: 'start' });
    });
  }

  function start(): void {
    picked = {};
    index = 0;
    remaining = limitSeconds;
    phase = 'answering';
  }

  /** The clock runs only while answering, and stops the run at zero. */
  $effect(() => {
    if (phase !== 'answering' || remaining === null) return;
    if (remaining <= 0) {
      finish();
      return;
    }
    const timer = setTimeout(() => {
      remaining = (remaining ?? 0) - 1;
    }, 1000);
    return () => clearTimeout(timer);
  });

  const clock = $derived(
    remaining === null
      ? ''
      : `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`,
  );

  function toggle(optionId: string): void {
    if (current === undefined) return;
    const existing = picked[current.id] ?? [];
    if (current.type === 'single') {
      picked = { ...picked, [current.id]: [optionId] };
      return;
    }
    const next = existing.includes(optionId)
      ? existing.filter((value) => value !== optionId)
      : [...existing, optionId];
    picked = { ...picked, [current.id]: next };
  }

  function advance(): void {
    if (index < total - 1) {
      index += 1;
      return;
    }
    finish();
  }

  /** The run is only complete when every question has an answer. */
  function finish(): void {
    phase = 'result';
    if (completionKey && questions.every((item) => (picked[item.id] ?? []).length > 0)) {
      studyState.setStatus(completionKey, 'done');
    }
  }

  function optionState(item: QuizQuestion, optionId: string): 'idle' | 'chosen' | 'right' | 'wrong' {
    const chosen = (picked[item.id] ?? []).includes(optionId);
    const correct = item.answers.includes(optionId);
    if (phase !== 'review') return chosen ? 'chosen' : 'idle';
    if (correct) return 'right';
    return chosen ? 'wrong' : 'idle';
  }
</script>

{#if total > 0}
  <section class="quiz" aria-labelledby="dcg-quiz-title">
    <div class="head">
      <h2 id="dcg-quiz-title" class="t-head">{copy.title}</h2>
      {#if phase === 'answering'}
        <p class="t-small count tabular-nums">
          {copy.question(index + 1, total)}
          {#if remaining !== null}
            <span class="clock" class:urgent={remaining <= 60}>{clock}</span>
          {/if}
        </p>
      {/if}
    </div>

    {#if phase === 'intro'}
      <p class="intro t-body">{copy.intro(total)}</p>
      <button type="button" class="btn" onclick={start}>{copy.start}</button>
    {:else if phase === 'answering' && current}
      <div
        class="progress"
        role="progressbar"
        aria-label={copy.question(index + 1, total)}
        aria-valuenow={answeredCount}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <span style={`width: ${(answeredCount / total) * 100}%`}></span>
      </div>

      <p class="prompt">{pickLocalized(current.question, locale)}</p>
      <p class="t-small hint">
        {current.type === 'multiple' ? copy.hintMultiple : copy.hintSingle}
      </p>

      <fieldset class="options">
        <legend class="sr-only">{pickLocalized(current.question, locale)}</legend>
        {#each current.options as option (option.id)}
          {@const isChosen = selection.includes(option.id)}
          <label class="option" class:chosen={isChosen}>
            <input
              type={current.type === 'multiple' ? 'checkbox' : 'radio'}
              name={`quiz-${current.id}`}
              value={option.id}
              checked={isChosen}
              onchange={() => toggle(option.id)}
            />
            <span class="text">{pickLocalized(option.text, locale)}</span>
          </label>
        {/each}
      </fieldset>

      <div class="actions">
        <button type="button" class="btn" disabled={selection.length === 0} onclick={advance}>
          {index < total - 1 ? copy.next : copy.finish}
        </button>
      </div>
    {:else if phase === 'result'}
      {#if examResult}
        <div class="score">
          <p class="percent tabular-nums">{examResult.percent}%</p>
          <div class="score-side">
            <p class="fraction tabular-nums">{copy.fraction(examResult.totalCorrect, examResult.total)}</p>
            {#if examResult.verdict !== 'unknown'}
              <p
                class="verdict"
                class:pass={examResult.verdict === 'pass'}
                class:fail={examResult.verdict === 'fail'}
              >
                {examResult.verdict === 'pass' ? copy.passed : copy.failed}
              </p>
            {/if}
          </div>
        </div>

        <p class="t-small breakdown-label">{copy.domains}</p>
        <ol class="domain-breakdown">
          {#each examResult.domains as domain (domain.domainId)}
            {@const domainTitle = examDomains.find((item) => item.id === domain.domainId)?.title}
            <li class="domain-row">
              <span class="domain-title">
                {domainTitle ? pickLocalized(domainTitle, locale) : domain.domainId}
              </span>
              <span class="domain-score tabular-nums">
                {domain.correct} / {domain.total}
                <span class="domain-percent">({domain.percent}%)</span>
              </span>
            </li>
          {/each}
        </ol>

        <div class="actions">
          <button type="button" class="btn" onclick={() => openReview(0)}>{copy.review}</button>
        </div>
      {:else}
        <div class="score">
          <p class="percent tabular-nums">{percent}%</p>
          <div class="score-side">
            <p class="fraction tabular-nums">{copy.fraction(rightCount, total)}</p>
            <p class="verdict">{wrongCount === 0 ? copy.allRight : copy.toReview(wrongCount)}</p>
          </div>
        </div>

        <div
          class="segments"
          role="img"
          aria-label={copy.fraction(rightCount, total)}
        >
          {#each questions as item (item.id)}
            <span class:right={isCorrect(item)}></span>
          {/each}
        </div>

        <p class="t-small breakdown-label">{copy.breakdown}</p>
        <ol class="breakdown">
          {#each questions as item, position (item.id)}
            <li>
              <button type="button" class="breakdown-row" onclick={() => openReview(position)}>
                <span class="mark" class:right={isCorrect(item)} aria-hidden="true">
                  {isCorrect(item) ? '✓' : '×'}
                </span>
                <span class="stem">{pickLocalized(item.question, locale)}</span>
              </button>
            </li>
          {/each}
        </ol>

        <div class="actions">
          <button type="button" class="btn" onclick={() => openReview(0)}>{copy.review}</button>
          {#if retake}
            <button type="button" class="link-action" onclick={start}>{copy.retake}</button>
          {/if}
        </div>
      {/if}
    {:else if phase === 'review'}
      <ol class="review">
        {#each questions as item, position (item.id)}
          <li id={`dcg-quiz-review-${position}`} class:right={isCorrect(item)} class:wrong={!isCorrect(item)}>
            <p class="t-small review-number tabular-nums">{position + 1} / {total}</p>
            <p class="review-prompt">{pickLocalized(item.question, locale)}</p>

            <ul class="review-options">
              {#each item.options as option (option.id)}
                {@const state = optionState(item, option.id)}
                <li class:right={state === 'right'} class:wrong={state === 'wrong'}>
                  <span class="mark" aria-hidden="true">{state === 'right' ? '✓' : state === 'wrong' ? '×' : ''}</span>
                  <span>{pickLocalized(option.text, locale)}</span>
                </li>
              {/each}
            </ul>

            <p class="t-small explanation-label">{copy.why}</p>
            <p class="explanation">{pickLocalized(item.explanation, locale)}</p>

            {#if item.links && item.links.length > 0}
              <ul class="links">
                {#each item.links as link (link.href)}
                  <li>
                    {#if link.external}
                      <a class="link-prose" href={link.href} rel="noreferrer noopener" target="_blank">
                        {link.label}
                      </a>
                    {:else}
                      <a class="link-prose" href={link.href}>{link.label}</a>
                    {/if}
                  </li>
                {/each}
              </ul>
            {/if}
          </li>
        {/each}
      </ol>
      <div class="actions">
        <button type="button" class="link-action" onclick={() => (phase = 'result')}>
          {copy.back}
        </button>
      </div>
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

  .intro {
    margin-block-start: 0.75rem;
    color: var(--ink-secondary);
  }

  .clock {
    margin-inline-start: 0.75rem;
    color: var(--ink-muted);
  }

  .clock.urgent {
    color: var(--accent);
  }

  .progress {
    margin-block-start: 0.9rem;
    block-size: 6px;
    background-color: var(--surface-muted);
  }

  .progress span {
    display: block;
    block-size: 100%;
    background-color: var(--accent);
    transition: width 200ms ease-out;
  }

  .prompt {
    margin-block-start: 1.25rem;
    font-size: var(--step-lead);
    line-height: 1.35;
  }

  .hint {
    margin-block-start: 0.4rem;
    color: var(--ink-muted);
  }

  .options {
    margin-block-start: 1rem;
    padding: 0;
    border: 0;
  }

  .option {
    display: grid;
    grid-template-columns: 1.1rem minmax(0, 1fr);
    gap: 0.7rem;
    align-items: start;
    padding: 0.55rem 0.5rem;
    cursor: pointer;
    color: var(--ink-secondary);
    line-height: 1.45;
  }

  .option:hover {
    color: var(--ink);
  }

  .option.chosen {
    color: var(--ink);
  }

  .option input {
    inline-size: 1.05rem;
    block-size: 1.05rem;
    margin-block-start: 0.2rem;
    accent-color: var(--accent);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    margin-block-start: 1.75rem;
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

  .link-action {
    background: none;
    border: 0;
    padding: 0;
    font: inherit;
    color: var(--ink-muted);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }

  .link-action:hover {
    color: var(--accent);
  }

  .score {
    display: flex;
    align-items: baseline;
    gap: 1.25rem;
    margin-block-start: 1.75rem;
  }

  .percent {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: clamp(3.5rem, 10vw, 5.5rem);
    font-weight: 600;
    line-height: 0.9;
    letter-spacing: -0.04em;
  }

  .score-side {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .fraction {
    margin: 0;
    font-size: var(--step-body);
    color: var(--ink-secondary);
  }

  .verdict {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: 1.0625rem;
  }

  .verdict.pass {
    color: var(--status-done);
  }

  .verdict.fail {
    color: var(--status-progress);
  }

  .segments {
    display: flex;
    gap: 3px;
    margin-block-start: 1.5rem;
  }

  .segments span {
    flex: 1;
    block-size: 8px;
    background-color: var(--surface-muted);
  }

  .segments span.right {
    background-color: var(--accent);
  }

  .breakdown-label {
    margin: 1.75rem 0 0;
    color: var(--ink-muted);
  }

  .breakdown {
    list-style: none;
    margin: 0.5rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }

  .breakdown-row {
    display: grid;
    grid-template-columns: 1.1rem minmax(0, 1fr);
    gap: 0.7rem;
    align-items: start;
    inline-size: 100%;
    text-align: start;
    padding: 0.45rem 0;
    background: none;
    border: 0;
    border-block-end: 0;
    font: inherit;
    color: var(--ink-secondary);
    cursor: pointer;
  }

  .breakdown-row:hover {
    color: var(--ink);
  }

  .breakdown .mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1rem;
    block-size: 1rem;
    margin-block-start: 0.15rem;
    font-size: 0.75rem;
    line-height: 1;
    color: var(--bg);
    background-color: var(--status-progress);
    border-radius: 50%;
  }

  .breakdown .mark.right {
    background-color: var(--status-done);
  }

  .stem {
    font-size: var(--step-body);
    line-height: 1.4;
  }

  .domain-breakdown {
    list-style: none;
    margin: 0.5rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
  }

  .domain-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.45rem 0;
  }

  .domain-title {
    font-size: var(--step-body);
    line-height: 1.4;
    color: var(--ink-secondary);
  }

  .domain-score {
    flex: none;
    font-size: var(--step-body);
    color: var(--ink);
  }

  .domain-percent {
    margin-inline-start: 0.35rem;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  .review {
    list-style: none;
    margin: 1.5rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2.25rem;
  }

  .review-number {
    margin: 0;
    color: var(--ink-muted);
  }

  .review-prompt {
    margin: 0.2rem 0 0;
    font-family: var(--font-serif), serif;
    font-size: 1.1875rem;
    font-weight: 600;
    line-height: 1.3;
  }

  .review-options {
    list-style: none;
    margin: 0.75rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }

  .review-options li {
    display: grid;
    grid-template-columns: 0.9rem minmax(0, 1fr);
    gap: 0.7rem;
    align-items: start;
    font-size: var(--step-body);
    color: var(--ink-secondary);
  }

  .review-options .mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1rem;
    block-size: 1rem;
    margin-block-start: 0.1rem;
    font-size: 0.75rem;
    line-height: 1;
    color: var(--ink-muted);
    border: 1.5px solid var(--ink-muted);
    border-radius: 50%;
    flex: none;
  }

  .review-options li.right {
    color: var(--ink);
  }

  .review-options li.right .mark {
    background-color: var(--status-done);
    border-color: var(--status-done);
    color: var(--bg);
  }

  .review-options li.wrong {
    color: var(--ink);
  }

  .review-options li.wrong .mark {
    background-color: var(--status-progress);
    border-color: var(--status-progress);
    color: var(--bg);
  }

  .explanation-label {
    margin: 0.75rem 0 0;
    color: var(--ink-muted);
  }

  .explanation {
    margin: 0.15rem 0 0;
    color: var(--ink-secondary);
    max-inline-size: 40rem;
  }

  .links {
    list-style: none;
    margin: 0.75rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: var(--step-small);
  }
</style>
