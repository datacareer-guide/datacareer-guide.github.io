<script lang="ts">
  /**
   * PROTOTYPE — three ways to end a course. Throwaway.
   *
   * Question: when the last lesson of a course is done, what does the reader
   * see? Three structurally different variants, switched with `?variant=A|B|C`.
   * The island renders nothing unless that param is present, so a real reader
   * never meets it. The winner gets rewritten properly; the rest is deleted.
   */
  export interface CourseEndData {
    courseTitle: string;
    lessonCount: number;
    outcomes: string[];
    deliverable: string;
    certs: { code: string; title: string; href: string }[];
    nextCourse: { title: string; href: string } | null;
    trackHref: string;
    trackTitle: string;
  }

  interface Props {
    data: CourseEndData;
    locale: 'pt' | 'en';
  }

  let { data, locale }: Props = $props();

  const isEn = $derived(locale === 'en');
  const variants = $derived([
    { key: 'A', name: isEn ? 'Recap sheet' : 'Folha de fechamento' },
    { key: 'B', name: isEn ? 'Badge' : 'Selo' },
    { key: 'C', name: isEn ? 'Project first' : 'Projeto primeiro' },
  ]);

  let variant = $state<string | null>(null);

  $effect(() => {
    const param = new URL(window.location.href).searchParams.get('variant');
    variant = param !== null && variants.some((item) => item.key === param.toUpperCase())
      ? param.toUpperCase()
      : null;
  });

  const index = $derived(Math.max(variants.findIndex((item) => item.key === variant), 0));
  const active = $derived(variants[index] ?? variants[0]);

  const copy = $derived(
    isEn
      ? {
          prototype: 'Prototype',
          finished: `You finished ${data.lessonCount} lessons`,
          recap: 'What you can do now',
          noOutcome: 'The course has no written outcome yet.',
          project: 'Project',
          noDeliverable: 'This course has no project defined yet.',
          exam: 'Exam',
          noCert: 'No certification covers this course yet.',
          next: 'Next course',
          track: 'Back to the track',
          close: 'Close the course',
        }
      : {
          prototype: 'Protótipo',
          finished: `Você terminou ${data.lessonCount} lições`,
          recap: 'O que você sabe fazer agora',
          noOutcome: 'O curso ainda não tem resultado escrito.',
          project: 'Projeto',
          noDeliverable: 'Este curso ainda não tem projeto definido.',
          exam: 'Prova',
          noCert: 'Nenhuma certificação cobre este curso ainda.',
          next: 'Próximo curso',
          track: 'Voltar para a trilha',
          close: 'Fechar o curso',
        },
  );

  function go(step: number): void {
    if (variant === null) return;
    const next = variants[(index + step + variants.length) % variants.length];
    const url = new URL(window.location.href);
    url.searchParams.set('variant', next.key);
    variant = next.key;
    window.history.replaceState({}, '', url);
  }

  function onKeydown(event: KeyboardEvent): void {
    if (variant === null) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
    ) {
      return;
    }
    if (event.key === 'ArrowLeft') go(-1);
    if (event.key === 'ArrowRight') go(1);
  }
</script>

<svelte:window onkeydown={onKeydown} />

{#if variant}
  <section class="course-end" aria-labelledby="dcg-course-end">
    <p class="proto-tag">{copy.prototype} · {variant}</p>

    {#if variant === 'B'}
      <div class="seal">
        <p class="seal-count tabular-nums">{data.lessonCount}/{data.lessonCount}</p>
        <p class="seal-title">{data.courseTitle}</p>
        <p class="seal-line">{copy.finished}</p>
      </div>

      <div class="two">
        <div>
          <h2 id="dcg-course-end" class="t-head">{copy.exam}</h2>
          {#if data.certs.length > 0}
            <ul class="plain">
              {#each data.certs as cert}
                <li>
                  <a class="link-prose" href={cert.href}>{cert.code}</a>
                  <span class="t-small muted">{cert.title}</span>
                </li>
              {/each}
            </ul>
          {:else}
            <p class="t-small muted">{copy.noCert}</p>
          {/if}
        </div>
        <div>
          <p class="t-small muted">{copy.next}</p>
          {#if data.nextCourse}
            <a class="next-link" href={data.nextCourse.href}>{data.nextCourse.title}</a>
          {:else}
            <a class="next-link" href={data.trackHref}>{copy.track}</a>
          {/if}
        </div>
      </div>
    {:else if variant === 'C'}
      <h2 id="dcg-course-end" class="t-head">{copy.project}</h2>
      {#if data.deliverable}
        <p class="t-lead project-brief">{data.deliverable}</p>
      {:else}
        <p class="t-lead project-brief muted-alone">{copy.noDeliverable}</p>
      {/if}

      <ul class="checklist">
        {#each data.outcomes.length > 0 ? data.outcomes : [copy.noOutcome] as outcome, index (index)}
          <li><span class="tick" aria-hidden="true"></span>{outcome}</li>
        {/each}
      </ul>

      <p class="footnote">
        {copy.exam}:
        {#if data.certs.length > 0}
          {#each data.certs as cert, certIndex (cert.code)}
            {certIndex > 0 ? ' · ' : ''}<a class="link-prose" href={cert.href}>{cert.code}</a>
          {/each}
        {:else}
          <span class="muted">{copy.noCert}</span>
        {/if}
      </p>
    {:else}
      <h2 id="dcg-course-end" class="t-head">{copy.close}: {data.courseTitle}</h2>
      <p class="t-small muted-alone">{copy.finished}</p>

      <div class="sheet">
        <section>
          <p class="t-small muted-alone">{copy.recap}</p>
          {#if data.outcomes.length > 0}
            <ul class="plain">
              {#each data.outcomes as outcome, index (index)}<li>{outcome}</li>{/each}
            </ul>
          {:else}
            <p class="t-small muted-alone">{copy.noOutcome}</p>
          {/if}
        </section>

        <section>
          <p class="t-small muted-alone">{copy.project}</p>
          {#if data.deliverable}
            <p class="t-body">{data.deliverable}</p>
          {:else}
            <p class="t-small muted-alone">{copy.noDeliverable}</p>
          {/if}
        </section>

        <section>
          <p class="t-small muted-alone">{copy.exam}</p>
          {#if data.certs.length > 0}
            <ul class="plain">
              {#each data.certs as cert (cert.code)}
                <li>
                  <a class="link-prose" href={cert.href}>{cert.code}</a>
                  <span class="t-small muted">{cert.title}</span>
                </li>
              {/each}
            </ul>
          {:else}
            <p class="t-small muted-alone">{copy.noCert}</p>
          {/if}
        </section>
      </div>

      <p class="sheet-next">
        {#if data.nextCourse}
          <a class="link-prose" href={data.nextCourse.href}>{copy.next}: {data.nextCourse.title}</a>
        {:else}
          <a class="link-prose" href={data.trackHref}>{copy.track}</a>
        {/if}
      </p>
    {/if}
  </section>

  <div class="bar" role="group" aria-label="Prototype variants">
    <button type="button" onclick={() => go(-1)} aria-label="Variante anterior">←</button>
    <span class="label"><strong>{active?.key}</strong> {active?.name}</span>
    <button type="button" onclick={() => go(1)} aria-label="Próxima variante">→</button>
  </div>
{/if}

<style>
  .course-end {
    margin-block-start: var(--section-gap);
    max-inline-size: 46rem;
  }

  .proto-tag {
    margin: 0 0 1rem;
    font-size: var(--step-small);
    color: var(--accent);
  }

  .muted {
    color: var(--ink-muted);
    margin-inline-start: 0.4rem;
  }

  .muted-alone {
    color: var(--ink-muted);
  }

  .plain {
    list-style: none;
    margin: 0.5rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2.5rem;
    margin-block-start: 2rem;
  }

  .seal {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.2rem;
    padding-block: 1rem 1.5rem;
  }

  .seal-count {
    font-family: var(--font-serif), serif;
    font-size: clamp(3rem, 9vw, 5rem);
    font-weight: 600;
    line-height: 1;
    letter-spacing: -0.03em;
    color: var(--accent);
  }

  .seal-title {
    font-family: var(--font-serif), serif;
    font-size: var(--step-lead);
    font-weight: 600;
  }

  .seal-line {
    margin: 0;
    color: var(--ink-muted);
    font-size: var(--step-small);
  }

  .next-link {
    display: inline-block;
    margin-block-start: 0.35rem;
    font-family: var(--font-serif), serif;
    font-size: 1.125rem;
    border-bottom: 2px solid var(--accent);
  }

  .next-link:hover {
    color: var(--accent);
  }

  .project-brief {
    max-inline-size: 34rem;
    margin-block-start: 0.75rem;
  }

  .checklist {
    list-style: none;
    margin: 1.5rem 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .checklist li {
    display: grid;
    grid-template-columns: 1rem minmax(0, 1fr);
    gap: 0.6rem;
    align-items: start;
  }

  .tick {
    margin-block-start: 0.45rem;
    inline-size: 8px;
    block-size: 8px;
    background-color: var(--accent);
  }

  .footnote {
    margin-block-start: 2rem;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  .sheet {
    display: grid;
    gap: 1.75rem;
    margin-block-start: 1.5rem;
  }

  .sheet p {
    margin: 0.35rem 0 0;
  }

  .sheet-next {
    margin-block-start: 2rem;
  }

  .bar {
    position: fixed;
    inset-block-end: 1rem;
    inset-inline-start: 50%;
    translate: -50% 0;
    z-index: 100;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.4rem 0.75rem;
    background-color: #17130f;
    color: #f6f1e7;
    font-size: 0.8125rem;
    border-radius: 999px;
    box-shadow: 0 12px 30px -12px rgb(0 0 0 / 0.6);
  }

  .bar button {
    background: none;
    border: 0;
    color: inherit;
    font: inherit;
    padding: 0.25rem 0.5rem;
    cursor: pointer;
  }

  .bar button:hover {
    color: #ff99b0;
  }

  .label {
    display: inline-flex;
    gap: 0.35rem;
    max-inline-size: 16rem;
  }

  @media (max-width: 48rem) {
    .two {
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }
  }
</style>
