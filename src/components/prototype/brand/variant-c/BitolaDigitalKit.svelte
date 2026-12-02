<script lang="ts">
  import BitolaMark from './BitolaMark.svelte';

  type CourseKey = 'de101' | 'ae201' | 'gcp';
  type Polarity = 'Claro' | 'Escuro';

  interface CourseSpec {
    id: CourseKey;
    label: string;
    tier: string;
    title: string;
    subtitle: string;
    meta: string;
    repoSlug: string;
    stopX: number;
  }

  const COURSES: readonly CourseSpec[] = [
    {
      id: 'de101',
      label: 'DE 101 · Bancos de Dados',
      tier: 'Trilha Engenharia de Dados · Base',
      title: 'DE 101 · Bancos de Dados',
      subtitle: 'Modelagem relacional, índices B-tree, transações ACID e plano de execução em PostgreSQL.',
      meta: '14 lições · 5h10 · Projeto prático final',
      repoSlug: 'bitola-guide/de-101-bancos-de-dados',
      stopX: 112,
    },
    {
      id: 'ae201',
      label: 'AE 201 · Modelagem Dimensional',
      tier: 'Trilha Engenharia Analítica · Intermediário',
      title: 'AE 201 · Modelagem Dimensional',
      subtitle: 'Esquemas estrela, fatos granulares, SCD tipo 2 e camada semântica testável com dbt.',
      meta: '12 lições · 4h40 · Revisão por pares',
      repoSlug: 'bitola-guide/ae-201-modelagem-dimensional',
      stopX: 224,
    },
    {
      id: 'gcp',
      label: 'GCP Professional Data Engineer',
      tier: 'Trilha Certificações · Especialização Cloud',
      title: 'GCP Professional Data Engineer',
      subtitle: 'Arquitetura BigQuery, Dataflow, Pub/Sub, governança IAM e simulados comentados.',
      meta: '18 lições · 8h30 · Simulado 50 questões',
      repoSlug: 'bitola-guide/cert-gcp-data-engineer',
      stopX: 336,
    },
  ];

  let selectedCourse = $state<CourseKey>('de101');
  let polarity = $state<Polarity>('Claro');

  let activeCourse = $derived(COURSES.find((c) => c.id === selectedCourse) ?? COURSES[0]);
  let isDark = $derived(polarity === 'Escuro');
  let kitBg = $derived(isDark ? '#121518' : '#dedad3');
  let kitSurface = $derived(isDark ? '#1b1f24' : '#d3cec6');
  let kitInk = $derived(isDark ? '#f4f4f2' : '#0a0a0a');
  let kitMuted = $derived(isDark ? '#b8bec6' : '#36332f');
  let kitAccent = $derived(isDark ? '#5bb3c8' : '#1c5767');
  let kitRail = $derived(isDark ? '#3a424c' : '#6f6a62');
</script>

<div class="kit-wrap">
  <div class="composer-bar" role="region" aria-label="Compositor ao vivo de capa OG e banner README">
    <div class="composer-group">
      <p class="composer-label">Curso ou certificação</p>
      <div class="composer-buttons" role="group" aria-label="Selecionar curso ou certificação">
        {#each COURSES as course}
          <button
            type="button"
            class="composer-btn"
            aria-pressed={selectedCourse === course.id}
            onclick={() => (selectedCourse = course.id)}
          >
            {course.label}
          </button>
        {/each}
      </div>
    </div>

    <div class="composer-group">
      <p class="composer-label">Polaridade do kit</p>
      <div class="composer-buttons" role="group" aria-label="Selecionar polaridade">
        {#each (['Claro', 'Escuro'] as const) as mode}
          <button
            type="button"
            class="composer-btn"
            aria-pressed={polarity === mode}
            onclick={() => (polarity = mode)}
          >
            {mode}
          </button>
        {/each}
      </div>
    </div>
  </div>

  <div class="kit-grid">
    <div data-ui class="kit-panel kit-tab-panel">
      <div class="kit-panel-head">
        <span class="kit-panel-title">Simulação de aba do navegador</span>
        <span class="kit-panel-spec">16px ativo vs 32px legado aposentado</span>
      </div>

      <div class="browser-chrome">
        <div class="browser-tabs">
          <div class="tab-item tab-active">
            <BitolaMark size={16} ink="#0a0a0a" accent="#1c5767" label="Bitola 16px" />
            <span class="tab-text">Bitola · {activeCourse.label}</span>
          </div>
          <div class="tab-item tab-retired">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" role="img" aria-label="Ícone legado DC">
              <rect width="32" height="32" rx="7" ry="7" fill="#0f172a" />
              <text x="5.4" y="21.4" fill="#ffffff" font-size="13.5" font-weight="600">DC</text>
            </svg>
            <span class="tab-text-muted">Data Career Guide (aposentado)</span>
          </div>
        </div>
        <div class="browser-url">https://bitola.guide/tracks/{selectedCourse}</div>
      </div>

      <div class="favicon-compare">
        <div class="favicon-proof">
          <BitolaMark size={32} ink="#0a0a0a" accent="#1c5767" label="Bitola 32px" />
          <div>
            <p class="proof-name">Bitola · barra dupla + datum</p>
            <p class="proof-note">Coordenadas pares no grid 32x32 alinham em pixels inteiros a 16px.</p>
          </div>
        </div>
        <div class="favicon-proof">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" role="img" aria-label="Ícone antigo DC 32px">
            <rect width="32" height="32" rx="7" ry="7" fill="#0f172a" />
            <text x="5.4" y="21.4" fill="#ffffff" font-size="13.5" font-weight="600">DC</text>
          </svg>
          <div>
            <p class="proof-name">Legado #0f172a DC</p>
            <p class="proof-note">Monograma de duas letras colapsa abaixo de 18px e não nomeia Bitola.</p>
          </div>
        </div>
      </div>
    </div>

    <div
      data-ui
      class="kit-panel kit-avatar-panel"
      style:background-color={kitBg}
      style:color={kitInk}
    >
      <div class="kit-panel-head">
        <span class="kit-panel-title" style:color={kitInk}>Avatar da organização GitHub</span>
        <span class="kit-panel-spec" style:color={kitMuted}>512x512 · {polarity}</span>
      </div>

      <div class="avatar-row">
        <div class="avatar-sample">
          <div class="avatar-square" style:background-color={kitSurface}>
            <BitolaMark size={96} ink={kitInk} accent={kitAccent} label="Avatar quadrado Bitola" />
          </div>
          <p class="avatar-caption" style:color={kitMuted}>Corte quadrado · 18% margem</p>
        </div>

        <div class="avatar-sample">
          <div class="avatar-circle" style:background-color={kitSurface}>
            <BitolaMark size={84} ink={kitInk} accent={kitAccent} label="Avatar circular Bitola" />
          </div>
          <p class="avatar-caption" style:color={kitMuted}>Máscara circular GitHub</p>
        </div>
      </div>

      <p class="avatar-org" style:color={kitMuted}>github.com/bitola-guide</p>
    </div>

    <div
      data-ui
      class="kit-panel kit-og-panel"
      style:background-color={kitBg}
      style:color={kitInk}
    >
      <div class="og-top">
        <div class="og-brand">
          <BitolaMark size={28} ink={kitInk} accent={kitAccent} label="Bitola" />
          <span class="og-wordmark" style:color={kitInk}>Bitola</span>
        </div>
        <span class="og-tier" style:color={kitAccent}>{activeCourse.tier}</span>
      </div>

      <div class="og-body">
        <p class="og-title" style:color={kitInk}>{activeCourse.title}</p>
        <p class="og-sub" style:color={kitMuted}>{activeCourse.subtitle}</p>
      </div>

      <div class="og-bottom">
        <svg viewBox="0 0 448 28" class="og-rail-svg" aria-hidden="true">
          <line x1="0" y1="14" x2="448" y2="14" stroke={kitRail} stroke-width="2" />
          <circle cx="48" cy="14" r="5" fill={kitBg} stroke={kitRail} stroke-width="2" />
          <circle cx="112" cy="14" r="5" fill={kitBg} stroke={kitRail} stroke-width="2" />
          <circle cx="224" cy="14" r="5" fill={kitBg} stroke={kitRail} stroke-width="2" />
          <circle cx="336" cy="14" r="5" fill={kitBg} stroke={kitRail} stroke-width="2" />
          <circle cx={activeCourse.stopX} cy="14" r="7" fill={kitAccent} />
        </svg>

        <div class="og-meta-row">
          <span class="og-meta" style:color={kitInk}>{activeCourse.meta}</span>
          <span class="og-domain" style:color={kitMuted}>bitola.guide · 1200x630</span>
        </div>
      </div>
    </div>

    <div
      data-ui
      class="kit-panel kit-readme-panel"
      style:background-color={kitBg}
      style:color={kitInk}
    >
      <div class="kit-panel-head">
        <span class="kit-panel-title" style:color={kitInk}>Banner de repositório README</span>
        <span class="kit-panel-spec" style:color={kitMuted}>1280x320 · {polarity}</span>
      </div>

      <div class="readme-stage" style:background-color={kitSurface}>
        <div class="readme-left">
          <div class="readme-lockup">
            <BitolaMark size={36} ink={kitInk} accent={kitAccent} label="Bitola" />
            <div>
              <p class="readme-wordmark" style:color={kitInk}>Bitola</p>
              <p class="readme-repo" style:color={kitMuted}>{activeCourse.repoSlug}</p>
            </div>
          </div>
          <p class="readme-focus" style:color={kitInk}>{activeCourse.title}</p>
        </div>

        <div class="readme-right">
          <svg viewBox="0 0 260 88" class="readme-tracks" aria-hidden="true">
            <path d="M 10 20 H 250" stroke={kitRail} stroke-width="2" fill="none" />
            <path d="M 10 44 H 130 L 154 68 H 250" stroke={kitAccent} stroke-width="2.5" fill="none" />
            <path d="M 10 68 H 104" stroke={kitRail} stroke-width="2" fill="none" />
            <circle cx="56" cy="44" r="4.5" fill={kitSurface} stroke={kitAccent} stroke-width="2" />
            <circle cx="130" cy="44" r="4.5" fill={kitSurface} stroke={kitAccent} stroke-width="2" />
            <circle cx="204" cy="68" r="6.5" fill={kitAccent} />
          </svg>
          <p class="readme-stats" style:color={kitMuted}>{activeCourse.meta}</p>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .kit-wrap {
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .composer-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem 2.5rem;
    align-items: flex-end;
    background-color: var(--vc-bg);
    padding: 1.25rem;
  }

  .composer-group {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }

  .composer-label {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--vc-ink);
  }

  .composer-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .composer-btn {
    min-height: 44px;
    padding: 0.5rem 1rem;
    background-color: var(--vc-surface);
    color: var(--vc-ink);
    border: 0;
    border-radius: 0;
    font-size: 0.9375rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 180ms ease, color 180ms ease, transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .composer-btn:active {
    transform: scale(0.97);
  }

  .composer-btn[aria-pressed='true'] {
    background-color: var(--vc-accent);
    color: var(--vc-accent-ink);
  }

  .kit-grid {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: 1.5rem;
  }

  /* One dominant artifact (the 1200×630 card) carries the section; the rest sit beside and below it. */
  .kit-og-panel,
  .kit-readme-panel {
    grid-column: 1 / -1;
  }

  [data-ui].kit-panel {
    background-color: #f4f4f2;
    color: #0a0a0a;
    border: 1px solid #b8b3aa;
    padding: clamp(1.125rem, 2.5vw, 1.75rem);
    min-height: 240px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
    transition: background-color 220ms ease, color 220ms ease;
  }

  .kit-panel-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.5rem 1rem;
  }

  .kit-panel-title {
    font-size: 0.9375rem;
    font-weight: 600;
  }

  .kit-panel-spec {
    font-size: 0.875rem;
    color: #36332f;
    font-variant-numeric: tabular-nums;
  }

  .browser-chrome {
    background-color: #e4e1da;
    padding: 0.75rem;
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }

  .browser-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .tab-item {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.875rem;
    font-size: 0.875rem;
    min-width: 0;
  }

  .tab-active {
    background-color: #ffffff;
    color: #0a0a0a;
    font-weight: 500;
  }

  .tab-retired {
    background-color: #d3cec6;
    color: #36332f;
  }

  .tab-text,
  .tab-text-muted {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 14rem;
  }

  .browser-url {
    background-color: #ffffff;
    color: #0a0a0a;
    padding: 0.45rem 0.75rem;
    font-size: 0.875rem;
  }

  .favicon-compare {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .favicon-proof {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .proof-name {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 600;
    color: #0a0a0a;
  }

  .proof-note {
    margin: 0.25rem 0 0;
    font-size: 0.875rem;
    line-height: 1.4;
    color: #36332f;
  }

  .avatar-row {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem 2rem;
    align-items: center;
  }

  .avatar-sample {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }

  .avatar-square {
    width: 148px;
    height: 148px;
    display: grid;
    place-items: center;
  }

  .avatar-circle {
    width: 148px;
    height: 148px;
    border-radius: 9999px;
    display: grid;
    place-items: center;
  }

  .avatar-caption,
  .avatar-org {
    margin: 0;
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
  }

  .kit-og-panel {
    aspect-ratio: 1200 / 630;
    min-height: 260px;
  }

  .og-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem 1rem;
  }

  .og-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
  }

  .og-wordmark {
    font-family: var(--vc-font-display);
    font-size: 1.25rem;
    font-weight: 600;
    letter-spacing: -0.02em;
  }

  .og-tier {
    font-size: 0.875rem;
    font-weight: 600;
  }

  .og-body {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .og-title {
    margin: 0;
    font-family: var(--vc-font-display);
    font-size: clamp(1.375rem, 2.2vw, 1.875rem);
    font-weight: 500;
    line-height: 1.1;
    letter-spacing: -0.02em;
  }

  .og-sub {
    margin: 0;
    font-size: 0.9375rem;
    line-height: 1.45;
    max-width: 48ch;
  }

  .og-bottom {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .og-rail-svg {
    width: 100%;
    height: 28px;
    display: block;
  }

  .og-meta-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
  }

  .og-meta {
    font-weight: 500;
  }

  .readme-stage {
    padding: clamp(1rem, 2.2vw, 1.5rem);
    min-height: 170px;
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 1.25rem;
    align-items: center;
  }

  .readme-left {
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }

  .readme-lockup {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .readme-wordmark {
    margin: 0;
    font-family: var(--vc-font-display);
    font-size: 1.375rem;
    font-weight: 600;
    line-height: 1.05;
  }

  .readme-repo {
    margin: 0.15rem 0 0;
    font-size: 0.875rem;
  }

  .readme-focus {
    margin: 0;
    font-size: 1rem;
    font-weight: 500;
  }

  .readme-right {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-end;
  }

  .readme-tracks {
    width: 100%;
    max-width: 260px;
    height: auto;
    display: block;
  }

  .readme-stats {
    margin: 0;
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  @media (hover: hover) and (pointer: fine) {
    .composer-btn:hover {
      background-color: var(--vc-ink);
      color: #f4f4f2;
    }

    .composer-btn[aria-pressed='true']:hover {
      background-color: #1b5666;
      color: #ffffff;
    }
  }

  @media (max-width: 960px) {
    .kit-grid {
      grid-template-columns: 1fr;
    }

    .kit-og-panel {
      aspect-ratio: auto;
    }
  }

  @media (max-width: 600px) {
    .favicon-compare,
    .readme-stage {
      grid-template-columns: 1fr;
    }

    .readme-right {
      align-items: flex-start;
    }

    .readme-stats {
      text-align: left;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .composer-btn,
    [data-ui].kit-panel {
      transition: none;
    }
  }
</style>
