<script lang="ts">
  /**
   * How a course ends: the deliverable, its scenario and the checks that say the
   * work is right. No seal, no recap — Learn to Cloud and DataTalksClub both end
   * on submitted work, and the owner's own briefs already carry scenario,
   * deliverable and criteria.
   */
  export interface CourseEndData {
    courseTitle: string;
    lessonCount: number;
    project: {
      title: string;
      scenario: string;
      deliverable: string;
      criteria: string[];
    } | null;
    /** A certification course ends on the exam, not on a project. */
    exam?: {
      title: string;
      guideLabel: string;
      guideUrl: string;
      domains: { title: string; weight: string }[];
    } | null;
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

  const copy = $derived(
    locale === 'en'
      ? {
          eyebrow: (n: number) => `End of the course · ${n} lessons`,
          title: 'Project',
          noProject:
            'This course has no project defined yet. Until it has one, the course ends on its lessons.',
          deliverable: 'What you hand in',
          criteria: 'It is right when',
          exam: 'Exam',
          examLead:
            'This course prepares you for the certification exam. The exam itself belongs to the vendor: the syllabus below is theirs, taken from the official guide.',
          domains: 'Domains',
          guide: 'Official guide',
          noCert: 'No certification covers this course yet.',
          next: 'Next course',
          track: 'Back to the track',
        }
      : {
          eyebrow: (n: number) => `Fim do curso · ${n} lições`,
          title: 'Projeto',
          noProject:
            'Este curso ainda não tem projeto definido. Enquanto não tiver, o curso termina nas lições.',
          deliverable: 'O que você entrega',
          criteria: 'Está certo quando',
          exam: 'Prova',
          examLead:
            'Este curso prepara para a prova de certificação. A prova é do fornecedor: a ementa abaixo é dele, tirada do guia oficial.',
          domains: 'Domínios',
          guide: 'Guia oficial',
          noCert: 'Nenhuma certificação cobre este curso ainda.',
          next: 'Próximo curso',
          track: 'Voltar para a trilha',
        },
  );
</script>

<section class="course-end" aria-labelledby="dcg-course-end">
  <p class="eyebrow t-small">{copy.eyebrow(data.lessonCount)}</p>

  {#if data.project}
    <h2 id="dcg-course-end" class="t-head">{copy.title}: {data.project.title}</h2>
    <p class="t-lead scenario">{data.project.scenario}</p>

    {#if data.project.deliverable}
      <div class="block">
        <p class="t-small label">{copy.deliverable}</p>
        <p class="t-body">{data.project.deliverable}</p>
      </div>
    {/if}

    {#if data.project.criteria.length > 0}
      <div class="block">
        <p class="t-small label">{copy.criteria}</p>
        <ul class="criteria">
          {#each data.project.criteria as criterion, index (index)}
            <li><span class="mark" aria-hidden="true"></span>{criterion}</li>
          {/each}
        </ul>
      </div>
    {/if}
  {:else if data.exam}
    <h2 id="dcg-course-end" class="t-head">{copy.exam}: {data.exam.title}</h2>
    <p class="t-lead scenario">{copy.examLead}</p>

    <div class="block">
      <p class="t-small label">{copy.domains}</p>
      <ul class="domains">
        {#each data.exam.domains as domain, index (index)}
          <li>
            <span>{domain.title}</span>
            {#if domain.weight}<span class="weight tabular-nums">{domain.weight}</span>{/if}
          </li>
        {/each}
      </ul>
    </div>

    <p class="next">
      <a class="link-prose" href={data.exam.guideUrl} rel="noreferrer noopener" target="_blank">
        {copy.guide}
      </a>
    </p>
  {:else}
    <h2 id="dcg-course-end" class="t-head">{copy.title}</h2>
    <p class="t-lead scenario muted-line">{copy.noProject}</p>
  {/if}

  <p class="footnote">
    <span class="label">{copy.exam}:</span>
    {#if data.certs.length > 0}
      {#each data.certs as cert, index (cert.code)}
        {index > 0 ? ' · ' : ''}<a class="link-prose" href={cert.href}>{cert.code}</a>
      {/each}
    {:else}
      <span class="muted-line">{copy.noCert}</span>
    {/if}
  </p>

  <p class="next">
    {#if data.nextCourse}
      <a class="link-prose" href={data.nextCourse.href}>{copy.next}: {data.nextCourse.title}</a>
    {:else}
      <a class="link-prose" href={data.trackHref}>{copy.track}</a>
    {/if}
  </p>
</section>

<style>
  .course-end {
    margin-block-start: var(--section-gap);
    max-inline-size: 46rem;
  }

  .eyebrow {
    margin: 0 0 0.5rem;
    color: var(--accent);
  }

  .scenario {
    margin-block-start: 0.75rem;
    max-inline-size: 36rem;
  }

  .muted-line {
    color: var(--ink-muted);
  }

  .block {
    margin-block-start: clamp(1.5rem, 3vw, 2.25rem);
  }

  .label {
    margin: 0;
    color: var(--ink-muted);
  }

  .block p + p,
  .block .criteria {
    margin-block-start: 0.4rem;
  }

  .domains {
    list-style: none;
    margin: 0.4rem 0 0;
    padding: 0;
    max-inline-size: 40rem;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: var(--step-body);
  }

  .domains li {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    color: var(--ink-secondary);
  }

  .domains .weight {
    color: var(--ink-muted);
    font-size: var(--step-small);
  }

  .criteria {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-inline-size: 40rem;
  }

  .criteria li {
    display: grid;
    grid-template-columns: 0.9rem minmax(0, 1fr);
    gap: 0.6rem;
    align-items: start;
  }

  .criteria .mark {
    margin-block-start: 0.5rem;
    inline-size: 8px;
    block-size: 8px;
    background-color: var(--accent);
    flex: none;
  }

  .footnote {
    margin-block-start: clamp(1.75rem, 3vw, 2.5rem);
    font-size: var(--step-small);
  }

  .footnote .label {
    margin-inline-end: 0.35rem;
  }

  .next {
    margin-block-start: 1rem;
  }
</style>
