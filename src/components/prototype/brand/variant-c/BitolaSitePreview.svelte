<script lang="ts">
  import BitolaMark from './BitolaMark.svelte';

  let siteLocale = $state<'pt' | 'en'>('pt');
  let activePath = $state<'/tracks' | '/certifications' | '/notes' | '/flashcards'>('/tracks');
  let polarity = $state<'light' | 'dark'>('light');

  const copy = {
    pt: {
      tracks: 'Trilhas',
      certifications: 'Certificações',
      notes: 'Notas',
      flashcards: 'Flashcards',
      search: 'Buscar',
      progress: 'Progresso',
      previewTag: 'Edição aberta',
      heroLine: 'Trilha de Engenharia de Dados · Fundamentos até arquitetura distribuída',
      heroSub: 'Navegação limpa sem cromo de barra, marca Bitola em bitola fixa e alternância de idioma em texto.',
      footerNote: 'Currículo aberto de engenharia de dados mantido pela comunidade.',
      contribute: 'Contribuir',
      privacy: 'Privacidade',
      cookies: 'Preferências de cookies',
    },
    en: {
      tracks: 'Tracks',
      certifications: 'Certifications',
      notes: 'Notes',
      flashcards: 'Flashcards',
      search: 'Search',
      progress: 'Progress',
      previewTag: 'Open edition',
      heroLine: 'Data Engineering Track · Foundations through distributed architecture',
      heroSub: 'Plain navigation bar without chrome, fixed-gauge Bitola mark, and inline text language switch.',
      footerNote: 'Open data engineering curriculum maintained by the community.',
      contribute: 'Contribute',
      privacy: 'Privacy',
      cookies: 'Cookie preferences',
    },
  } as const;

  let t = $derived(copy[siteLocale]);
  let isDark = $derived(polarity === 'dark');

  const navItems: readonly { path: '/tracks' | '/certifications' | '/notes' | '/flashcards'; key: 'tracks' | 'certifications' | 'notes' | 'flashcards' }[] = [
    { path: '/tracks', key: 'tracks' },
    { path: '/certifications', key: 'certifications' },
    { path: '/notes', key: 'notes' },
    { path: '/flashcards', key: 'flashcards' },
  ];
</script>

<div class="site-preview-shell">
  <div class="site-preview-bar" role="toolbar" aria-label="Controles de simulação do site">
    <div class="ctrl-group">
      <span class="ctrl-label">Polaridade</span>
      <button
        type="button"
        class="ctrl-btn"
        aria-pressed={polarity === 'light'}
        onclick={() => (polarity = 'light')}
      >
        Claro
      </button>
      <button
        type="button"
        class="ctrl-btn"
        aria-pressed={polarity === 'dark'}
        onclick={() => (polarity = 'dark')}
      >
        Escuro
      </button>
    </div>

    <div class="ctrl-group">
      <span class="ctrl-label">Idioma no preview</span>
      <button
        type="button"
        class="ctrl-btn"
        aria-pressed={siteLocale === 'pt'}
        onclick={() => (siteLocale = 'pt')}
      >
        PT-BR
      </button>
      <button
        type="button"
        class="ctrl-btn"
        aria-pressed={siteLocale === 'en'}
        onclick={() => (siteLocale = 'en')}
      >
        EN
      </button>
    </div>
  </div>

  <div data-ui class="site-frame" class:site-frame-dark={isDark}>
    <div class="mock-topnav">
      <div class="mock-brand">
        <BitolaMark
          size={24}
          ink={isDark ? '#f4f4f2' : '#0a0a0a'}
          accent={isDark ? '#5bb3c8' : '#1c5767'}
          label="Bitola"
        />
        <span class="mock-wordmark">Bitola</span>
        <span class="mock-edition">{t.previewTag}</span>
      </div>

      <nav class="mock-nav" aria-label="Prévia da navegação Bitola">
        {#each navItems as item}
          <button
            type="button"
            class="mock-nav-link"
            aria-current={activePath === item.path ? 'page' : undefined}
            onclick={() => (activePath = item.path)}
          >
            {t[item.key]}
          </button>
        {/each}
      </nav>

      <div class="mock-actions">
        <span class="mock-utility">{t.search}</span>
        <span class="mock-utility">{t.progress}</span>
        <span class="mock-lang" aria-label="Alternar idioma">
          <button
            type="button"
            class="mock-lang-btn"
            aria-current={siteLocale === 'pt' ? 'true' : undefined}
            onclick={() => (siteLocale = 'pt')}
          >
            PT
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            class="mock-lang-btn"
            aria-current={siteLocale === 'en' ? 'true' : undefined}
            onclick={() => (siteLocale = 'en')}
          >
            EN
          </button>
        </span>
      </div>
    </div>

    <div class="mock-context-band">
      <p class="mock-context-path">bitola.guide{siteLocale === 'en' ? '/en' : ''}{activePath}</p>
      <p class="mock-context-title">{t.heroLine}</p>
      <p class="mock-context-copy">{t.heroSub}</p>
    </div>

    <div class="mock-footer">
      <div class="mock-footer-brand">
        <div class="mock-footer-lockup">
          <BitolaMark
            size={20}
            ink={isDark ? '#f4f4f2' : '#0a0a0a'}
            accent={isDark ? '#5bb3c8' : '#1c5767'}
            label="Bitola"
          />
          <span class="mock-footer-name">Bitola</span>
        </div>
        <p class="mock-footer-note">{t.footerNote}</p>
      </div>

      <div class="mock-footer-links">
        <div class="mock-footer-row">
          <span>MIT License</span>
          <span>Contributors</span>
          <span>{t.contribute}</span>
          <span>{t.privacy}</span>
          <span>{t.cookies}</span>
        </div>
        <p class="mock-footer-repo">github.com/bitola-guide</p>
      </div>
    </div>
  </div>
</div>

<style>
  .site-preview-shell {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .site-preview-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem 2rem;
    align-items: center;
  }

  .ctrl-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  .ctrl-label {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--vc-ink);
    margin-inline-end: 0.25rem;
  }

  .ctrl-btn {
    min-height: 44px;
    padding: 0 1rem;
    background-color: var(--vc-surface);
    color: var(--vc-ink);
    font-size: 0.9375rem;
    font-weight: 500;
    border: 0;
    border-radius: 0;
    cursor: pointer;
    transition: background-color 180ms ease, color 180ms ease, transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .ctrl-btn:active {
    transform: scale(0.97);
  }

  .ctrl-btn[aria-pressed='true'] {
    background-color: var(--vc-accent);
    color: var(--vc-accent-ink);
  }

  [data-ui].site-frame {
    --sf-bg: #f4f4f2;
    --sf-surface: #e5e3dc;
    --sf-ink: #0a0a0a;
    --sf-muted: #36332f;
    --sf-accent: #1c5767;
    background-color: var(--sf-bg);
    color: var(--sf-ink);
    border: 1px solid #c6c1b8;
    min-height: 320px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: background-color 220ms ease, color 220ms ease;
  }

  .site-frame-dark {
    --sf-bg: #121518;
    --sf-surface: #1b1f24;
    --sf-ink: #f4f4f2;
    --sf-muted: #b8bec6;
    --sf-accent: #5bb3c8;
    border-color: #2d333b;
  }

  .mock-topnav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem 1.75rem;
    padding: 1.25rem clamp(1.25rem, 3vw, 2rem);
  }

  .mock-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
  }

  .mock-wordmark {
    font-family: var(--vc-font-display);
    font-size: 1.25rem;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--sf-ink);
  }

  .mock-edition {
    font-size: 0.8125rem;
    font-weight: 500;
    color: var(--sf-muted);
    padding-inline-start: 0.5rem;
  }

  .mock-nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1.25rem;
  }

  .mock-nav-link {
    min-height: 44px;
    padding: 0 0.25rem;
    background: transparent;
    border: 0;
    color: var(--sf-muted);
    font-size: 0.9375rem;
    font-weight: 500;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: color 180ms ease, border-color 180ms ease;
  }

  .mock-nav-link[aria-current='page'] {
    color: var(--sf-ink);
    border-bottom-color: var(--sf-accent);
  }

  .mock-actions {
    margin-inline-start: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
    font-size: 0.875rem;
    color: var(--sf-muted);
  }

  .mock-utility {
    color: var(--sf-muted);
  }

  .mock-lang {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  .mock-lang-btn {
    min-height: 44px;
    padding: 0 0.35rem;
    background: transparent;
    border: 0;
    color: var(--sf-muted);
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
  }

  .mock-lang-btn[aria-current='true'] {
    color: var(--sf-ink);
    font-weight: 600;
  }

  .mock-context-band {
    background-color: var(--sf-surface);
    padding: 1.5rem clamp(1.25rem, 3vw, 2rem);
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  .mock-context-path {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--sf-accent);
    font-variant-numeric: tabular-nums;
  }

  .mock-context-title {
    margin: 0;
    font-family: var(--vc-font-display);
    font-size: clamp(1.25rem, 2vw, 1.5rem);
    font-weight: 500;
    line-height: 1.2;
    color: var(--sf-ink);
  }

  .mock-context-copy {
    margin: 0;
    font-size: 1rem;
    line-height: 1.5;
    color: var(--sf-muted);
    max-width: 60ch;
  }

  .mock-footer {
    padding: 1.5rem clamp(1.25rem, 3vw, 2rem);
    display: flex;
    flex-wrap: wrap;
    gap: 1.25rem 2rem;
    justify-content: space-between;
    align-items: flex-end;
  }

  .mock-footer-lockup {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .mock-footer-name {
    font-family: var(--vc-font-display);
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--sf-ink);
  }

  .mock-footer-note {
    margin: 0.35rem 0 0;
    font-size: 0.875rem;
    color: var(--sf-muted);
  }

  .mock-footer-links {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .mock-footer-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.25rem;
    font-size: 0.875rem;
    color: var(--sf-ink);
  }

  .mock-footer-repo {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--sf-muted);
  }

  @media (hover: hover) and (pointer: fine) {
    .ctrl-btn:hover {
      background-color: var(--vc-ink);
      color: #f4f4f2;
    }

    .ctrl-btn[aria-pressed='true']:hover {
      background-color: #1b5666;
      color: #ffffff;
    }

    .mock-nav-link:hover,
    .mock-lang-btn:hover {
      color: var(--sf-ink);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ctrl-btn,
    .site-frame,
    .mock-nav-link {
      transition: none;
    }
  }
</style>
