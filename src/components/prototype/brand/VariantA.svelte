<script lang="ts">
  import { onMount } from 'svelte';

  import Plate from '@/components/ds/Plate.svelte';
  import ColophonSeal, { type SealPolarity } from './variant-a/ColophonSeal.svelte';
  import OldFaviconRetired from './variant-a/OldFaviconRetired.svelte';
  import {
    BRAND_SWATCHES,
    DESIGN_MD_AMENDMENT,
    DO_DONT_ITEMS,
    SCHEMATIC_FOCUS,
    SCHEMATIC_RAILS,
    TYPE_SPECIMENS,
    VOICE_ROWS,
  } from './variant-a/brandData';

  type ScaleOption = '16' | '32' | '64' | 'lockup';

  const POLARITIES: readonly {
    id: SealPolarity;
    label: string;
    hex: string;
    bg: string;
    fg: string;
    muted: string;
  }[] = [
    {
      id: 'paper',
      label: 'Papel',
      hex: '#f6f1e7',
      bg: '#f6f1e7',
      fg: '#17130f',
      muted: '#4b4238',
    },
    {
      id: 'ink',
      label: 'Tinta',
      hex: '#17130f',
      bg: '#17130f',
      fg: '#f6f1e7',
      muted: '#cfc0a8',
    },
    {
      id: 'wine',
      label: 'Vinho',
      hex: '#a51c30',
      bg: '#a51c30',
      fg: '#f6f1e7',
      muted: '#efe7d8',
    },
    {
      id: 'mono',
      label: 'Impressão P&B',
      hex: '#ffffff',
      bg: '#ffffff',
      fg: '#17130f',
      muted: '#4b4238',
    },
  ];

  const SCALES: readonly {
    id: ScaleOption;
    label: string;
    px: number;
    note: string;
  }[] = [
    { id: '16', label: '16px favicon', px: 16, note: 'Escala real de aba (16 × 16 px)' },
    { id: '32', label: '32px', px: 32, note: 'Ícone de barra e atalho (32 × 32 px)' },
    { id: '64', label: '64px', px: 64, note: 'Selo de prancha e avatar (64 × 64 px)' },
    { id: 'lockup', label: 'Lockup completo', px: 48, note: 'Selo DCG + wordmark em serifa' },
  ];

  let rootEl: HTMLDivElement | undefined = $state();
  let polarity = $state<SealPolarity>('paper');
  let scale = $state<ScaleOption>('64');
  let copiedAmendment = $state(false);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  const activePolarity = $derived(
    POLARITIES.find((item) => item.id === polarity) ?? POLARITIES[0],
  );
  const activeScale = $derived(
    SCALES.find((item) => item.id === scale) ?? SCALES[2],
  );

  function selectPolarity(next: SealPolarity) {
    polarity = next;
  }

  function selectScale(next: ScaleOption) {
    scale = next;
  }

  async function copyAmendment() {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(DESIGN_MD_AMENDMENT);
      copiedAmendment = true;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copiedAmendment = false;
      }, 2400);
    } catch {
      copiedAmendment = false;
    }
  }

  onMount(() => {
    if (!rootEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-reveal]'));

    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }

    rootEl.classList.add('js-motion');

    const revealVisibleAndPassed = () => {
      const nearEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight * 0.65;
      const limit = window.innerHeight * 1.05;
      for (const el of targets) {
        if (nearEnd || el.getBoundingClientRect().top <= limit) {
          el.classList.add('is-in');
          observer?.unobserve(el);
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.02 },
    );

    for (const el of targets) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
        el.classList.add('is-in');
      } else {
        observer.observe(el);
      }
    }

    window.addEventListener('scroll', revealVisibleAndPassed, { passive: true });

    return () => {
      window.removeEventListener('scroll', revealVisibleAndPassed);
      observer.disconnect();
      if (copyTimer) clearTimeout(copyTimer);
    };
  });
</script>

<div class="variant-a" bind:this={rootEl}>
  <!-- Hero: Open-spread editorial monograph -->
  <header class="hero-spread">
    <div class="container spread-grid">
      <div class="hero-copy">
        <p class="doc-meta">Direção B · Manual · datacareer.guide</p>
        <h1 class="hero-title">
          Colofão editorial
          <br />
          Data Career Guide
        </h1>
        <p class="hero-lead">
          Manual de marca e selo tipográfico DCG para substituir o antigo ícone azul-marinho por uma assinatura de prensa técnica em papel, tinta e vinho.
        </p>
        <div class="hero-actions">
          <a href="#identidade" class="primary-btn">Inspecionar sistema</a>
          <a href="#emenda-design" class="text-link">Ver emenda ao DESIGN.md</a>
        </div>
        <p class="hero-colophon-note">
          Selo quadrado sem cantos arredondados · Iowan Old Style e Jost · Contraste mínimo 4,9:1 em todo texto de apoio.
        </p>
      </div>

      <div class="prover-panel" aria-label="Provador de Selo e Superfície">
        <div class="prover-header">
          <p class="prover-title">Provador de Selo e Superfície</p>
          <p class="prover-meta">{activePolarity.label} {activePolarity.hex} · {activeScale.label}</p>
        </div>

        <div class="prover-controls">
          <div class="control-group" role="group" aria-label="Polaridade da superfície">
            {#each POLARITIES as item (item.id)}
              <button
                type="button"
                class="control-btn"
                class:is-active={polarity === item.id}
                aria-pressed={polarity === item.id}
                onclick={() => selectPolarity(item.id)}
              >
                {item.label}
              </button>
            {/each}
          </div>

          <div class="control-group" role="group" aria-label="Escala do selo">
            {#each SCALES as item (item.id)}
              <button
                type="button"
                class="control-btn"
                class:is-active={scale === item.id}
                aria-pressed={scale === item.id}
                onclick={() => selectScale(item.id)}
              >
                {item.label}
              </button>
            {/each}
          </div>
        </div>

        <div
          class="prover-stage"
          style={`background-color: ${activePolarity.bg}; color: ${activePolarity.fg};`}
        >
          <div class="stage-specimen">
            {#if scale === 'lockup'}
              <div class="live-lockup">
                <ColophonSeal {polarity} size={56} animateStroke={true} />
                <div class="live-lockup-text">
                  <span class="lockup-name" style={`color: ${activePolarity.fg};`}>Data Career Guide</span>
                  <span class="lockup-domain" style={`color: ${activePolarity.muted};`}>datacareer.guide</span>
                </div>
              </div>
            {:else}
              <div class="live-seal-stack">
                <ColophonSeal {polarity} size={activeScale.px} animateStroke={true} />
                {#if activeScale.px < 64}
                  <div class="loupe-companion" aria-hidden="true">
                    <ColophonSeal {polarity} size={112} animateStroke={true} />
                    <span class="loupe-caption" style={`color: ${activePolarity.muted};`}>
                      Ampliação de leitura · matriz 64×64
                    </span>
                  </div>
                {/if}
              </div>
            {/if}
          </div>

          <div class="stage-foot">
            <span class="stage-note" style={`color: ${activePolarity.muted};`}>
              {activeScale.note}
            </span>
            <span class="stage-sync" style={`color: ${activePolarity.muted};`}>
              Sincronizado com aba do navegador e avatar do GitHub
            </span>
          </div>
        </div>
      </div>
    </div>
  </header>

  <!-- 1. Identidade & Logo System -->
  <section id="identidade" class="section-band">
    <div class="container asym-grid">
      <div class="sticky-col" data-reveal style="--reveal-i: 0">
        <h2 class="section-head">Sistema do selo DCG</h2>
        <p class="section-lead">
          Um selo de dois registros: bloco superior com o monograma geométrico DCG em corte reto e barra inferior em vinho editorial.
        </p>
        <p class="body-copy">
          Ao contrário do antigo distintivo arredondado em <code>IBM Plex Mono</code>, o colofão dispensa caixa de aplicativo, usa cantos vivos de 0px e sustenta leitura clara a 16px sem colapsar as aberturas do C e do G.
        </p>
      </div>

      <div class="proof-col">
        <!-- Primary lockup + clearspace -->
        <div class="proof-plain" data-reveal style="--reveal-i: 1">
          <h3 class="block-head">Assinatura primária e área de reserva</h3>
          <p class="diagram-caption">
            Margem mínima livre igual à altura da barra vinho (12/64 do lado do selo) em todo o perímetro. Largura mínima do conjunto completo: 140px.
          </p>
          <div class="clearspace-frame">
            <div class="lockup-primary">
              <ColophonSeal polarity="paper" size={64} />
              <div class="wordmark-stack">
                <span class="wordmark-serif">Data Career Guide</span>
                <span class="wordmark-sub">Manual aberto de engenharia de dados</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Scale ladder: 16, 32, 64, 160 -->
        <div class="surface-block" data-reveal style="--reveal-i: 2">
          <h3 class="block-head">Escala progressiva · 16px a 160px</h3>
          <table class="ledger-table">
            <thead>
              <tr>
                <th scope="col">Selo</th>
                <th scope="col">Medida</th>
                <th scope="col">Aplicação</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><ColophonSeal polarity="paper" size={16} /></td>
                <td class="tabular">16 × 16 px</td>
                <td>Favicon e aba do navegador</td>
              </tr>
              <tr>
                <td><ColophonSeal polarity="paper" size={32} /></td>
                <td class="tabular">32 × 32 px</td>
                <td>TopNav e atalho do sistema</td>
              </tr>
              <tr>
                <td><ColophonSeal polarity="paper" size={64} /></td>
                <td class="tabular">64 × 64 px</td>
                <td>Avatar GitHub e prancha</td>
              </tr>
              <tr>
                <td><ColophonSeal polarity="paper" size={96} /></td>
                <td class="tabular">160 × 160 px</td>
                <td>Colofão de capa e cartões</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Polarity variants -->
        <div class="surface-block" data-reveal style="--reveal-i: 3">
          <h3 class="block-head">Variantes de polaridade · claro, escuro e monocromático</h3>
          <table class="ledger-table">
            <thead>
              <tr>
                <th scope="col">Selo</th>
                <th scope="col">Superfície</th>
                <th scope="col">Base</th>
              </tr>
            </thead>
            <tbody>
              {#each POLARITIES as item (item.id)}
                <tr>
                  <td>
                    <span class="polarity-chip" style={`background-color: ${item.bg};`}>
                      <ColophonSeal polarity={item.id} size={40} />
                    </span>
                  </td>
                  <td>{item.label}</td>
                  <td class="tabular">{item.hex}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

        <!-- Do vs Don't visual proofs -->
        <div class="proof-plain" data-reveal style="--reveal-i: 4">
          <h3 class="block-head">Provas de uso · fazer versus evitar</h3>
          <div class="dodont-list">
            {#each DO_DONT_ITEMS as item (item.kind)}
              <div class="dodont-pair">
                <div class="do-cell">
                  <div class="specimen-mini">
                    {#if item.kind === 'corners'}
                      <ColophonSeal polarity="paper" size={40} />
                    {:else if item.kind === 'typeface'}
                      <div class="mini-lockup">
                        <ColophonSeal polarity="paper" size={28} />
                        <span class="mini-serif">Data Career Guide</span>
                      </div>
                    {:else if item.kind === 'clearspace'}
                      <div class="clear-ok">
                        <ColophonSeal polarity="paper" size={32} />
                      </div>
                    {:else}
                      <div class="contrast-ok">
                        <ColophonSeal polarity="ink" size={36} />
                      </div>
                    {/if}
                  </div>
                  <p class="verdict-title">Fazer · {item.title}</p>
                  <p class="verdict-copy">{item.doCopy}</p>
                </div>

                <div class="dont-cell">
                  <div class="specimen-mini">
                    {#if item.kind === 'corners'}
                      <div class="anti-round">
                        <OldFaviconRetired size={40} />
                      </div>
                    {:else if item.kind === 'typeface'}
                      <div class="mini-lockup">
                        <OldFaviconRetired size={28} />
                        <span class="mini-caps-bad">Data  Career  Guide</span>
                      </div>
                    {:else if item.kind === 'clearspace'}
                      <div class="clear-cramped">
                        <ColophonSeal polarity="paper" size={32} />
                        <span class="cramped-text">DataCareerGuide</span>
                      </div>
                    {:else}
                      <div class="contrast-bad">
                        <ColophonSeal polarity="paper" size={36} />
                      </div>
                    {/if}
                  </div>
                  <p class="verdict-title verdict-dont">Evitar</p>
                  <p class="verdict-copy">{item.dontCopy}</p>
                </div>
              </div>
            {/each}
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 2. Full-width inverted ink chapter: Dark/Mono reversal & Site Application -->
  <section id="aplicacao-site" class="ink-chapter">
    <div class="container asym-grid">
      <div class="sticky-col" data-reveal style="--reveal-i: 0">
        <h2 class="section-head ink-head">O site em papel e tinta</h2>
        <p class="section-lead ink-lead">
          O selo entra no cabeçalho sem alterar a barra limpa definida no DESIGN.md: zero bordas, zero desfoque e links diretos em Jost.
        </p>
        <p class="body-copy ink-body">
          Este capítulo invertido em tinta (#17130f) prova que a leitura editorial e o sistema de navegação sobrevivem à inversão completa sem perda de contraste. No rodapé, a marca retorna em escala generosa de fechamento.
        </p>
      </div>

      <div class="proof-col" data-reveal style="--reveal-i: 1">
        <!-- [data-ui] preview >= 300x200px, NO h1-h6 inside -->
        <div class="site-preview-frame" data-ui aria-label="Prévia ao vivo de TopNav e Footer na Variante A">
          <div class="site-preview-bar">
            <span class="preview-caption">Aplicação real · TopNav.astro + Footer.astro</span>
            <span class="preview-caption tabular">1280 px · Papel #f6f1e7</span>
          </div>

          <div class="site-canvas">
            <div class="mock-topnav">
              <div class="mock-brand">
                <ColophonSeal polarity="paper" size={20} />
                <span class="mock-wordmark">Data Career Guide</span>
                <span class="mock-preview-tag">
                  <span class="mock-dot" aria-hidden="true"></span>
                  Prévia
                </span>
              </div>

              <div class="mock-nav-links">
                <span class="mock-nav-active">Trilhas</span>
                <span>Certificações</span>
                <span>Notas</span>
                <span>Flashcards</span>
              </div>

              <div class="mock-nav-utils">
                <span>Buscar</span>
                <span>Progresso</span>
                <span class="mock-lang"><strong>PT</strong> · EN</span>
              </div>
            </div>

            <div class="mock-page-excerpt">
              <p class="mock-excerpt-title">Engenharia de Dados</p>
              <p class="mock-excerpt-text">
                Dezessete cursos organizados por pré-requisitos explícitos, notas conceituais ligadas e projeto final de verificação.
              </p>
            </div>

            <div class="mock-footer">
              <div class="mock-footer-left">
                <div class="mock-footer-brand">
                  <ColophonSeal polarity="paper" size={24} />
                  <span class="mock-footer-wordmark">Data Career Guide</span>
                </div>
                <p class="mock-footer-note">Material aberto para estudo em dados · licença MIT.</p>
              </div>
              <div class="mock-footer-links">
                <span>MIT License</span>
                <span>Contributors</span>
                <span>Contribuir</span>
                <span>Privacidade</span>
                <span>Preferências de cookies</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 3. Digital Kit -->
  <section id="kit-digital" class="section-band">
    <div class="container">
      <div class="kit-intro" data-reveal style="--reveal-i: 0">
        <h2 class="section-head">Kit digital da marca</h2>
        <p class="section-lead">
          Quatro superfícies reais de distribuição, atualizadas em tempo real pela polaridade escolhida no provador ({activePolarity.label}).
        </p>
      </div>

      <div class="kit-grid">
        <!-- 3A. Browser tab simulation -->
        <article class="kit-card" data-reveal style="--reveal-i: 1">
          <div class="kit-preview browser-sim" data-ui aria-label="Simulação de abas do navegador">
            <div class="browser-tabs-strip">
              <div class="browser-tab is-retired">
                <OldFaviconRetired size={16} />
                <span class="tab-label">Antes · DC aposentado</span>
              </div>
              <div class="browser-tab is-active">
                <ColophonSeal {polarity} size={16} />
                <span class="tab-label">Data Career Guide · Trilhas</span>
              </div>
            </div>
            <div class="browser-address-bar">
              <span class="address-pill">https://datacareer.guide/trilhas/engenharia</span>
              <span class="address-scale">16px ativo</span>
            </div>
            <div class="browser-compare-body">
              <div class="compare-side">
                <OldFaviconRetired size={32} />
                <div class="compare-info">
                  <span class="compare-title">Aposentado · #0f172a</span>
                  <span class="compare-desc">Caixa arredondada genérica DC em monoespaço</span>
                </div>
              </div>
              <div class="compare-side">
                <ColophonSeal {polarity} size={32} />
                <div class="compare-info">
                  <span class="compare-title">Novo · Colofão DCG</span>
                  <span class="compare-desc">Retângulo reto de prensa com barra vinho</span>
                </div>
              </div>
            </div>
          </div>
          <p class="kit-caption">
            Aba do navegador (16px e 32px): contraste imediato entre o antigo favicon arredondado e o novo selo DCG.
          </p>
        </article>

        <!-- 3B. GitHub Org Avatar -->
        <article class="kit-card" data-reveal style="--reveal-i: 2">
          <div class="kit-preview gh-avatar-sim" data-ui aria-label="Avatar da organização no GitHub">
            <div class="gh-org-row">
              <div class="avatar-samples">
                <div class="avatar-box" style={`background-color: ${activePolarity.bg};`}>
                  <ColophonSeal {polarity} size={64} />
                </div>
                <div class="avatar-circle" style={`background-color: ${activePolarity.bg};`}>
                  <ColophonSeal {polarity} size={56} />
                </div>
              </div>
              <div class="gh-org-meta">
                <span class="gh-org-name">datacareer-guide</span>
                <span class="gh-org-bio">Manual técnico aberto de engenharia, análise e ciência de dados.</span>
                <span class="gh-org-url">datacareer.guide · github.com/datacareer-guide</span>
              </div>
            </div>
            <div class="avatar-crop-note">
              <span>Recorte quadrado (PNG 512px)</span>
              <span>Recorte circular de lista (margem segura 22%)</span>
            </div>
          </div>
          <p class="kit-caption">
            Avatar da organização no GitHub: área de respiro garante integridade das letras DCG mesmo em máscara circular.
          </p>
        </article>

        <!-- 3C. OG / Social Card -->
        <article class="kit-card" data-reveal style="--reveal-i: 3">
          <div class="kit-preview og-card-sim" data-ui aria-label="Cartão social Open Graph 1200 por 630">
            <div class="og-inner">
              <div class="og-top">
                <div class="og-brand">
                  <ColophonSeal polarity="paper" size={32} />
                  <span class="og-brand-name">Data Career Guide</span>
                </div>
                <span class="og-domain">datacareer.guide</span>
              </div>
              <div class="og-main">
                <p class="og-title">Trilha de Engenharia de Dados · 101–301</p>
                <p class="og-sub">17 cursos sequenciais, notas ligadas e simulado de certificação.</p>
              </div>
              <svg class="og-rails" viewBox="0 0 420 48" aria-hidden="true">
                <path d="M 8 16 H 170 L 194 34 H 412" fill="none" stroke="#cfc0a8" stroke-width="1.6" />
                <path d="M 8 34 H 140" fill="none" stroke="#cfc0a8" stroke-width="1.6" />
                <circle cx="64" cy="16" r="4" fill="#f6f1e7" stroke="#685a4b" stroke-width="1.5" />
                <circle cx="132" cy="16" r="4" fill="#f6f1e7" stroke="#685a4b" stroke-width="1.5" />
                <circle cx="244" cy="34" r="6.5" fill="#a51c30" />
                <circle cx="336" cy="34" r="4" fill="#f6f1e7" stroke="#685a4b" stroke-width="1.5" />
              </svg>
            </div>
            <div class="og-spine" aria-hidden="true"></div>
          </div>
          <p class="kit-caption">
            Cartão Open Graph (proporção 1200×630): tipografia em serifa, selo DCG e trilho esquemático sem degradê.
          </p>
        </article>

        <!-- 3D. GitHub README Banner -->
        <article class="kit-card" data-reveal style="--reveal-i: 4">
          <div class="kit-preview readme-sim" data-ui aria-label="Banner de cabeçalho para README no GitHub">
            <div class="readme-repo-bar">
              <span>datacareer-guide / datacareer-guide.github.io</span>
              <span>README.md</span>
            </div>
            <div class="readme-banner">
              <div class="readme-left">
                <div class="readme-lockup">
                  <ColophonSeal polarity="paper" size={44} />
                  <span class="readme-title">Data Career Guide</span>
                </div>
                <p class="readme-pitch">
                  Currículo estruturado, notas de referência e simulados para engenharia, análise e ciência de dados em português e inglês.
                </p>
              </div>
              <div class="readme-stats">
                <span>3 trilhas</span>
                <span>17 cursos</span>
                <span>Licença MIT</span>
              </div>
            </div>
          </div>
          <p class="kit-caption">
            Banner de README no GitHub: versão horizontal em papel #f6f1e7 com dobra limpa para temas claro e escuro do repositório.
          </p>
        </article>
      </div>
    </div>
  </section>

  <!-- 4. Visual System: Swatches, Type Specimen & Plate Rule -->
  <section id="sistema-visual" class="section-band surface-band">
    <div class="container">
      <div class="visual-header" data-reveal style="--reveal-i: 0">
        <h2 class="section-head">Cor, escala e prancha</h2>
        <p class="section-lead">
          Um papel, uma tinta e um vinho editorial. Cinco passos de escala sem tamanhos intermediários e a mesma geometria ortogonal na prancha de pré-requisitos.
        </p>
      </div>

      <!-- Color Swatches -->
      <div class="swatch-grid" data-reveal style="--reveal-i: 1">
        {#each BRAND_SWATCHES as swatch (swatch.token)}
          <div class="swatch-block" style={`background-color: ${swatch.hex}; color: ${swatch.textHex};`}>
            <div class="swatch-top">
              <span class="swatch-name">{swatch.name}</span>
              <span class="swatch-hex">{swatch.hex}</span>
            </div>
            <div class="swatch-bottom">
              <span class="swatch-token">{swatch.token}</span>
              <span class="swatch-contrast">{swatch.contrastLabel}</span>
              <span class="swatch-role">{swatch.role}</span>
            </div>
          </div>
        {/each}
      </div>

      <!-- 5-Step Type Specimen + Plate Integration -->
      <div class="system-split">
        <div class="type-column" data-reveal style="--reveal-i: 2">
          <h3 class="block-head">Escala tipográfica de cinco passos</h3>
          <table class="ledger-table specimen-table">
            <caption class="visually-hidden">Passo, medida e amostra de cada degrau da escala</caption>
            <tbody>
              {#each TYPE_SPECIMENS as item (item.step)}
                <tr>
                  <td class="specimen-meta-cell">
                    <span class="specimen-step">{item.step}</span>
                    <span class="specimen-spec">{item.spec} · {item.face}</span>
                  </td>
                  <td>
                    <p class={`specimen-sample sample-${item.kind}`}>{item.sample}</p>
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

        <div class="plate-column" data-reveal style="--reveal-i: 3">
          <h3 class="block-head">Integração com a prancha esquemática</h3>
          <div class="plate-wrap">
            <Plate
              rails={SCHEMATIC_RAILS}
              focus={SCHEMATIC_FOCUS}
              label="Prancha esquemática de pré-requisitos com três trilhos e parada ativa em 201"
              caption="Figura 1. Os trilhos a 45 graus e o ponto ativo em vinho #a51c30 partilham a mesma disciplina de ângulo vivo e barra base do selo DCG."
            />
          </div>
          <p class="body-copy">
            A regra de integração proíbe arredondamentos de cartões ou sombras sob o diagrama: tanto a prancha quanto o selo operam por peso de linha (1,4px), ângulos puros e um único foco em #a51c30.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- 5. Voice, positioning & naming -->
  <section id="voz" class="section-band">
    <div class="container asym-grid">
      <div class="sticky-col" data-reveal style="--reveal-i: 0">
        <h2 class="section-head">Voz de manual técnico</h2>
        <p class="section-lead">
          Português primeiro, inglês em paralelo, sempre em frases diretas que descrevem o que o módulo exige e entrega.
        </p>
        <p class="body-copy">
          Nada de promessas de mercado ou adjetivos de campanha. O manual nunca afirma ter login em nuvem nem sincronização entre dispositivos enquanto o progresso residir no navegador local.
        </p>
      </div>

      <div class="proof-col" data-reveal style="--reveal-i: 1">
        <div class="table-wrap">
          <table class="voice-table">
            <thead>
              <tr>
                <th scope="col">Contexto</th>
                <th scope="col">Antes · Genérico</th>
                <th scope="col">Depois · Manual editorial</th>
              </tr>
            </thead>
            <tbody>
              {#each VOICE_ROWS as row (row.context)}
                <tr>
                  <td class="cell-context">{row.context}</td>
                  <td class="cell-before">{row.before}</td>
                  <td class="cell-after">{row.after}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>

  <!-- 6. Proposed DESIGN.md amendment -->
  <section id="emenda-design" class="section-band surface-band">
    <div class="container asym-grid">
      <div class="sticky-col" data-reveal style="--reveal-i: 0">
        <h2 class="section-head">Emenda para o DESIGN.md</h2>
        <p class="section-lead">
          Se a Variante A for escolhida, o texto ao lado entra literalmente como seção Marca no contrato visual do repositório.
        </p>
        <p class="body-copy">
          A emenda formaliza o selo quadrado DCG de 64×64 unidades, as quatro polaridades autorizadas e a aposentadoria definitiva de <code>public/favicon.svg</code> atual.
        </p>
        <div class="amendment-actions">
          <button type="button" class="primary-btn" onclick={copyAmendment}>
            {copiedAmendment ? 'Emenda copiada' : 'Copiar bloco Markdown'}
          </button>
          <span class="copy-status" aria-live="polite">
            {copiedAmendment ? 'Conteúdo copiado para a área de transferência.' : ''}
          </span>
        </div>
      </div>

      <div class="proof-col" data-reveal style="--reveal-i: 1">
        <div class="code-panel">
          <pre><code>{DESIGN_MD_AMENDMENT}</code></pre>
        </div>
      </div>
    </div>
  </section>

  <!-- Closing Monograph Footer -->
  <footer class="monograph-close">
    <div class="container close-inner" data-reveal style="--reveal-i: 0">
      <div class="close-top">
        <div class="close-identity">
          <ColophonSeal {polarity} size={48} />
          <div>
            <p class="close-name">Variante A · Colofão Editorial</p>
            <p class="close-sub">Protótipo de identidade visual fiel à Direção B · Manual.</p>
          </div>
        </div>
        <div class="close-nav">
          <a href="#identidade">Identidade</a>
          <a href="#aplicacao-site">Site</a>
          <a href="#kit-digital">Kit digital</a>
          <a href="#sistema-visual">Sistema visual</a>
          <a href="#voz">Voz</a>
          <a href="#emenda-design">DESIGN.md</a>
        </div>
      </div>

      <p class="close-wordmark">Data Career Guide</p>
      <p class="close-legal">
        datacareer.guide · Papéis #f6f1e7 e #efe7d8 · Tinta #17130f · Vinho #a51c30 · Uso exclusivo de prototipagem em /prototype/brand.
      </p>
    </div>
  </footer>
</div>

<style>
  .variant-a {
    --bg: #f6f1e7;
    --surface: #efe7d8;
    --surface-muted: #e8dcc9;
    --ink: #17130f;
    --ink-secondary: #4b4238;
    --ink-muted: #685a4b;
    --accent: #a51c30;
    --accent-fg: #f6f1e7;
    --border: #cfc0a8;
    --margin: clamp(1rem, 5vw, 4rem);
    --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
    --ease-expo: cubic-bezier(0.16, 1, 0.3, 1);

    background-color: var(--bg);
    color: var(--ink);
    font-family: 'Jost', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
    font-size: 1rem;
    line-height: 1.55;
    padding-bottom: 5.5rem;
    overflow-x: clip;
  }

  .container {
    width: 100%;
    max-width: 82rem;
    margin-inline: auto;
    padding-inline: var(--margin);
  }

  /* Hero */
  .hero-spread {
    padding-block: clamp(2.5rem, 6vw, 5.5rem) clamp(3rem, 6vw, 5rem);
  }

  .spread-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
    gap: clamp(2rem, 4.5vw, 4.5rem);
    align-items: start;
  }

  .hero-copy {
    min-width: 0;
  }

  .doc-meta {
    margin: 0 0 1rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--ink-muted);
    font-variant-numeric: tabular-nums;
  }

  .hero-title {
    margin: 0 0 1.25rem;
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-weight: 400;
    font-size: clamp(2.15rem, 5.1vw, 4.75rem);
    line-height: 0.98;
    letter-spacing: -0.02em;
    color: var(--ink);
    animation: hero-enter 440ms var(--ease-expo) both;
  }

  @keyframes hero-enter {
    from {
      opacity: 0.78;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  .hero-lead {
    margin: 0 0 1.75rem;
    max-width: 48ch;
    font-size: clamp(1.125rem, 1.5vw, 1.3125rem);
    line-height: 1.45;
    color: var(--ink);
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1.25rem 1.75rem;
    margin-bottom: 1.5rem;
  }

  .primary-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0.625rem 1.375rem;
    background-color: var(--accent);
    color: var(--accent-fg);
    border: 0;
    border-radius: 2px;
    font-family: inherit;
    font-size: 0.9375rem;
    font-weight: 500;
    text-decoration: none;
    cursor: pointer;
    transition: background-color 180ms ease, transform 140ms var(--ease-out);
  }

  .primary-btn:hover {
    background-color: #871626;
  }

  .primary-btn:active {
    transform: scale(0.97);
  }

  .text-link {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: var(--ink);
    font-size: 0.9375rem;
    font-weight: 500;
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 2px;
    text-underline-offset: 0.25em;
    transition: color 180ms ease;
  }

  .text-link:hover {
    color: var(--accent);
  }

  .hero-colophon-note {
    margin: 0;
    max-width: 46ch;
    font-size: 0.875rem;
    color: var(--ink-secondary);
  }

  /* Provador de Selo e Superficie */
  .prover-panel {
    min-width: 0;
    background-color: var(--surface);
    padding: clamp(1.25rem, 2.5vw, 2rem);
  }

  .prover-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.5rem 1rem;
    margin-bottom: 1rem;
  }

  .prover-title {
    margin: 0;
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: 1.25rem;
    font-weight: 400;
    color: var(--ink);
  }

  .prover-meta {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--ink-muted);
    font-variant-numeric: tabular-nums;
  }

  .prover-controls {
    display: grid;
    gap: 0.625rem;
    margin-bottom: 1.25rem;
  }

  .control-group {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  .control-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0.5rem 0.875rem;
    background-color: var(--bg);
    color: var(--ink);
    border: 0;
    border-radius: 2px;
    font-family: inherit;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 180ms ease, color 180ms ease, transform 140ms var(--ease-out);
  }

  .control-btn:hover {
    background-color: var(--surface-muted);
  }

  .control-btn.is-active {
    background-color: var(--ink);
    color: var(--bg);
  }

  .control-btn:active {
    transform: scale(0.97);
  }

  .prover-stage {
    padding: clamp(1.5rem, 3vw, 2.5rem);
    min-height: 15rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.5rem;
    transition: background-color 240ms var(--ease-out), color 240ms var(--ease-out);
  }

  .stage-specimen {
    display: flex;
    align-items: center;
    min-height: 8rem;
  }

  .live-lockup {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem 1.25rem;
  }

  .live-lockup-text {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .lockup-name {
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: clamp(1.5rem, 2.4vw, 2rem);
    line-height: 1.05;
    letter-spacing: -0.015em;
  }

  .lockup-domain {
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
  }

  .live-seal-stack {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 1.5rem 2rem;
  }

  .loupe-companion {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .loupe-caption {
    font-size: 0.8125rem;
  }

  .stage-foot {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .stage-note,
  .stage-sync {
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
  }

  /* Sections */
  .section-band {
    padding-block: clamp(3.5rem, 7vw, 6.5rem);
  }

  .surface-band {
    background-color: var(--surface);
  }

  .asym-grid {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: clamp(2rem, 4.5vw, 4.5rem);
    align-items: start;
  }

  .sticky-col {
    min-width: 0;
  }

  .proof-col {
    display: grid;
    gap: clamp(1.75rem, 3vw, 2.75rem);
    min-width: 0;
  }

  .section-head {
    margin: 0 0 1rem;
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-weight: 400;
    font-size: clamp(1.625rem, 3.2vw, 2.5rem);
    line-height: 1.08;
    letter-spacing: -0.015em;
    color: var(--ink);
  }

  .section-lead {
    margin: 0 0 1rem;
    max-width: 44ch;
    font-size: clamp(1.0625rem, 1.4vw, 1.25rem);
    line-height: 1.45;
    color: var(--ink);
  }

  .body-copy {
    margin: 0;
    max-width: 56ch;
    font-size: 1rem;
    line-height: 1.55;
    color: var(--ink);
  }

  .surface-block {
    background-color: var(--surface);
    padding: clamp(1.25rem, 2.5vw, 2rem);
    min-width: 0;
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* Two of the four proof blocks are evidence set on the page ground; the two that hold tables keep the tone step. */
  .proof-plain {
    padding: clamp(1.25rem, 2.5vw, 2rem);
    min-width: 0;
  }

  .block-head {
    margin: 0 0 0.75rem;
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-weight: 600;
    font-size: 1.25rem;
    line-height: 1.2;
    color: var(--ink);
  }

  /* Lockup & Clearspace */
  .clearspace-frame {
    margin-top: 1rem;
    background-color: var(--bg);
    padding: 1.5rem;
    display: inline-flex;
    max-width: 100%;
    overflow-x: auto;
  }

  .lockup-primary {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1.125rem;
  }

  .wordmark-stack {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .wordmark-serif {
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: 1.5rem;
    line-height: 1.05;
    letter-spacing: -0.015em;
    color: var(--ink);
  }

  .wordmark-sub {
    font-size: 0.875rem;
    color: var(--ink-secondary);
  }

  .diagram-caption {
    margin: 0;
    font-size: 0.875rem;
    color: var(--ink-secondary);
    max-width: 56ch;
  }

  /* Ledger tables replacing icon-cards & specimen blocks */
  .ledger-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 1rem;
    background-color: var(--bg);
  }

  .ledger-table th,
  .ledger-table td {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #cfc0a8;
    vertical-align: middle;
  }

  .ledger-table th {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--ink-secondary);
  }

  .polarity-chip {
    display: inline-grid;
    place-items: center;
    padding: 0.5rem;
  }

  .specimen-meta-cell {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .specimen-spec {
    font-size: 0.875rem;
    color: var(--ink-muted);
    font-variant-numeric: tabular-nums;
  }

  /* Do / Don't */
  .dodont-list {
    display: grid;
    gap: 0.75rem;
  }

  .dodont-pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .do-cell {
    background-color: var(--bg);
    padding: 1.125rem;
  }

  .dont-cell {
    background-color: #f3e2e2;
    padding: 1.125rem;
  }

  .specimen-mini {
    min-height: 3.5rem;
    display: flex;
    align-items: center;
    margin-bottom: 0.75rem;
  }

  .mini-lockup {
    display: flex;
    align-items: center;
    gap: 0.625rem;
  }

  .mini-serif {
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: 1.125rem;
    color: var(--ink);
  }

  .mini-caps-bad {
    font-size: 0.8125rem;
    letter-spacing: 0.18em;
    font-weight: 600;
    color: #4b4238;
  }

  .clear-ok {
    background-color: var(--surface);
    padding: 0.625rem;
  }

  .clear-cramped {
    display: inline-flex;
    align-items: center;
    gap: 0.125rem;
    background-color: var(--bg);
  }

  .cramped-text {
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--ink);
    transform: scaleY(0.82);
  }

  .contrast-ok {
    background-color: #17130f;
    padding: 0.625rem;
  }

  .contrast-bad {
    background-color: #d6cbb9;
    padding: 0.625rem;
    opacity: 0.55;
  }

  .anti-round {
    display: inline-flex;
  }

  .verdict-title {
    margin: 0 0 0.25rem;
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--ink);
  }

  .verdict-dont {
    color: var(--accent);
  }

  .verdict-copy {
    margin: 0;
    font-size: 0.875rem;
    color: var(--ink-secondary);
  }

  /* Full-width Inverted Ink Chapter */
  .ink-chapter {
    background-color: #17130f;
    color: #f6f1e7;
    padding-block: clamp(4rem, 8vw, 7rem);
  }

  .ink-head,
  .ink-lead,
  .ink-body {
    color: #f6f1e7;
  }

  .ink-lead {
    color: #efe7d8;
  }

  /* [data-ui] site preview */
  .site-preview-frame[data-ui] {
    background-color: #25201a;
    border: 1px solid #4b4238;
    padding: 1rem;
    min-width: 300px;
    min-height: 220px;
  }

  .site-preview-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
    color: #cfc0a8;
    font-size: 0.8125rem;
  }

  .tabular {
    font-variant-numeric: tabular-nums;
  }

  .site-canvas {
    background-color: #f6f1e7;
    color: #17130f;
    padding: 1.25rem 1.5rem;
    display: grid;
    gap: 2rem;
  }

  .mock-topnav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.875rem 1.5rem;
  }

  .mock-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .mock-wordmark {
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: 1.125rem;
    color: #17130f;
  }

  .mock-preview-tag {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.8125rem;
    color: #685a4b;
  }

  .mock-dot {
    width: 6px;
    height: 6px;
    border-radius: 9999px;
    background-color: #a51c30;
  }

  .mock-nav-links,
  .mock-nav-utils {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
    font-size: 0.875rem;
    color: #685a4b;
  }

  .mock-nav-active,
  .mock-lang strong {
    color: #17130f;
    font-weight: 500;
  }

  .mock-page-excerpt {
    background-color: #efe7d8;
    padding: 1.25rem;
  }

  .mock-excerpt-title {
    margin: 0 0 0.35rem;
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: 1.5rem;
    line-height: 1.1;
    color: #17130f;
  }

  .mock-excerpt-text {
    margin: 0;
    font-size: 0.9375rem;
    color: #4b4238;
    max-width: 52ch;
  }

  .mock-footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem 1.5rem;
    padding-top: 0.75rem;
  }

  .mock-footer-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
  }

  .mock-footer-wordmark {
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: 1.25rem;
    color: #17130f;
  }

  .mock-footer-note {
    margin: 0.35rem 0 0;
    font-size: 0.8125rem;
    color: #685a4b;
  }

  .mock-footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.625rem 1.125rem;
    font-size: 0.8125rem;
    color: #4b4238;
  }

  /* 3. Digital Kit */
  .kit-intro {
    max-width: 52ch;
    margin-bottom: clamp(2rem, 4vw, 3rem);
  }

  .kit-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(1.5rem, 3vw, 2.5rem);
  }

  .kit-card {
    display: grid;
    gap: 0.875rem;
    align-content: start;
    min-width: 0;
  }

  .kit-preview[data-ui] {
    background-color: #ffffff;
    border: 1px solid #cfc0a8;
    min-width: 300px;
    min-height: 220px;
    overflow: hidden;
  }

  .kit-caption {
    margin: 0;
    font-size: 0.9375rem;
    color: var(--ink-secondary);
  }

  /* Browser tab sim */
  .browser-sim[data-ui] {
    background-color: #e8dcc9;
    display: grid;
    grid-template-rows: auto auto 1fr;
  }

  .browser-tabs-strip {
    display: flex;
    align-items: flex-end;
    gap: 0.25rem;
    padding: 0.625rem 0.75rem 0;
    background-color: #ded0b8;
  }

  .browser-tab {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.875rem;
    font-size: 0.8125rem;
    max-width: 50%;
  }

  .browser-tab.is-retired {
    background-color: #efe7d8;
    color: #685a4b;
  }

  .browser-tab.is-active {
    background-color: #f6f1e7;
    color: #17130f;
    font-weight: 500;
  }

  .tab-label {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .browser-sim[data-ui] .browser-address-bar {
    background-color: #f6f1e7;
    padding: 0.5rem 0.875rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    border-bottom: 1px solid #cfc0a8;
    font-size: 0.8125rem;
  }

  .address-pill {
    color: #4b4238;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .address-scale {
    color: #a51c30;
    font-weight: 500;
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
  }

  .browser-compare-body {
    background-color: #f6f1e7;
    padding: 1rem;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    align-items: center;
  }

  .compare-side {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
  }

  .compare-info {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .compare-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #17130f;
  }

  .compare-desc {
    font-size: 0.8125rem;
    color: #4b4238;
  }

  /* GitHub Org Avatar */
  .gh-avatar-sim[data-ui] {
    background-color: #f6f1e7;
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
  }

  .gh-org-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1.25rem;
  }

  .avatar-samples {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .gh-avatar-sim[data-ui] .avatar-box {
    width: 88px;
    height: 88px;
    display: grid;
    place-items: center;
    border: 1px solid #cfc0a8;
  }

  .gh-avatar-sim[data-ui] .avatar-circle {
    width: 88px;
    height: 88px;
    border-radius: 9999px;
    display: grid;
    place-items: center;
    border: 1px solid #cfc0a8;
  }

  .gh-org-meta {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    min-width: 12rem;
    flex: 1;
  }

  .gh-org-name {
    font-size: 1.125rem;
    font-weight: 600;
    color: #17130f;
  }

  .gh-org-bio {
    font-size: 0.875rem;
    color: #4b4238;
  }

  .gh-org-url {
    font-size: 0.8125rem;
    color: #685a4b;
  }

  .gh-avatar-sim[data-ui] .avatar-crop-note {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    padding-top: 0.75rem;
    border-top: 1px solid #e8dcc9;
    font-size: 0.8125rem;
    color: #685a4b;
  }

  /* OG Social Card */
  .og-card-sim[data-ui] {
    aspect-ratio: 1200 / 630;
    background-color: #f6f1e7;
    display: grid;
    grid-template-columns: 1fr 12px;
  }

  .og-inner {
    padding: 1.25rem 1.5rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 0.875rem;
    min-width: 0;
  }

  .og-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
  }

  .og-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
  }

  .og-brand-name {
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: 1rem;
    color: #17130f;
  }

  .og-domain {
    font-size: 0.8125rem;
    color: #685a4b;
  }

  .og-title {
    margin: 0 0 0.35rem;
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: clamp(1.25rem, 2.2vw, 1.75rem);
    line-height: 1.1;
    color: #17130f;
  }

  .og-sub {
    margin: 0;
    font-size: 0.9375rem;
    color: #4b4238;
  }

  .og-rails {
    width: 100%;
    height: auto;
    display: block;
  }

  .og-spine {
    background-color: #a51c30;
  }

  /* GitHub README Banner */
  .readme-sim[data-ui] {
    background-color: #f6f1e7;
    display: grid;
    grid-template-rows: auto 1fr;
  }

  .readme-sim[data-ui] .readme-repo-bar {
    display: flex;
    justify-content: space-between;
    padding: 0.625rem 1rem;
    background-color: #efe7d8;
    border-bottom: 1px solid #cfc0a8;
    font-size: 0.8125rem;
    color: #4b4238;
  }

  .readme-banner {
    padding: 1.5rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
  }

  .readme-lockup {
    display: flex;
    align-items: center;
    gap: 0.875rem;
    margin-bottom: 0.75rem;
  }

  .readme-title {
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: 1.5rem;
    line-height: 1.08;
    color: #17130f;
  }

  .readme-pitch {
    margin: 0;
    font-size: 0.9375rem;
    color: #4b4238;
    max-width: 48ch;
  }

  .readme-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.5rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: #17130f;
    font-variant-numeric: tabular-nums;
  }

  /* 4. Visual System */
  .visual-header {
    max-width: 54ch;
    margin-bottom: clamp(2rem, 4vw, 3rem);
  }

  .swatch-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.75rem;
    margin-bottom: clamp(2.5rem, 5vw, 4rem);
  }

  .swatch-block {
    padding: 1.25rem;
    min-height: 10.5rem;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
  }

  .swatch-top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.5rem;
  }

  .swatch-name {
    font-size: 1rem;
    font-weight: 600;
  }

  .swatch-hex {
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
  }

  .swatch-bottom {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
  }

  .system-split {
    display: grid;
    grid-template-columns: minmax(0, 6fr) minmax(0, 6fr);
    gap: clamp(2rem, 4vw, 4rem);
    align-items: start;
  }

  .type-column,
  .plate-column {
    background-color: var(--bg);
    padding: clamp(1.25rem, 2.5vw, 2rem);
    min-width: 0;
  }

  .specimen-list {
    display: grid;
    gap: 1.5rem;
  }

  .specimen-row {
    display: grid;
    gap: 0.5rem;
  }

  .specimen-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    font-size: 0.8125rem;
    color: var(--ink-muted);
    font-variant-numeric: tabular-nums;
  }

  .specimen-step {
    font-weight: 600;
    color: var(--ink);
  }

  .specimen-sample {
    margin: 0;
    color: var(--ink);
  }

  .sample-display {
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: clamp(2.25rem, 4vw, 3.25rem);
    line-height: 0.98;
    letter-spacing: -0.02em;
  }

  .sample-head {
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: clamp(1.5rem, 2.4vw, 2rem);
    line-height: 1.1;
  }

  .sample-lead {
    font-size: 1.125rem;
    line-height: 1.45;
  }

  .sample-body {
    font-size: 1rem;
    line-height: 1.55;
    max-width: 54ch;
  }

  .sample-small {
    font-size: 0.8125rem;
    line-height: 1.4;
    color: var(--ink-secondary);
    font-variant-numeric: tabular-nums;
  }

  .plate-wrap {
    margin-bottom: 1rem;
    max-width: 100%;
    min-width: 0;
  }

  /* 5. Voice table */
  .table-wrap {
    background-color: var(--surface);
    padding: clamp(1rem, 2vw, 1.5rem);
    overflow-x: auto;
  }

  .voice-table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
    font-size: 0.9375rem;
  }

  .voice-table th,
  .voice-table td {
    padding: 0.875rem 0.75rem;
    border-bottom: 1px solid #cfc0a8;
    vertical-align: top;
  }

  .voice-table th {
    font-size: 0.8125rem;
    font-weight: 600;
    color: var(--ink-secondary);
  }

  .cell-context {
    font-weight: 500;
    color: var(--ink);
    min-width: 10rem;
  }

  .cell-before {
    color: var(--ink-muted);
  }

  .cell-after {
    color: var(--ink);
    font-weight: 500;
  }

  /* 6. DESIGN.md amendment */
  .amendment-actions {
    margin-top: 1.5rem;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
  }

  .copy-status {
    font-size: 0.875rem;
    color: var(--ink-secondary);
  }

  .code-panel {
    background-color: #17130f;
    color: #efe7d8;
    padding: clamp(1.25rem, 2.5vw, 1.75rem);
    overflow-x: auto;
    max-width: 100%;
  }

  .code-panel pre {
    margin: 0;
    white-space: pre-wrap;
    word-break: break-word;
    font-size: 0.875rem;
    line-height: 1.55;
  }

  .code-panel code,
  .body-copy code {
    font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  }

  .body-copy code {
    font-size: 0.875em;
    background-color: var(--surface-muted);
    padding: 0.1em 0.35em;
  }

  /* Closing Footer */
  .monograph-close {
    background-color: #17130f;
    color: #f6f1e7;
    padding-block: clamp(3rem, 6vw, 5rem) clamp(2.5rem, 5vw, 3.5rem);
  }

  .close-inner {
    display: grid;
    gap: clamp(2rem, 4vw, 3.5rem);
  }

  .close-top {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1.5rem 2rem;
  }

  .close-identity {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .close-name {
    margin: 0;
    font-size: 1rem;
    font-weight: 500;
    color: #f6f1e7;
  }

  .close-sub {
    margin: 0.15rem 0 0;
    font-size: 0.875rem;
    color: #cfc0a8;
  }

  .close-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.5rem;
  }

  .close-nav a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: #efe7d8;
    font-size: 0.9375rem;
    text-decoration: underline;
    text-decoration-color: transparent;
    text-underline-offset: 0.25em;
    transition: color 180ms ease, text-decoration-color 180ms ease;
  }

  .close-nav a:hover {
    color: #f6f1e7;
    text-decoration-color: #a51c30;
  }

  .close-wordmark {
    margin: 0;
    font-family: 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
    font-size: clamp(2.25rem, 8.2vw, 7.25rem);
    line-height: 0.95;
    letter-spacing: -0.025em;
    color: #f6f1e7;
  }

  .close-legal {
    margin: 0;
    font-size: 0.8125rem;
    color: #cfc0a8;
    font-variant-numeric: tabular-nums;
  }

  /* Scroll reveals */
  @media (prefers-reduced-motion: no-preference) {
    .variant-a:global(.js-motion) [data-reveal] {
      opacity: 0;
      transform: translateY(20px);
      transition:
        opacity 640ms var(--ease-out) calc(var(--reveal-i, 0) * 75ms),
        transform 760ms var(--ease-expo) calc(var(--reveal-i, 0) * 75ms);
    }

    .variant-a:global(.js-motion) [data-reveal]:global(.is-in) {
      opacity: 1;
      transform: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-title {
      animation: none;
      opacity: 1;
      transform: none;
    }

    .variant-a:global(.js-motion) [data-reveal],
    .variant-a:global(.js-motion) [data-reveal]:global(.is-in) {
      opacity: 1;
      transform: none;
      animation: none;
      transition: none;
    }

    .primary-btn,
    .control-btn,
    .prover-stage,
    .text-link,
    .close-nav a {
      transition: none;
      animation: none;
    }
  }

  /* Responsive breakpoints (768px and 390px) */
  @media (max-width: 60rem) {
    .spread-grid,
    .asym-grid,
    .system-split,
    .kit-grid {
      grid-template-columns: minmax(0, 1fr);
    }

    .sticky-col {
      position: static;
    }

    .swatch-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 40rem) {
    .hero-spread {
      padding-block: 1.25rem 2rem;
    }

    .section-band,
    .ink-chapter {
      padding-block: 2.25rem;
    }

    .dodont-pair,
    .swatch-grid,
    .browser-compare-body {
      grid-template-columns: minmax(0, 1fr);
    }

    .ledger-table th,
    .ledger-table td {
      padding: 0.5rem 0.5rem;
      font-size: 0.875rem;
    }

    .site-preview-frame[data-ui],
    .kit-preview[data-ui] {
      min-width: 0;
    }
  }
</style>
