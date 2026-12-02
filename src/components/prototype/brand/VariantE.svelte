<script lang="ts">
  import { onMount } from 'svelte';
  import ConfluenceMark from './variant-e/ConfluenceMark.svelte';
  import DigitalKit from './variant-e/DigitalKit.svelte';
  import {
    DESIGN_MD_AMENDMENT,
    PALETTE_ROWS,
    TRACKS,
    TYPE_SPECIMENS,
    VOICE_COMPARISONS,
    type TrackSpec,
  } from './variant-e/brandData';

  let selectedTrack = $state<TrackSpec>(TRACKS[0]);
  let copied = $state(false);
  let jsMotion = $state(false);
  let rootEl: HTMLElement | undefined = $state();

  function selectTrack(track: TrackSpec) {
    selectedTrack = track;
  }

  async function copyAmendment() {
    try {
      await navigator.clipboard.writeText(DESIGN_MD_AMENDMENT);
      copied = true;
      setTimeout(() => {
        copied = false;
      }, 2200);
    } catch {
      copied = false;
    }
  }

  onMount(() => {
    if (!rootEl) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const revealTargets = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-reveal]'));

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-in'));
      return;
    }

    const pending = new Set(revealTargets);
    let rafId = 0;

    const revealVisibleAndPassed = () => {
      const limit = window.innerHeight * 1.02;
      for (const el of pending) {
        if (el.getBoundingClientRect().top <= limit) {
          el.classList.add('is-in');
          pending.delete(el);
          observer.unobserve(el);
        }
      }
      if (pending.size === 0) {
        window.removeEventListener('scroll', revealVisibleAndPassed);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            target.classList.add('is-in');
            pending.delete(target);
            observer.unobserve(target);
          }
        }
        if (pending.size === 0) {
          window.removeEventListener('scroll', revealVisibleAndPassed);
        }
      },
      { rootMargin: '0px 0px -2% 0px', threshold: 0.01 },
    );

    jsMotion = true;
    rootEl.classList.add('js-motion');
    void rootEl.offsetHeight;

    rafId = window.requestAnimationFrame(() => {
      revealTargets.forEach((el) => observer.observe(el));
      revealVisibleAndPassed();
      window.addEventListener('scroll', revealVisibleAndPassed, { passive: true });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('scroll', revealVisibleAndPassed);
    };
  });
</script>

<div class="variant-e" class:js-motion={jsMotion} bind:this={rootEl}>
  <!-- Band 1: Hero & Distillation Plate (bone #ebe9e5) -->
  <header class="band band-paper band-hero">
    <div class="sheet-wrap">
      <div class="hero-header">
        <h1 class="hero-title">
          <span class="line"><span class="line-inner" style="--i: 0">Linhagem</span></span>
          <span class="line"><span class="line-inner" style="--i: 1">carreira em dados</span></span>
        </h1>
        <p class="hero-lead">
          Manual técnico de marca em osso, pedra e vinho, com emblema de duas vias que convergem e a placa de pré-requisitos em três trilhas como mapa. Documento de referência para o site, o repositório e o cartão social.
        </p>
      </div>

      <div class="sheet-meta-grid">
        <div class="sheet-meta-item">
          <p class="meta-key">Identificação</p>
          <p class="meta-val">Linhagem · carreira em dados · linhagem.guide</p>
        </div>
        <div class="sheet-meta-item">
          <p class="meta-key">Direção visual</p>
          <p class="meta-val">Síntese B + D · Manual técnico</p>
        </div>
        <div class="sheet-meta-item">
          <p class="meta-key">Tese do símbolo</p>
          <p class="meta-val">Duas vias que convergem num nó, sem letras</p>
        </div>
        <div class="sheet-meta-item">
          <p class="meta-key">Aplicação</p>
          <p class="meta-val">Site, favicon, avatar, OG e README</p>
        </div>
      </div>

      <section class="hero-plate-panel" aria-label="Diagrama vivo de destilação do símbolo">
        <div class="plate-toolbar">
          <div class="plate-toolbar-copy">
            <p class="toolbar-title">Seletor de trilha na prancha</p>
            <p class="toolbar-desc">
              Alternar a trilha move a parada carmim #a51c30 na placa e atualiza o cartão OG e o banner README.
            </p>
          </div>
          <div class="track-switch" role="group" aria-label="Selecionar trilha na placa esquemática">
            {#each TRACKS as track (track.id)}
              <button
                type="button"
                class="track-btn"
                class:is-active={track.id === selectedTrack.id}
                aria-pressed={track.id === selectedTrack.id}
                onclick={() => selectTrack(track)}
              >
                {track.name}
              </button>
            {/each}
          </div>
        </div>

        <div class="distill-layout">
          <div class="full-plate-box">
            <svg
              viewBox="0 0 620 250"
              role="img"
              aria-label="Placa esquemática com três trilhas e foco em {selectedTrack.focusModule}"
              class="hero-plate-svg"
            >
              {#each TRACKS as track (track.id)}
                {@const active = track.id === selectedTrack.id}
                <g class="hero-rail-group">
                  <path
                    d={track.railPath}
                    fill="none"
                    stroke={active ? '#a51c30' : '#cdc7ba'}
                    stroke-width={active ? '2.2' : '1.4'}
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="rail-path"
                  />
                  {#each track.stops as stop, idx (idx)}
                    <circle
                      cx={stop.x}
                      cy={stop.y}
                      r="4"
                      fill="#e3e0da"
                      stroke={active ? '#a51c30' : '#665f54'}
                      stroke-width="1.4"
                    />
                  {/each}
                  <text
                    x="28"
                    y={track.labelY}
                    fill={active ? '#17150f' : '#4a453c'}
                    font-family="'Jost', sans-serif"
                    font-size="13"
                    font-weight={active ? '600' : '400'}
                  >
                    {track.name}
                  </text>
                </g>
              {/each}

              <g
                class="plate-focus-group"
                style="transform: translate({selectedTrack.focus.x}px, {selectedTrack.focus.y}px)"
              >
                <circle cx="0" cy="0" r="7" fill="#a51c30" />
                <text
                  x="14"
                  y="-14"
                  fill="#a51c30"
                  font-family="Newsreader, 'Iowan Old Style', Georgia, serif"
                  font-size="13.5"
                  font-weight="600"
                >
                  {selectedTrack.focusModule}
                </text>
              </g>
            </svg>
            <p class="plate-caption">
              {selectedTrack.name}: {selectedTrack.focusSummary}
            </p>
          </div>

          <figure class="distill-sequence" data-reveal style="--reveal-delay: 60ms">
            <div class="distill-row">
              <svg viewBox="0 0 72 48" width="72" height="48" role="img" aria-label="Recorte de convergência em 45 graus">
                <rect width="72" height="48" fill="#e3e0da" />
                <path d="M9 13 H26 L40 24 M9 35 H26 L40 24 M38 24 H50" fill="none" stroke="#17150f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
                <circle cx="9" cy="13" r="2.5" fill="#17150f" />
                <circle cx="9" cy="35" r="2.5" fill="#17150f" />
                <circle cx="52" cy="24" r="5.5" fill="#a51c30" />
              </svg>
              <div class="distill-text">
                <p class="step-name">Convergência de 45°</p>
                <p class="step-note">Duas vias paralelas dobram em 45° e encontram o nó final.</p>
              </div>
            </div>

            <div class="distill-row">
              <ConfluenceMark size={48} variant="paper" framed label="Símbolo isolado em 48px" />
              <div class="distill-text">
                <p class="step-name">Símbolo sem letras</p>
                <p class="step-note">Parada carmim marca o módulo ativo na prancha.</p>
              </div>
            </div>

            <div class="distill-row">
              <div class="min-16-badge">
                <ConfluenceMark size={16} variant="paper" framed label="Símbolo em 16px" />
              </div>
              <div class="distill-text">
                <p class="step-name">Redução 16 × 16 px</p>
                <p class="step-note">Traço de 2.75u permanece nítido na aba do navegador.</p>
              </div>
            </div>
            <figcaption class="distill-figcaption">
              Sequência de redução da placa completa até o ícone de 16px.
            </figcaption>
          </figure>
        </div>
      </section>
    </div>
  </header>

  <!-- Band 2: Identidade & Logo System (stone #e3e0da) -->
  <section class="band band-surface">
    <div class="sheet-wrap">
      <div class="showcase-grid">
        <div class="showcase-notes" data-reveal style="--reveal-delay: 0ms">
          <h2 class="section-head">Símbolo e sistema de escalas</h2>
          <p class="section-lead">
            O emblema substitui o monograma DC em azul-marinho sem introduzir ornamento: duas vias que dobram em 45° e um nó de parada.
          </p>

          <dl class="spec-dl">
            <div>
              <dt>Lockup horizontal</dt>
              <dd>Símbolo à esquerda (1.35em) e wordmark em Newsreader à direita, com espaço de 0.6em.</dd>
            </div>
            <div>
              <dt>Zona de respiro</dt>
              <dd>Margem mínima de 25% da largura total do símbolo em todos os quatro lados.</dd>
            </div>
            <div>
              <dt>Tamanho mínimo</dt>
              <dd>16 × 16 px em interface digital; 6 mm de altura em material impresso.</dd>
            </div>
          </dl>
        </div>

        <div class="showcase-frames">
          <!-- Lifted 160px lockup frame -->
          <div class="frame-lifted" data-reveal style="--reveal-delay: 60ms">
            <div class="lifted-stage">
              <ConfluenceMark size={160} variant="paper" framed label="Símbolo principal em 160px" />
              <div class="lockup-hero-pair">
                <ConfluenceMark size={36} variant="paper" label="Lockup horizontal" />
                <span class="lockup-wordmark">Linhagem</span>
              </div>
            </div>
            <div class="frame-footer-meta">
              <span>Lockup horizontal e escala principal</span>
              <span class="tabular-nums">160 × 160 px</span>
            </div>
          </div>

          <!-- Contact-sheet scale ruler (variable widths, unboxed, pure specimen row) -->
          <div class="scale-sheet" data-reveal style="--reveal-delay: 90ms">
            <div class="scale-specimen">
              <ConfluenceMark size={96} variant="paper" framed label="Escala 96px" />
              <span class="specimen-label tabular-nums">96 px · Capa</span>
            </div>
            <div class="scale-specimen">
              <ConfluenceMark size={64} variant="paper" framed label="Escala 64px" />
              <span class="specimen-label tabular-nums">64 px · Avatar</span>
            </div>
            <div class="scale-specimen">
              <ConfluenceMark size={32} variant="paper" framed label="Escala 32px" />
              <span class="specimen-label tabular-nums">32 px · Favicon</span>
            </div>
            <div class="scale-specimen">
              <ConfluenceMark size={16} variant="paper" framed label="Escala 16px" />
              <span class="specimen-label tabular-nums">16 px · Mínimo</span>
            </div>
            <div class="scale-specimen">
              <ConfluenceMark size={72} variant="paper" showClearspace label="Reserva de proteção 25%" />
              <span class="specimen-label tabular-nums">Reserva 0.25 L</span>
            </div>
          </div>

          <!-- Four color-mode plates (96x96 SVG tiles, unboxed, 4 across) -->
          <div class="modes-sheet" data-reveal style="--reveal-delay: 120ms">
            <figure class="mode-plate">
              <ConfluenceMark size={96} variant="paper" framed label="Versão principal em osso" />
              <figcaption class="specimen-label">Osso #ebe9e5</figcaption>
            </figure>
            <figure class="mode-plate">
              <ConfluenceMark size={96} variant="ink" framed label="Versão invertida em tinta" />
              <figcaption class="specimen-label">Tinta #17150f</figcaption>
            </figure>
            <figure class="mode-plate">
              <ConfluenceMark size={96} variant="mono-dark" framed label="Monocromática positiva" />
              <figcaption class="specimen-label">Mono positiva</figcaption>
            </figure>
            <figure class="mode-plate">
              <ConfluenceMark size={96} variant="mono-light" framed label="Monocromática negativa" />
              <figcaption class="specimen-label">Mono negativa</figcaption>
            </figure>
          </div>

          <!-- Do vs Don't editorial specification list (72px graphic left, copy right) -->
          <div class="rules-proof-columns">
            <div class="rules-col" data-reveal style="--reveal-delay: 60ms">
              <p class="rules-col-heading is-allowed">Usos permitidos</p>
              <div class="rule-item">
                <ConfluenceMark size={72} variant="paper" framed label="Uso permitido em lockup limpo" />
                <div class="rule-copy">
                  <p class="rule-title">Lockup limpo sobre osso ou tinta</p>
                  <p class="rule-desc">Duas vias horizontais que dobram em 45° e um nó único em carmim com wordmark em serifa.</p>
                </div>
              </div>
              <div class="rule-item">
                <ConfluenceMark size={72} variant="mono-dark" framed label="Uso permitido em monocromia" />
                <div class="rule-copy">
                  <p class="rule-title">Monocromia em uma tinta</p>
                  <p class="rule-desc">Conversão integral para #17150f ou #ebe9e5 em impressões técnicas e selos de recorte.</p>
                </div>
              </div>
            </div>

            <div class="rules-col" data-reveal style="--reveal-delay: 120ms">
              <p class="rules-col-heading is-forbidden">Usos proibidos</p>
              <div class="rule-item">
                <svg viewBox="0 0 72 72" width="72" height="72" role="img" aria-label="Uso proibido com letras sobre o símbolo">
                  <rect width="72" height="72" fill="#ebe9e5" />
                  <path d="M10 22 H62 M10 50 H62 M22 50 L50 22" stroke="#665f54" stroke-width="4" fill="none" />
                  <text x="20" y="42" font-family="sans-serif" font-size="20" font-weight="700" fill="#17150f">DC</text>
                  <path d="M8 8 L64 64" stroke="#a51c30" stroke-width="3" />
                </svg>
                <div class="rule-copy">
                  <p class="rule-title">Inserir letras sobre os trilhos</p>
                  <p class="rule-desc">Nunca recolocar iniciais DC ou siglas no emblema: a leitura geométrica dispensa texto em 16px.</p>
                </div>
              </div>
              <div class="rule-item">
                <svg viewBox="0 0 72 72" width="72" height="72" role="img" aria-label="Uso proibido com curvas orgânicas e cores extras">
                  <rect width="72" height="72" fill="#ebe9e5" />
                  <path d="M10 50 C28 50 38 22 62 22" stroke="#2c4a6b" stroke-width="4" fill="none" />
                  <circle cx="50" cy="24" r="7" fill="#1d6b4a" />
                  <path d="M8 8 L64 64" stroke="#a51c30" stroke-width="3" />
                </svg>
                <div class="rule-copy">
                  <p class="rule-title">Curvas orgânicas ou segunda cor</p>
                  <p class="rule-desc">Nunca substituir a dobra de 45° por curva livre nem aplicar gradientes, sombras ou outro destaque.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Band 3: Aplicação no Site (bone #ebe9e5) -->
  <section class="band band-paper">
    <div class="sheet-wrap">
      <div class="section-header-row" data-reveal style="--reveal-delay: 0ms">
        <h2 class="section-head">Aplicação no site e navegação</h2>
        <p class="section-lead">
          O lockup de duas vias ancora o cabeçalho de TopNav.astro e fecha o rodapé de Footer.astro sem barras decorativas, filtros de desfoque ou colunas de mapa do site.
        </p>
      </div>

      <div data-ui class="site-preview-frame" data-reveal style="--reveal-delay: 80ms">
        <div class="site-topnav">
          <div class="site-topnav-brand">
            <ConfluenceMark size={24} variant="paper" label="Símbolo na barra superior" />
            <span class="site-wordmark">Linhagem</span>
          </div>

          <div class="site-topnav-links">
            <span class="nav-link is-current">Trilhas</span>
            <span class="nav-link">Certificações</span>
            <span class="nav-link">Notas</span>
            <span class="nav-link">Flashcards</span>
          </div>

          <div class="site-topnav-utils">
            <span class="util-pill">Buscar</span>
            <span class="util-pill">Progresso</span>
            <span class="lang-switch">
              <strong class="lang-active">PT</strong> · <span class="lang-muted">EN</span>
            </span>
          </div>
        </div>

        <div class="site-mid-band">
          <div class="site-mid-copy">
            <p class="site-mid-title">{selectedTrack.name}</p>
            <p class="site-mid-summary">
              {selectedTrack.levelCount} · {selectedTrack.moduleCount} · Foco atual em {selectedTrack.focusModule}.
            </p>
          </div>
          <span class="site-cta-sample">Abrir trilha</span>
        </div>

        <div class="site-footer">
          <div class="site-footer-left">
            <div class="site-footer-brand">
              <ConfluenceMark size={20} variant="paper" label="Símbolo no rodapé" />
              <span class="site-footer-wordmark">Linhagem</span>
            </div>
            <p class="site-footer-note">Manual aberto de carreiras em dados sob licença MIT.</p>
          </div>

          <div class="site-footer-right">
            <div class="site-footer-links">
              <span>MIT License</span>
              <span>Contributors</span>
              <span>Contribuir</span>
              <span>Privacidade</span>
              <span>Preferências de cookies</span>
            </div>
            <p class="site-footer-repo">github.com/linhagem</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Band 4: Kit Digital (stone #e3e0da) -->
  <section class="band band-surface">
    <div class="sheet-wrap">
      <div class="section-header-row" data-reveal style="--reveal-delay: 0ms">
        <h2 class="section-head">Kit digital vinculado às trilhas</h2>
        <p class="section-lead">
          Quatro artefatos reais prontos para publicação: navegador, avatar de organização, cartão social Open Graph e banner de repositório, todos respondendo à trilha ativa.
        </p>
      </div>

      <DigitalKit {selectedTrack} onSelectTrack={selectTrack} />
    </div>
  </section>

  <!-- Band 5: Sistema Visual (bone #ebe9e5) -->
  <section class="band band-paper">
    <div class="sheet-wrap">
      <div class="section-header-row" data-reveal style="--reveal-delay: 0ms">
        <h2 class="section-head">Paleta, escala de tipo e geometria</h2>
        <p class="section-lead">
          Superfícies separadas por tom de pedra, cinco degraus tipográficos e regras rígidas de traço para manter cada diagrama consistente.
        </p>
      </div>

      <div class="visual-system-stack">
        <!-- Palette Table (fits 390px cleanly without horizontal scrollbar) -->
        <div class="table-wrap" data-reveal style="--reveal-delay: 60ms">
          <table class="palette-table">
            <thead>
              <tr>
                <th>Cor</th>
                <th>Token</th>
                <th>Hex</th>
                <th>Função</th>
                <th class="col-ratio">Contraste</th>
                <th>WCAG</th>
              </tr>
            </thead>
            <tbody>
              {#each PALETTE_ROWS as row (row.token)}
                <tr>
                  <td>
                    <span class="swatch-dot" style="background-color: {row.hex}"></span>
                  </td>
                  <td class="tabular-nums">{row.token}</td>
                  <td class="tabular-nums">{row.hex}</td>
                  <td>{row.role}</td>
                  <td class="col-ratio tabular-nums">{row.ratio}</td>
                  <td class="tabular-nums">{row.level}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>

        <!-- 5-step Type Specimen (guarded by 20px >44ch intro paragraph, followed by geometry panel) -->
        <div class="type-specimen-block">
          <p class="type-block-intro">
            Cinco degraus tipográficos em Newsreader e Jost, sem tamanhos intermediários nem rótulos decorativos.
          </p>
          <div class="type-specimen-list">
            {#each TYPE_SPECIMENS as item, i (item.step)}
              <div class="type-row" data-reveal style="--reveal-delay: {i * 45}ms">
                <p class="type-sample {item.sizeClass}" class:is-serif={item.family === 'serif'}>
                  {item.sample}
                </p>
                <p class="type-step-name">
                  {item.step} · <span class="type-step-spec tabular-nums">{item.spec}</span>
                </p>
              </div>
            {/each}
          </div>
        </div>

        <!-- Schematic Geometry Rules (at bottom of Band 5 so Band 6 h2 has SVG/list above it) -->
        <div class="geometry-panel" data-reveal style="--reveal-delay: 80ms">
          <div class="geometry-copy">
            <p class="geometry-title">Regras da geometria esquemática</p>
            <ul class="geometry-list">
              <li>Trilhos paralelos em #cdc7ba com 1.4px de espessura; caminho ativo em #a51c30 com 2px.</li>
              <li>Todas as transições entre vias usam dobras exatas de 45° (Δx igual a Δy), sem curvas Bézier livres.</li>
              <li>Paradas neutras têm raio de 4px com miolo na cor do fundo; a parada em foco é preenchida com raio de 7px em #a51c30.</li>
              <li>Na redução para emblema 32×32, o traço sobe para 2.75u, as âncoras de origem medem 1.75u e o nó final mede 3.4u.</li>
            </ul>
          </div>

          <svg viewBox="0 0 320 140" class="geometry-svg" role="img" aria-label="Especificação de ângulo 45 graus e espessuras">
            <rect width="320" height="140" fill="#ebe9e5" />
            <path d="M24 38 H132 L182 88 H296" fill="none" stroke="#a51c30" stroke-width="2.2" stroke-linecap="round" />
            <path d="M24 88 H182" fill="none" stroke="#cdc7ba" stroke-width="1.4" />
            <path d="M132 38 H182 V88" fill="none" stroke="#665f54" stroke-width="1" stroke-dasharray="3 3" />
            <circle cx="24" cy="88" r="4" fill="#ebe9e5" stroke="#665f54" stroke-width="1.4" />
            <circle cx="132" cy="38" r="4" fill="#ebe9e5" stroke="#a51c30" stroke-width="1.6" />
            <circle cx="246" cy="88" r="7" fill="#a51c30" />
            <text x="150" y="30" fill="#17150f" font-family="'Jost', sans-serif" font-size="13">45° (Δx = Δy)</text>
            <text x="24" y="118" fill="#4a453c" font-family="'Jost', sans-serif" font-size="13">traço 1.4px / 2px · parada 4px / 7px</text>
          </svg>
        </div>
      </div>
    </div>
  </section>

  <!-- Band 6: Voice, Positioning & Naming (stone #e3e0da) -->
  <section class="band band-surface">
    <div class="sheet-wrap">
      <div class="section-header-row" data-reveal style="--reveal-delay: 0ms">
        <h2 class="section-head">Voz editorial e provas de texto</h2>
        <p class="section-lead">
          Português primeiro, inglês em paridade. Títulos em caixa de sentença, dados concretos de trilha e nenhuma promessa sobre recursos inexistentes.
        </p>
      </div>

      <div class="table-wrap naming-wrap" data-reveal style="--reveal-delay: 40ms">
        <table class="palette-table naming-table">
          <caption class="naming-caption">
            Nomenclatura: a marca é <strong>Linhagem</strong>; <strong>carreira em dados</strong> é o descritor que a explica e carrega a busca.
          </caption>
          <thead>
            <tr>
              <th>Peça</th>
              <th>Forma</th>
              <th>Regra</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Nome</td>
              <td><strong>Linhagem</strong></td>
              <td>Nunca traduzido, nunca no plural, nunca com artigo.</td>
            </tr>
            <tr>
              <td>Descritor</td>
              <td>carreira em dados</td>
              <td>Caixa de sentença, ao lado do nome e em texto de apoio. Nunca entra no símbolo nem no favicon.</td>
            </tr>
            <tr>
              <td>Assinatura completa</td>
              <td>Linhagem, carreira em dados</td>
              <td>Vírgula, não hífen nem barra vertical. É a assinatura do rodapé, do cartão OG e do README.</td>
            </tr>
            <tr>
              <td>Título de página (PT)</td>
              <td>Trilhas · Linhagem, carreira em dados</td>
              <td>Página antes, marca depois: o que a pessoa busca vem primeiro. A home usa a forma longa, <em>Linhagem — guia de carreira em dados</em>, que é a expressão que já se busca em português.</td>
            </tr>
            <tr>
              <td>Assinatura em inglês</td>
              <td>Linhagem, data careers</td>
              <td>O descritor é traduzido, o nome não. Título: <em>Tracks · Linhagem, data careers</em>.</td>
            </tr>
            <tr>
              <td>Domínio</td>
              <td>linhagem.guide (marcador)</td>
              <td>O domínio definitivo ainda será escolhido; no manual ele é texto, não parte da marca.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="voice-columns">
        <div class="voice-rule-block" data-reveal style="--reveal-delay: 60ms">
          <p class="voice-rule-title">Princípios de redação PT-BR e EN</p>
          <p class="voice-rule-body">
            Cada título nomeia o assunto sem subtítulo decorativo acima. A sentença seguinte declara o que a trilha exige, quantos módulos contém e qual nota a sustenta. A descrição do site em inglês mantém a mesma medida: “An open, bilingual curriculum for data careers”.
          </p>
        </div>
        <div class="voice-rule-block" data-reveal style="--reveal-delay: 120ms">
          <p class="voice-rule-title">Rigor factual no nome e no produto</p>
          <p class="voice-rule-body">
            O site é estático, sem conta de usuário e sem sincronização automática com GitHub. Microcópia honesta declara exportação local em JSON e licença MIT aberta.
          </p>
        </div>
      </div>

      <div class="proof-comparison-list">
        {#each VOICE_COMPARISONS as item, idx (item.surface)}
          <div class="comparison-row" data-reveal style="--reveal-delay: {idx * 65}ms">
            <p class="comparison-surface">{item.surface}</p>
            <div class="comparison-before">
              <p class="comparison-tag">Antes</p>
              <p class="comparison-text is-muted">{item.before}</p>
            </div>
            <div class="comparison-after">
              <p class="comparison-tag is-accent">Depois · Manual</p>
              <p class="comparison-text">{item.after}</p>
            </div>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- Band 7: Proposed DESIGN.md Amendment + Footer (bone #ebe9e5) -->
  <section class="band band-paper">
    <div class="sheet-wrap">
      <div class="amendment-header">
        <div>
          <h2 class="section-head">Emenda proposta para o DESIGN.md</h2>
          <p class="section-lead">
            Bloco literal em Markdown pronto para inserção em DESIGN.md caso a Variante E seja escolhida como contrato oficial de marca.
          </p>
        </div>
        <button type="button" class="copy-btn" onclick={copyAmendment}>
          {copied ? 'Markdown copiado' : 'Copiar emenda'}
        </button>
      </div>

      <pre class="amendment-code"><code>{DESIGN_MD_AMENDMENT}</code></pre>

      <footer class="quiet-footer">
        <div class="footer-left">
          <ConfluenceMark size={20} variant="paper" label="Símbolo no rodapé da prancha" />
          <span class="footer-brand">Linhagem · Prancha Esquemática</span>
        </div>
        <div class="footer-center">
          <span>Síntese B + D · Manual</span>
          <span>linhagem.guide</span>
        </div>
        <div class="footer-right tabular-nums">
          <span>Variante E · 2026</span>
        </div>
      </footer>
    </div>
  </section>
</div>

<style>
  /* Osso e pedra substitution for the cream paper set (Direction B manual, re-skinned).
     Measured against --bg #ebe9e5: --ink 15.1:1, --ink-secondary 7.9:1, --ink-muted 5.2:1,
     --accent 6.2:1, --accent-fg on --accent 6.2:1. */
  .variant-e {
    --bg: #ebe9e5;
    --surface: #e3e0da;
    --surface-muted: #dad6cf;
    --surface-strong: #d0cbc3;
    --border: #cdc7ba;
    --border-strong: #786f60;
    --ink: #17150f;
    --ink-secondary: #4a453c;
    --ink-muted: #665f54;
    --accent: #a51c30;
    --accent-soft: #f1e3e4;
    --accent-border: #a51c30;
    --accent-fg: #ebe9e5;

    --ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
    --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
    background-color: var(--bg);
    color: var(--ink);
    font-family: var(--font-sans), sans-serif;
    padding-bottom: 5.5rem;
    overflow-x: clip;
  }

  .sheet-wrap {
    margin-inline: auto;
    max-width: 78rem;
    padding-inline: clamp(1rem, 5vw, 4rem);
  }

  .band {
    padding-block: clamp(2rem, 5vw, 4.25rem);
  }

  .band-hero {
    padding-block-start: clamp(1.5rem, 3.5vw, 2.75rem);
  }

  .band-paper {
    background-color: var(--bg);
  }

  .band-surface {
    background-color: var(--surface);
  }

  /* Contact-sheet top metadata grid */
  .sheet-meta-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 1.5rem;
    margin-block-end: clamp(2rem, 4vw, 3rem);
  }

  @media (min-width: 52rem) {
    .sheet-meta-grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  .meta-key {
    margin: 0;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  .meta-val {
    margin: 0.2rem 0 0;
    font-size: var(--step-body);
    font-weight: 500;
    color: var(--ink);
  }

  /* Hero Headline (masked rise, opacity >= 0.7 at t=0, <= 500ms) */
  .hero-header {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.25rem 2.5rem;
    align-items: end;
    margin-block-end: clamp(2rem, 4vw, 3rem);
  }

  @media (min-width: 56rem) {
    .hero-header {
      grid-template-columns: 1.15fr 0.85fr;
    }
  }

  .hero-title {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: var(--step-display);
    font-weight: 600;
    line-height: 0.98;
    letter-spacing: -0.02em;
    color: var(--ink);
  }

  .hero-title .line {
    display: block;
    overflow: clip;
    padding-bottom: 0.08em;
    margin-bottom: -0.08em;
  }

  .hero-title .line-inner {
    display: block;
    animation: line-arrive 420ms var(--ease-expo) calc(var(--i, 0) * 75ms) both;
  }

  @keyframes line-arrive {
    from {
      opacity: 0.78;
      transform: translateY(18%);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  .hero-lead {
    margin: 0;
    font-size: var(--step-lead);
    line-height: 1.45;
    color: var(--ink);
  }

  /* Hero Live Distillation Plate */
  .hero-plate-panel {
    background-color: var(--surface);
    padding: clamp(1.25rem, 3vw, 2.25rem);
    border-radius: 2px;
  }

  .plate-toolbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 1rem 2rem;
    margin-block-end: 1.5rem;
  }

  .toolbar-title {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: var(--step-lead);
    font-weight: 600;
    color: var(--ink);
  }

  .toolbar-desc {
    margin: 0.25rem 0 0;
    font-size: var(--step-body);
    color: var(--ink-secondary);
    max-width: 54ch;
  }

  .track-switch {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .track-btn {
    min-height: 2.75rem;
    padding: 0.5rem 1.05rem;
    background-color: var(--bg);
    color: var(--ink);
    border: 0;
    border-radius: 2px;
    font-family: var(--font-sans), sans-serif;
    font-size: var(--step-body);
    font-weight: 500;
    cursor: pointer;
    transition:
      background-color 180ms var(--ease-out),
      color 180ms var(--ease-out),
      transform 120ms var(--ease-out);
  }

  .track-btn:active {
    transform: scale(0.98);
  }

  .track-btn.is-active {
    background-color: var(--accent);
    color: var(--accent-fg);
  }

  @media (hover: hover) and (pointer: fine) {
    .track-btn:not(.is-active):hover {
      background-color: var(--surface-muted);
    }
  }

  .distill-layout {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
    align-items: stretch;
  }

  @media (min-width: 60rem) {
    .distill-layout {
      grid-template-columns: 1.4fr 0.8fr;
    }
  }

  .full-plate-box {
    background-color: var(--bg);
    padding: clamp(1rem, 2.5vw, 1.5rem);
    border-radius: 2px;
    min-width: 0;
  }

  .hero-plate-svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .rail-path {
    transition:
      stroke 300ms var(--ease-out),
      stroke-width 300ms var(--ease-out);
  }

  .plate-focus-group {
    transition: transform 420ms var(--ease-expo);
  }

  .plate-caption {
    margin: 0.75rem 0 0;
    font-family: var(--font-serif), serif;
    font-style: italic;
    font-size: var(--step-body);
    color: var(--ink-secondary);
  }

  /* Single unified distillation sequence panel */
  .distill-sequence {
    margin: 0;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
    background-color: var(--bg);
    padding: clamp(1rem, 2.5vw, 1.5rem);
    border-radius: 2px;
  }

  .distill-row {
    display: grid;
    grid-template-columns: 72px 1fr;
    gap: 1rem;
    align-items: center;
  }

  .min-16-badge {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 48px;
    background-color: var(--surface);
    border-radius: 2px;
  }

  .step-name {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: var(--step-body);
    font-weight: 600;
    color: var(--ink);
  }

  .step-note {
    margin: 0.15rem 0 0;
    font-size: var(--step-small);
    line-height: 1.45;
    color: var(--ink-secondary);
  }

  .distill-figcaption {
    font-family: var(--font-serif), serif;
    font-style: italic;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  /* Section Headings (2 lines max at all widths) */
  .section-head {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: var(--step-head);
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -0.015em;
    color: var(--ink);
    max-width: 24ch;
  }

  .section-lead {
    margin: 0.85rem 0 0;
    font-size: var(--step-body);
    line-height: 1.55;
    color: var(--ink);
    max-width: 62ch;
  }

  .section-header-row {
    margin-block-end: clamp(1.75rem, 3.5vw, 2.75rem);
  }

  /* Band 2: Showcase Contact Sheet */
  .showcase-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 2.5rem;
    align-items: start;
  }

  @media (min-width: 62rem) {
    .showcase-grid {
      grid-template-columns: 4fr 8fr;
    }
  }

  .spec-dl {
    margin: 2rem 0 0;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .spec-dl dt {
    font-family: var(--font-serif), serif;
    font-size: var(--step-lead);
    font-weight: 600;
    color: var(--ink);
  }

  .spec-dl dd {
    margin: 0.25rem 0 0;
    font-size: var(--step-body);
    line-height: 1.5;
    color: var(--ink-secondary);
  }

  .showcase-frames {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    min-width: 0;
  }

  .frame-lifted {
    background-color: var(--bg);
    padding: clamp(1.25rem, 3vw, 2rem);
    border-radius: 2px;
  }

  .lifted-stage {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem 2.5rem;
  }

  .lockup-hero-pair {
    display: inline-flex;
    align-items: center;
    gap: 0.85rem;
  }

  .lockup-wordmark {
    font-family: var(--font-serif), serif;
    font-size: var(--step-lead);
    font-weight: 600;
    color: var(--ink);
  }

  .frame-footer-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    margin-block-start: 1rem;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  /* Unboxed contact-sheet scale strip (variable natural widths) */
  .scale-sheet {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1.25rem 1.75rem;
    padding-block: 0.5rem;
  }

  .scale-specimen {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  .specimen-label {
    font-size: var(--step-small);
    color: var(--ink-secondary);
  }

  /* Unboxed 4-plate color-mode contact strip */
  .modes-sheet {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 1.5rem;
  }

  @media (min-width: 44rem) {
    .modes-sheet {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }

  .mode-plate {
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }

  /* Do vs Don't editorial specification columns */
  .rules-proof-columns {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  @media (min-width: 48rem) {
    .rules-proof-columns {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .rules-col {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
    background-color: var(--bg);
    padding: 1.25rem 1.5rem;
    border-radius: 2px;
  }

  .rules-col-heading {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: var(--step-lead);
    font-weight: 600;
  }

  .rules-col-heading.is-allowed {
    color: var(--ink);
  }

  .rules-col-heading.is-forbidden {
    color: var(--accent);
  }

  .rule-item {
    display: grid;
    grid-template-columns: 72px 1fr;
    gap: 1rem;
    align-items: start;
  }

  .rule-title {
    margin: 0;
    font-size: var(--step-body);
    font-weight: 600;
    color: var(--ink);
  }

  .rule-desc {
    margin: 0.2rem 0 0;
    font-size: var(--step-small);
    line-height: 1.45;
    color: var(--ink-secondary);
  }

  /* Band 3: Site Application [data-ui] */
  .site-preview-frame[data-ui] {
    display: flex;
    flex-direction: column;
    min-height: 240px;
    background-color: var(--bg);
    border: 1px solid #cdc7ba;
    border-radius: 2px;
    overflow: hidden;
  }

  [data-ui] .site-topnav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem 1.75rem;
    padding: 1rem 1.5rem;
    background-color: #ebe9e5;
    border-bottom: 1px solid #cdc7ba;
  }

  [data-ui] .site-topnav-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
  }

  [data-ui] .site-wordmark {
    font-family: var(--font-serif), serif;
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--ink);
  }

  [data-ui] .site-topnav-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.35rem;
    font-size: 0.9375rem;
  }

  [data-ui] .nav-link {
    color: var(--ink-muted);
  }

  [data-ui] .nav-link.is-current {
    color: var(--ink);
    font-weight: 500;
  }

  [data-ui] .site-topnav-utils {
    margin-inline-start: auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem;
    font-size: 0.875rem;
    color: var(--ink-secondary);
  }

  [data-ui] .util-pill {
    padding: 0.25rem 0.6rem;
    background-color: #e3e0da;
    border-radius: 2px;
  }

  [data-ui] .lang-active {
    font-weight: 600;
    color: var(--ink);
  }

  [data-ui] .lang-muted {
    color: var(--ink-muted);
  }

  [data-ui] .site-mid-band {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1rem 2rem;
    padding: 1.75rem 1.5rem;
    background-color: #e3e0da;
  }

  [data-ui] .site-mid-title {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: 1.375rem;
    font-weight: 600;
    color: var(--ink);
  }

  [data-ui] .site-mid-summary {
    margin: 0.35rem 0 0;
    font-size: 1rem;
    color: var(--ink-secondary);
  }

  [data-ui] .site-cta-sample {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    padding-inline: 1.25rem;
    background-color: var(--accent);
    color: var(--accent-fg);
    border-radius: 2px;
    font-size: 1rem;
    font-weight: 500;
  }

  [data-ui] .site-footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 1.25rem 2rem;
    padding: 1.25rem 1.5rem;
    background-color: #ebe9e5;
    border-top: 1px solid #cdc7ba;
  }

  [data-ui] .site-footer-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
  }

  [data-ui] .site-footer-wordmark {
    font-family: var(--font-serif), serif;
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--ink);
  }

  [data-ui] .site-footer-note {
    margin: 0.35rem 0 0;
    font-size: 0.875rem;
    color: var(--ink-muted);
  }

  [data-ui] .site-footer-right {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  [data-ui] .site-footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem 1.25rem;
    font-size: 0.875rem;
    color: var(--ink-secondary);
  }

  [data-ui] .site-footer-repo {
    margin: 0;
    font-size: 0.8125rem;
    color: var(--ink-muted);
  }

  /* Band 5: Visual System */
  .visual-system-stack {
    display: flex;
    flex-direction: column;
    gap: clamp(2rem, 4vw, 3rem);
  }

  .table-wrap {
    background-color: var(--surface);
    padding: clamp(0.75rem, 2.5vw, 1.25rem);
    border-radius: 2px;
  }

  .naming-wrap {
    margin-block: clamp(1.5rem, 3vw, 2.5rem);
  }

  .naming-caption {
    caption-side: top;
    text-align: left;
    padding: 0 0 0.85rem;
    font-size: var(--step-body);
    line-height: 1.55;
    color: var(--ink-secondary);
  }

  .naming-table td:first-child {
    font-weight: 500;
    white-space: nowrap;
  }

  /* On a phone the three columns cannot hold a sentence each: each naming item becomes its own block. */
  @media (max-width: 44rem) {
    .naming-table thead {
      display: none;
    }

    .naming-table tr {
      display: block;
      padding: 0.75rem 0;
      border-bottom: 1px solid #dad6cf;
    }

    .naming-table td {
      display: block;
      padding: 0.1rem 0;
      border: 0;
      white-space: normal;
    }

    .naming-table td:first-child {
      font-size: var(--step-small);
      color: var(--ink-muted);
    }

    .naming-table td:nth-child(2) {
      font-family: var(--font-serif), serif;
      font-size: var(--step-body);
    }
  }

  .palette-table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--step-body);
    text-align: left;
  }

  .palette-table th {
    padding: 0.6rem 0.65rem;
    font-family: var(--font-serif), serif;
    font-weight: 600;
    color: var(--ink);
    border-bottom: 1px solid #cdc7ba;
  }

  .palette-table td {
    padding: 0.6rem 0.65rem;
    color: var(--ink);
    border-bottom: 1px solid #dad6cf;
    vertical-align: middle;
  }

  @media (max-width: 44rem) {
    .palette-table {
      font-size: var(--step-small);
    }

    .palette-table th,
    .palette-table td {
      padding: 0.5rem 0.3rem;
    }

    .col-ratio {
      display: none;
    }
  }

  .swatch-dot {
    display: inline-block;
    width: 1.25rem;
    height: 1.25rem;
    border-radius: 2px;
    vertical-align: middle;
  }

  .type-specimen-block {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .type-block-intro {
    margin: 0;
    font-size: var(--step-lead);
    color: var(--ink);
  }

  .type-specimen-list {
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
  }

  .type-row {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .type-sample {
    margin: 0;
    color: var(--ink);
  }

  .type-sample.is-serif {
    font-family: var(--font-serif), serif;
  }

  .spec-display {
    font-size: var(--step-display);
    font-weight: 600;
    line-height: 0.98;
    letter-spacing: -0.02em;
  }

  .spec-head {
    font-size: var(--step-head);
    font-weight: 600;
    line-height: 1.1;
    letter-spacing: -0.015em;
  }

  .spec-lead {
    font-size: var(--step-lead);
    line-height: 1.45;
  }

  .spec-body {
    font-size: var(--step-body);
    line-height: 1.55;
    max-width: 62ch;
  }

  .spec-small {
    font-size: var(--step-small);
    line-height: 1.4;
    font-variant-numeric: tabular-nums;
  }

  .type-step-name {
    margin: 0;
    font-size: var(--step-small);
    font-weight: 600;
    color: var(--ink-secondary);
  }

  .type-step-spec {
    font-weight: 400;
    color: var(--ink-muted);
  }

  .geometry-panel {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem 2.5rem;
    align-items: center;
    padding: clamp(1.25rem, 3vw, 2rem);
    background-color: var(--surface);
    border-radius: 2px;
  }

  @media (min-width: 52rem) {
    .geometry-panel {
      grid-template-columns: 1.2fr 0.8fr;
    }
  }

  .geometry-title {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: var(--step-lead);
    font-weight: 600;
    color: var(--ink);
  }

  .geometry-list {
    margin: 0.85rem 0 0;
    padding-inline-start: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    font-size: var(--step-body);
    line-height: 1.55;
    color: var(--ink);
  }

  .geometry-svg {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 2px;
  }

  /* Band 6: Voice & Microcopy Proofs */
  .voice-columns {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem 2.5rem;
    margin-block-end: 2rem;
  }

  @media (min-width: 48rem) {
    .voice-columns {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .voice-rule-block {
    background-color: var(--bg);
    padding: 1.25rem 1.5rem;
    border-radius: 2px;
  }

  .voice-rule-title {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: var(--step-lead);
    font-weight: 600;
    color: var(--ink);
  }

  .voice-rule-body {
    margin: 0.5rem 0 0;
    font-size: var(--step-body);
    line-height: 1.55;
    color: var(--ink);
  }

  .proof-comparison-list {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .comparison-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem 1.5rem;
    padding-block: 0.5rem;
  }

  @media (min-width: 54rem) {
    .comparison-row {
      grid-template-columns: 12rem 1fr 1fr;
      align-items: start;
    }
  }

  .comparison-after {
    background-color: var(--bg);
    padding: 0.75rem 1rem;
    border-radius: 2px;
  }

  .comparison-surface {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: var(--step-body);
    font-weight: 600;
    color: var(--ink);
  }

  .comparison-tag {
    margin: 0;
    font-size: var(--step-small);
    font-weight: 600;
    color: var(--ink-muted);
  }

  .comparison-tag.is-accent {
    color: var(--accent);
  }

  .comparison-text {
    margin: 0.25rem 0 0;
    font-size: var(--step-body);
    line-height: 1.5;
    color: var(--ink);
  }

  .comparison-text.is-muted {
    color: var(--ink-secondary);
  }

  /* Band 7: DESIGN.md Amendment + Quiet Footer */
  .amendment-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 1rem 2rem;
    margin-block-end: 1.5rem;
  }

  .copy-btn {
    min-height: 2.75rem;
    padding: 0.55rem 1.25rem;
    background-color: var(--accent);
    color: var(--accent-fg);
    border: 0;
    border-radius: 2px;
    font-family: var(--font-sans), sans-serif;
    font-size: var(--step-body);
    font-weight: 500;
    cursor: pointer;
    transition:
      background-color 180ms var(--ease-out),
      transform 120ms var(--ease-out);
  }

  .copy-btn:active {
    transform: scale(0.98);
  }

  @media (hover: hover) and (pointer: fine) {
    .copy-btn:hover {
      background-color: #871626;
    }
  }

  .amendment-code {
    margin: 0;
    padding: clamp(1.25rem, 3vw, 1.75rem);
    background-color: var(--ink);
    color: var(--surface);
    border-radius: 2px;
    font-family: var(--font-mono), monospace;
    font-size: var(--step-small);
    line-height: 1.65;
    overflow-x: auto;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .amendment-code code {
    font-family: inherit;
  }

  .quiet-footer {
    margin-block-start: clamp(3rem, 7vw, 5rem);
    display: grid;
    grid-template-columns: 1fr;
    gap: 0.75rem 1.5rem;
    align-items: center;
    font-size: var(--step-body);
    color: var(--ink-secondary);
  }

  @media (min-width: 48rem) {
    .quiet-footer {
      grid-template-columns: 1fr auto 1fr;
    }
  }

  .footer-left {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    color: var(--ink);
    font-weight: 500;
  }

  .footer-center {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.5rem;
  }

  .footer-right {
    text-align: left;
  }

  @media (min-width: 48rem) {
    .footer-right {
      text-align: right;
    }
  }

  /* Scroll reveals (progressive enhancement via .js-motion) */
  @media (prefers-reduced-motion: no-preference) {
    /* The entrance moves the block into place; it never hides the words. A reveal that depends on a scroll
       event leaves the whole tail of a long page invisible to anyone — or anything — that does not scroll. */
    .variant-e.js-motion :global([data-reveal]) {
      transform: translateY(16px);
      transition: transform 460ms var(--ease-expo) var(--reveal-delay, 0ms);
    }

    .variant-e.js-motion :global([data-reveal].is-in) {
      transform: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .variant-e.js-motion :global([data-reveal]),
    .variant-e .hero-title .line-inner,
    .variant-e .plate-focus-group,
    .variant-e .rail-path,
    .variant-e .track-btn,
    .variant-e .copy-btn {
      opacity: 1;
      transform: none;
      animation: none;
      transition: none;
    }
  }
</style>
