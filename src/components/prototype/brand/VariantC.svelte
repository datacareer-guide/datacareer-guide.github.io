<script lang="ts">
  import { onMount } from 'svelte';

  import BitolaDigitalKit from './variant-c/BitolaDigitalKit.svelte';
  import BitolaMark from './variant-c/BitolaMark.svelte';
  import BitolaSitePreview from './variant-c/BitolaSitePreview.svelte';

  let rootEl = $state<HTMLDivElement | null>(null);
  let motionActive = $state(false);
  let activeTrack = $state<'de' | 'ae' | 'cloud'>('de');
  let gaugeZoom = $state<16 | 32 | 64 | 160>(64);

  const trackNodes = {
    de: {
      name: 'Fundamentos de Engenharia de Dados',
      stop: 'DE 101 · Bancos de Dados',
      summary: 'Trilho base: SQL relacional, pipelines em Python, orquestração e armazenamento colunar.',
      cx: 136,
      cy: 40,
    },
    ae: {
      name: 'Engenharia Analítica',
      stop: 'AE 201 · Modelagem Dimensional',
      summary: 'Desvio a 45° para camada semântica, testes de contrato e modelos incrementais.',
      cx: 268,
      cy: 84,
    },
    cloud: {
      name: 'Plataformas Cloud e Certificações',
      stop: 'GCP Professional Data Engineer',
      summary: 'Trilho superior para arquitetura distribuída, governança IAM e simulados comentados.',
      cx: 384,
      cy: 40,
    },
  } as const;

  let currentTrack = $derived(trackNodes[activeTrack]);

  const paletteRows = [
    { token: '--bg', hex: '#dedad3', surface: 'Putty mineral', role: 'Fundo principal e campos claros', ratio: '14.21:1 com #0a0a0a (AAA)' },
    { token: '--surface', hex: '#d3cec6', surface: 'Pedra mineral', role: 'Separação por degrau tonal sem linhas', ratio: '12.65:1 com #0a0a0a (AAA)' },
    { token: '--ink', hex: '#0a0a0a', surface: 'Preto técnico', role: 'Texto corrido e barras da bitola no claro', ratio: '14.21:1 em #dedad3 (AAA)' },
    { token: '--ink-muted', hex: '#36332f', surface: 'Grafite médio', role: 'Metadados e legendas acima de 13px', ratio: '8.95:1 em #dedad3 (AAA)' },
    { token: '--accent', hex: '#1c5767', surface: 'Ciano bitola', role: 'Ação primária e datum ativo no claro', ratio: '5.65:1 em #dedad3 (AA+)' },
    { token: '--graphite', hex: '#121518', surface: 'Grafite estrutural', role: 'Blocos escuros em largura total', ratio: '16.64:1 com #f4f4f2 (AAA)' },
    { token: '--graphite-elevated', hex: '#1b1f24', surface: 'Grafite elevado', role: 'Superfícies internas sobre fundo escuro', ratio: '15.04:1 com #f4f4f2 (AAA)' },
    { token: '--accent-bright', hex: '#5bb3c8', surface: 'Ciano calibrado', role: 'Estações ativas e links sobre #121518', ratio: '7.61:1 em #121518 (AAA)' },
  ] as const;

  const typeSteps = [
    { step: 'display', clamp: 'clamp(2.25rem, 5.4vw, 5rem)', family: 'Stack Sans Headline · 300/500', sample: 'Bitola fixa para dados abertos' },
    { step: 'head', clamp: 'clamp(1.625rem, 3vw, 2.5rem)', family: 'Stack Sans Headline · 500', sample: 'Trilhas paralelas sem atalho visual' },
    { step: 'lead', clamp: 'clamp(1.125rem, 1.8vw, 1.375rem)', family: 'Stack Sans Text · 400', sample: 'Cada curso fecha com entrega verificável e simulado aberto.' },
    { step: 'body', clamp: '1rem / 1.55', family: 'Stack Sans Text · 400 · tabular-nums', sample: '14 lições · 28 exercícios · 42 questões · 5h10 de estudo.' },
    { step: 'small', clamp: '0.875rem / 1.4', family: 'Stack Sans Text · 500 · tabular-nums', sample: 'bitola.guide · MIT License · atualizado em 2026-12-02' },
  ] as const;

  const designMdAmendment = `## Marca (Proposta Variante C · Bitola)

- **Nome oficial:** Bitola (\`bitola.guide\`, \`bitola.dev\`, \`github.com/bitola-guide\`)
- **Símbolo:** Bitola geométrica em grade inteira 32x32 (\`rect\` alinhados em passo par de 2u para nitidez 1:1 a 16px). Substitui o ícone legado \`DC\` em \`#0f172a\`.
- **Arquitetura de blocos:** Campos planos em largura total alternando Mineral Claro (\`#dedad3\` / \`#d3cec6\`) e Grafite Estrutural (\`#121518\` / \`#1b1f24\`), sem gradientes, sombras de repouso ou divisores de 1px.

### Tokens de Cor e Tipografia (Bitola)

| Token | Claro | Escuro | Uso |
| --- | --- | --- | --- |
| \`--bg\` | \`#dedad3\` | \`#121518\` | Fundo base do bloco |
| \`--surface\` | \`#d3cec6\` | \`#1b1f24\` | Superfície por degrau tonal |
| \`--ink\` | \`#0a0a0a\` | \`#f4f4f2\` | Título e texto corrido (AAA) |
| \`--ink-muted\` | \`#36332f\` | \`#b8bec6\` | Metadados e legendas (AAA) |
| \`--accent\` | \`#1c5767\` | \`#5bb3c8\` | Ação primária, datum e nó ativo |

- **Display:** \`Stack Sans Headline\` (300 / 500 / 600), tracking \`-0.022em\`, leading \`1.02\`.
- **Interface e corpo:** \`Stack Sans Text\` (400 / 500 / 600), \`tabular-nums\` para métricas.
- **Escala (5 passos):** \`display: clamp(2.25rem, 5.4vw, 5rem)\`, \`head: clamp(1.625rem, 3vw, 2.5rem)\`, \`lead: clamp(1.125rem, 1.8vw, 1.375rem)\`, \`body: 1rem\`, \`small: 0.875rem\`.`;

  onMount(() => {
    if (!rootEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>('[data-reveal]'));

    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }

    motionActive = true;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -4% 0px', threshold: 0.04 },
    );

    const revealVisibleAndPassed = () => {
      const nearEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight * 0.65;
      for (const el of targets) {
        if (nearEnd || el.getBoundingClientRect().top <= window.innerHeight * 1.05) {
          el.classList.add('is-in');
          io.unobserve(el);
        }
      }
    };

    revealVisibleAndPassed();
    for (const el of targets) {
      if (!el.classList.contains('is-in')) {
        io.observe(el);
      }
    }
    window.addEventListener('scroll', revealVisibleAndPassed, { passive: true });

    return () => {
      window.removeEventListener('scroll', revealVisibleAndPassed);
      io.disconnect();
    };
  });
</script>

<svelte:head>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link
    href="https://fonts.googleapis.com/css2?family=Stack+Sans+Headline:wght@300;500;600&family=Stack+Sans+Text:wght@400;500;600&display=swap"
    rel="stylesheet"
  />
</svelte:head>

<div bind:this={rootEl} class="variant-c" class:js-motion={motionActive}>
  <header class="vc-band vc-band-putty vc-hero">
    <div class="vc-wrap vc-hero-grid">
      <div class="vc-hero-copy">
        <div class="vc-hero-brand">
          <BitolaMark size={28} ink="#0a0a0a" accent="#1c5767" animated={true} label="Bitola" />
          <span class="vc-wordmark-top">Bitola · bitola.guide</span>
        </div>

        <h1 class="vc-h1">
          <span class="vc-line-mask"><span class="vc-line-inner" style:--line-i={0}>Bitola: guia</span></span>
          <span class="vc-line-mask"><span class="vc-line-inner" style:--line-i={1}>aberto de dados</span></span>
        </h1>

        <p class="vc-lead vc-hero-fade">
          Sistema visual e especificação técnica de engenharia para o currículo aberto de carreira em dados, com símbolo de calibre preciso e kit digital pronto.
        </p>

        <div class="vc-hero-actions vc-hero-fade">
          <a href="#kit-digital" class="vc-btn">Abrir compositor do kit</a>
          <a href="#identidade" class="vc-link">Especificação do símbolo</a>
        </div>
      </div>

      <div class="vc-hero-proof">
        <div class="vc-hero-mark-stage">
          <BitolaMark size={160} ink="#f4f4f2" accent="#5bb3c8" animated={true} label="Símbolo geométrico Bitola 160px" />
        </div>

        <div class="vc-hero-metrics">
          <div>
            <p class="vc-metric-val">32 × 32</p>
            <p class="vc-metric-key">Grade inteira de construção</p>
          </div>
          <div>
            <p class="vc-metric-val">16 px</p>
            <p class="vc-metric-key">Bitola mínima digital</p>
          </div>
          <div>
            <p class="vc-metric-val">14.21 : 1</p>
            <p class="vc-metric-key">Contraste texto e fundo</p>
          </div>
        </div>
      </div>
    </div>
  </header>

  <section id="identidade" class="vc-band vc-band-graphite">
    <div class="vc-wrap vc-stack">
      <div class="vc-section-head" data-reveal style:--stagger="0ms">
        <h2 class="vc-h2 vc-on-dark">Geometria de bitola e sistema de símbolo</h2>
        <p class="vc-body vc-on-dark-muted">
          Na ferrovia e na usinagem, bitola define a distância exata entre dois trilhos paralelos. O emblema traduz essa medida em duas barras horizontais e um bloco central de calibragem.
        </p>
      </div>

      <div class="vc-id-grid">
        <div class="vc-surface-dark vc-card-pad" data-reveal style:--stagger="60ms">
          <h3 class="vc-h3 vc-on-dark">Malha construtiva e folga</h3>
          <p class="vc-body vc-on-dark-muted">
            Todas as coordenadas usam múltiplos pares na matriz 32×32 para que o favicon de 16px alinhe em pixels inteiros sem suavização nas bordas.
          </p>

          <svg viewBox="0 0 360 220" class="vc-geometry-svg" role="img" aria-label="Diagrama de construção da bitola em grade 32 por 32">
            <rect x="20" y="20" width="320" height="180" fill="#121518" />
            <rect x="92" y="36" width="176" height="148" fill="#1b1f24" />
            <rect x="116" y="60" width="128" height="100" fill="#121518" />
            <rect x="124" y="72" width="112" height="16" fill="#f4f4f2" />
            <rect x="124" y="88" width="24" height="40" fill="#f4f4f2" />
            <rect x="164" y="104" width="32" height="32" fill="#5bb3c8" />
            <rect x="212" y="112" width="24" height="40" fill="#f4f4f2" />
            <rect x="124" y="152" width="112" height="16" fill="#f4f4f2" />
            <text x="28" y="44" fill="#b8bec6" font-size="13">Folga mínima: 1x altura da barra (4u)</text>
            <text x="28" y="190" fill="#5bb3c8" font-size="13">Datum central 8×8u em ciano calibrado</text>
          </svg>
        </div>

        <div class="vc-surface-dark vc-card-pad" data-reveal style:--stagger="120ms">
          <h3 class="vc-h3 vc-on-dark">Assinatura principal e compacta</h3>
          <p class="vc-body vc-on-dark-muted">
            O wordmark usa Stack Sans Headline 600 em caixa de sentença, alinhado pela altura óptica dos dois trilhos externos.
          </p>

          <div class="vc-lockups">
            <div class="vc-lockup-box vc-lockup-dark">
              <BitolaMark size={44} ink="#f4f4f2" accent="#5bb3c8" label="Lockup horizontal Bitola escuro" />
              <span class="vc-wordmark-lg vc-on-dark">Bitola</span>
            </div>

            <div class="vc-lockup-box vc-lockup-light">
              <BitolaMark size={44} ink="#0a0a0a" accent="#1c5767" label="Lockup horizontal Bitola claro" />
              <span class="vc-wordmark-lg vc-on-light">Bitola</span>
            </div>
          </div>

          <div class="vc-scale-controls" role="group" aria-label="Inspecionar tamanho do símbolo">
            {#each ([16, 32, 64, 160] as const) as sz}
              <button
                type="button"
                class="vc-dark-btn"
                aria-pressed={gaugeZoom === sz}
                onclick={() => (gaugeZoom = sz)}
              >
                {sz}px
              </button>
            {/each}
          </div>

          <table class="vc-palette-table vc-scale-table">
            <thead>
              <tr>
                <th>Símbolo</th>
                <th>Escala</th>
                <th>Aplicação</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><BitolaMark size={16} ink="#f4f4f2" accent="#5bb3c8" label="Bitola 16px" /></td>
                <td class="vc-tnum">16px</td>
                <td>Favicon em grade de pixels inteiros</td>
              </tr>
              <tr>
                <td><BitolaMark size={32} ink="#f4f4f2" accent="#5bb3c8" label="Bitola 32px" /></td>
                <td class="vc-tnum">32px</td>
                <td>Cabeçalho e ícone de busca</td>
              </tr>
              <tr>
                <td><BitolaMark size={64} ink="#f4f4f2" accent="#5bb3c8" label="Bitola 64px" /></td>
                <td class="vc-tnum">64px</td>
                <td>Avatar GitHub e capa OG</td>
              </tr>
            </tbody>
          </table>

          <div class="vc-scale-focus-stage">
            <BitolaMark size={gaugeZoom} ink="#f4f4f2" accent="#5bb3c8" label="Bitola inspecionada" />
            <span class="vc-tnum">Visualização ativa: {gaugeZoom}px</span>
          </div>
        </div>
      </div>

      <div class="vc-table-wrap" data-reveal style:--stagger="150ms">
        <table class="vc-palette-table vc-polarity-table">
          <thead>
            <tr>
              <th>Símbolo</th>
              <th>Versão</th>
              <th>Especificação</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><span class="vc-swatch-chip vc-swatch-putty"><BitolaMark size={32} ink="#0a0a0a" accent="#1c5767" label="Versão clara" /></span></td>
              <td>Claro mineral</td>
              <td class="vc-tnum">Fundo #dedad3 · trilhos #0a0a0a · datum #1c5767</td>
            </tr>
            <tr>
              <td><span class="vc-swatch-chip vc-swatch-graphite"><BitolaMark size={32} ink="#f4f4f2" accent="#5bb3c8" label="Versão escura" /></span></td>
              <td>Escuro grafite</td>
              <td class="vc-tnum">Fundo #121518 · trilhos #f4f4f2 · datum #5bb3c8</td>
            </tr>
            <tr>
              <td><span class="vc-swatch-chip vc-swatch-chalk"><BitolaMark size={32} ink="#0a0a0a" mono={true} label="Monocromático positivo" /></span></td>
              <td>Mono positivo</td>
              <td>Impressão 1 cor · carimbo · documentação em papel claro</td>
            </tr>
            <tr>
              <td><span class="vc-swatch-chip vc-swatch-ink"><BitolaMark size={32} ink="#ffffff" mono={true} label="Monocromático negativo" /></span></td>
              <td>Mono negativo</td>
              <td class="vc-tnum">Aplicação reversa em preto sólido #0a0a0a</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="vc-dodont-grid" data-reveal style:--stagger="180ms">
        <div class="vc-surface-dark vc-rule-card vc-rule-do">
          <h3 class="vc-h3 vc-on-dark">Uso correto</h3>
          <ul class="vc-plain-list vc-on-dark-muted">
            <li>Manter proporção 1:1 da grade 32×32 e cantos retos sem arredondamento.</li>
            <li>Preservar no mínimo 1× a altura da barra de respiro ao redor do emblema.</li>
            <li>Usar datum colorido apenas com #256f82 no claro ou #5bb3c8 no escuro.</li>
          </ul>
        </div>

        <div class="vc-surface-dark vc-rule-card vc-rule-dont">
          <h3 class="vc-h3 vc-on-dark">Usos proibidos</h3>
          <ul class="vc-plain-list vc-on-dark-muted">
            <li>Nunca esticar horizontalmente nem rotacionar os trilhos paralelos.</li>
            <li>Nunca aplicar gradiente, sombra projetada, brilho ou contorno externo.</li>
            <li>Nunca recolocar o monograma antigo DC em abas, avatares ou capas.</li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  <section id="aplicacao-site" class="vc-band vc-band-putty">
    <div class="vc-wrap vc-stack">
      <div class="vc-section-head" data-reveal style:--stagger="0ms">
        <h2 class="vc-h2">Aplicação no TopNav e no Footer</h2>
        <p class="vc-body">
          A barra superior de TopNav.astro e o fechamento de Footer.astro adotam a assinatura Bitola sem pílulas, bordas ou cromo decorativo. Interaja com idioma, rotas e polaridade abaixo.
        </p>
      </div>

      <div data-reveal style:--stagger="80ms">
        <BitolaSitePreview />
      </div>
    </div>
  </section>

  <section id="kit-digital" class="vc-band vc-band-stone">
    <div class="vc-wrap vc-stack">
      <div class="vc-section-head" data-reveal style:--stagger="0ms">
        <h2 class="vc-h2">Kit digital e compositor ao vivo</h2>
        <p class="vc-body">
          Escolha o curso ou certificação e alterne a polaridade para atualizar ao vivo o cartão OG 1200×630, o banner de README e o avatar do GitHub, ao lado do comparativo de favicon na aba.
        </p>
      </div>

      <div data-reveal style:--stagger="80ms">
        <BitolaDigitalKit />
      </div>
    </div>
  </section>

  <section id="sistema-visual" class="vc-band vc-band-graphite">
    <div class="vc-wrap vc-stack">
      <div class="vc-section-head" data-reveal style:--stagger="0ms">
        <h2 class="vc-h2 vc-on-dark">Paleta, escala de tipos e trilhos</h2>
        <p class="vc-body vc-on-dark-muted">
          Um conjunto enxuto de neutros minerais e grafite arquitetônico com um único acento ciano técnico, combinado à família Stack Sans e prancha esquemática de pré-requisitos.
        </p>
      </div>

      <div class="vc-table-wrap" data-reveal style:--stagger="60ms">
        <table class="vc-palette-table">
          <thead>
            <tr>
              <th>Amostra</th>
              <th>Token</th>
              <th>Hex</th>
              <th>Função</th>
              <th>Contraste WCAG</th>
            </tr>
          </thead>
          <tbody>
            {#each paletteRows as row}
              <tr>
                <td><span class="vc-table-swatch" style:background-color={row.hex}></span></td>
                <td>{row.token}</td>
                <td class="vc-tnum">{row.hex}</td>
                <td>{row.role}</td>
                <td class="vc-tnum">{row.ratio}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <div class="vc-type-specimen" data-reveal style:--stagger="120ms">
        <h3 class="vc-h3 vc-on-dark">Espécime tipográfico em cinco degraus</h3>
        <table class="vc-palette-table vc-type-table">
          <caption class="vc-visually-hidden">Degrau, família tipográfica e amostra de cada nível da escala</caption>
          <tbody>
            {#each typeSteps as item}
              <tr>
                <td class="vc-type-step">{item.step}</td>
                <td class="vc-tnum">{item.family} · {item.clamp}</td>
                <td><p class={`vc-type-sample vc-sample-${item.step}`}>{item.sample}</p></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>

      <div class="vc-surface-dark vc-card-pad" data-reveal style:--stagger="160ms">
        <div class="vc-plate-head">
          <div>
            <h3 class="vc-h3 vc-on-dark">Prancha esquemática sob Bitola</h3>
            <p class="vc-body vc-on-dark-muted">
              Três trilhos horizontais, desvios rígidos em 45° e estação selecionada em ciano calibrado. Clique em uma trilha para inspecionar o ponto ativo.
            </p>
          </div>
          <div class="vc-plate-buttons" role="group" aria-label="Selecionar trilha na prancha">
            <button type="button" class="vc-dark-btn" aria-pressed={activeTrack === 'de'} onclick={() => (activeTrack = 'de')}>
              Engenharia de Dados
            </button>
            <button type="button" class="vc-dark-btn" aria-pressed={activeTrack === 'ae'} onclick={() => (activeTrack = 'ae')}>
              Analytics
            </button>
            <button type="button" class="vc-dark-btn" aria-pressed={activeTrack === 'cloud'} onclick={() => (activeTrack = 'cloud')}>
              Cloud & Certs
            </button>
          </div>
        </div>

        <svg viewBox="0 0 640 164" class="vc-plate-svg" role="img" aria-label="Prancha esquemática de pré-requisitos Bitola">
          <text x="16" y="24" fill="#b8bec6" font-size="13">Trilho Base · Engenharia de Dados</text>
          <text x="16" y="138" fill="#b8bec6" font-size="13">Desvio Analítico · Semântica e dbt</text>
          <path d="M 16 40 H 616" stroke={activeTrack === 'de' || activeTrack === 'cloud' ? '#5bb3c8' : '#4a535e'} stroke-width="2.5" fill="none" />
          <path d="M 136 40 L 180 84 H 560" stroke={activeTrack === 'ae' ? '#5bb3c8' : '#4a535e'} stroke-width="2.5" fill="none" />
          <path d="M 16 116 H 340" stroke="#4a535e" stroke-width="2" fill="none" />

          <circle cx="64" cy="40" r="5" fill="#1b1f24" stroke="#b8bec6" stroke-width="2" />
          <circle cx="136" cy="40" r="5" fill="#1b1f24" stroke="#b8bec6" stroke-width="2" />
          <circle cx="268" cy="40" r="5" fill="#1b1f24" stroke="#b8bec6" stroke-width="2" />
          <circle cx="384" cy="40" r="5" fill="#1b1f24" stroke="#b8bec6" stroke-width="2" />
          <circle cx="512" cy="40" r="5" fill="#1b1f24" stroke="#b8bec6" stroke-width="2" />
          <circle cx="268" cy="84" r="5" fill="#1b1f24" stroke="#b8bec6" stroke-width="2" />
          <circle cx="384" cy="84" r="5" fill="#1b1f24" stroke="#b8bec6" stroke-width="2" />
          <circle cx="140" cy="116" r="5" fill="#1b1f24" stroke="#b8bec6" stroke-width="2" />

          <rect x={currentTrack.cx - 12} y={currentTrack.cy - 12} width="24" height="24" fill="none" stroke="#5bb3c8" stroke-width="2" />
          <circle cx={currentTrack.cx} cy={currentTrack.cy} r="6.5" fill="#5bb3c8" />
        </svg>

        <div class="vc-plate-readout">
          <p class="vc-plate-stop">{currentTrack.name} · {currentTrack.stop}</p>
          <p class="vc-plate-desc">{currentTrack.summary}</p>
        </div>
      </div>
    </div>
  </section>

  <section id="voz-e-nome" class="vc-band vc-band-putty">
    <div class="vc-wrap vc-stack">
      <div class="vc-section-head" data-reveal style:--stagger="0ms">
        <h2 class="vc-h2">Por que Bitola funciona em PT e EN</h2>
        <p class="vc-body">
          Em português, bitola nomeia o padrão exato entre trilhos e evoca rigor de engenharia sem soar traduzido. Internacionalmente, é curta, fonética e própria em bitola.guide.
        </p>
      </div>

      <div class="vc-two-col">
        <div class="vc-surface-light vc-card-pad" data-reveal style:--stagger="60ms">
          <h3 class="vc-h3">Disponibilidade técnica verificada (RDAP)</h3>
          <p class="vc-body">
            Checagem técnica realizada em 2026-12-02 com retorno HTTP 404 nos registros consultados:
          </p>
          <ul class="vc-plain-list">
            <li>bitola.guide · RDAP 404 (disponível tecnicamente)</li>
            <li>bitola.dev · RDAP 404 (disponível tecnicamente)</li>
            <li>github.com/bitola-guide · namespace livre na consulta</li>
          </ul>
          <p class="vc-small vc-muted-text">
            Nota jurídica obrigatória: o retorno RDAP 404 verifica apenas disponibilidade técnica de domínio e identificador na data da consulta; pesquisa de marca e registro no INPI permanecem necessários antes do registro definitivo.
          </p>
        </div>

        <div class="vc-surface-light vc-card-pad" data-reveal style:--stagger="120ms">
          <h3 class="vc-h3">Tom de voz PT-BR e EN (Antes vs Depois)</h3>
          <div class="vc-voice-pairs">
            <div class="vc-voice-item">
              <p class="vc-voice-label">Cabeçalho principal (PT-BR)</p>
              <p class="vc-voice-before">Antes: Guia de Carreira em Dados · Aprenda do zero ao avançado</p>
              <p class="vc-voice-after">Depois: Bitola · Currículo aberto de engenharia de dados com pré-requisitos e prática</p>
            </div>
            <div class="vc-voice-item">
              <p class="vc-voice-label">Hero summary (EN)</p>
              <p class="vc-voice-before">Before: Data Career Guide, free resources for your data journey</p>
              <p class="vc-voice-after">After: Bitola, an open data engineering curriculum with verifiable modules and exam drills</p>
            </div>
            <div class="vc-voice-item">
              <p class="vc-voice-label">Fechamento de módulo</p>
              <p class="vc-voice-before">Antes: Parabéns, você concluiu todas as aulas desta trilha</p>
              <p class="vc-voice-after">Depois: 14 de 14 lições lidas · O curso termina na entrega de DE 101</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="emenda-design" class="vc-band vc-band-elevated">
    <div class="vc-wrap vc-stack">
      <div class="vc-section-head" data-reveal style:--stagger="0ms">
        <h2 class="vc-h2 vc-on-dark">Emenda proposta para DESIGN.md</h2>
        <p class="vc-body vc-on-dark-muted">
          Caso a variante Bitola seja selecionada, o trecho abaixo entra em DESIGN.md como contrato oficial de marca, tokens minerais/grafite e escala Stack Sans.
        </p>
      </div>

      <div class="vc-code-shell" data-reveal style:--stagger="80ms">
        <pre class="vc-pre"><code>{designMdAmendment}</code></pre>
      </div>
    </div>
  </section>

  <footer class="vc-band vc-band-graphite vc-footer">
    <div class="vc-wrap vc-footer-row">
      <div class="vc-footer-id">
        <BitolaMark size={20} ink="#f4f4f2" accent="#5bb3c8" label="Bitola" />
        <span>Bitola · Sistema de marca e especificação técnica</span>
      </div>

      <nav class="vc-footer-nav" aria-label="Seções da variante Bitola">
        <a href="#identidade">Símbolo</a>
        <a href="#aplicacao-site">Site</a>
        <a href="#kit-digital">Kit digital</a>
        <a href="#sistema-visual">Tokens</a>
        <a href="#emenda-design">DESIGN.md</a>
      </nav>

      <span class="vc-footer-meta">bitola.guide · MIT · 2026</span>
    </div>
  </footer>
</div>

<style>
  .variant-c {
    --vc-bg: #dedad3;
    --vc-surface: #d3cec6;
    --vc-ink: #0a0a0a;
    --vc-muted: #36332f;
    --vc-accent: #1c5767;
    --vc-accent-ink: #ffffff;
    --vc-graphite: #121518;
    --vc-graphite-elevated: #1b1f24;
    --vc-chalk: #f4f4f2;
    --vc-chalk-muted: #b8bec6;
    --vc-accent-bright: #5bb3c8;
    --vc-font-display: 'Stack Sans Headline', ui-sans-serif, system-ui, sans-serif;
    --vc-font-body: 'Stack Sans Text', ui-sans-serif, system-ui, sans-serif;
    --vc-margin: clamp(1.25rem, 4.5vw, 4rem);
    --vc-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
    --vc-ease-expo: cubic-bezier(0.16, 1, 0.3, 1);

    font-family: var(--vc-font-body);
    color: var(--vc-ink);
    background-color: var(--vc-bg);
    padding-bottom: 5.5rem;
    overflow-x: clip;
  }

  .vc-wrap {
    max-width: 82rem;
    margin-inline: auto;
    padding-inline: var(--vc-margin);
  }

  .vc-band {
    padding-block: clamp(3.5rem, 6.5vw, 6rem);
  }

  .vc-band-putty {
    background-color: var(--vc-bg);
    color: var(--vc-ink);
  }

  .vc-band-stone {
    background-color: var(--vc-surface);
    color: var(--vc-ink);
  }

  .vc-band-graphite {
    background-color: var(--vc-graphite);
    color: var(--vc-chalk);
  }

  .vc-band-elevated {
    background-color: var(--vc-graphite-elevated);
    color: var(--vc-chalk);
  }

  .vc-hero {
    padding-block: clamp(2.5rem, 5vw, 4.5rem);
  }

  .vc-hero-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr);
    gap: clamp(2rem, 4vw, 4rem);
    align-items: stretch;
  }

  .vc-hero-copy {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 1.5rem;
  }

  .vc-hero-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
  }

  .vc-wordmark-top {
    font-family: var(--vc-font-display);
    font-size: 1rem;
    font-weight: 500;
    color: var(--vc-ink);
  }

  .vc-h1 {
    margin: 0;
    font-family: var(--vc-font-display);
    font-size: clamp(2.25rem, 5.4vw, 5rem);
    font-weight: 500;
    line-height: 0.98;
    letter-spacing: -0.025em;
    color: var(--vc-ink);
  }

  .vc-line-mask {
    display: block;
    overflow: clip;
    padding-bottom: 0.08em;
    margin-bottom: -0.08em;
  }

  .vc-line-inner {
    display: block;
  }

  .vc-lead {
    margin: 0;
    font-size: clamp(1.125rem, 1.8vw, 1.375rem);
    line-height: 1.45;
    max-width: 52ch;
    color: var(--vc-ink);
  }

  .vc-hero-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem 1.75rem;
  }

  .vc-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0 1.375rem;
    background-color: var(--vc-accent);
    color: var(--vc-accent-ink);
    font-size: 1rem;
    font-weight: 500;
    text-decoration: none;
    border-radius: 0;
    transition: background-color 180ms ease, transform 140ms var(--vc-ease-out);
  }

  .vc-btn:active {
    transform: scale(0.97);
  }

  .vc-link {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-size: 1rem;
    font-weight: 500;
    color: var(--vc-ink);
    text-decoration: underline;
    text-decoration-color: var(--vc-accent);
    text-decoration-thickness: 2px;
    text-underline-offset: 0.25em;
    transition: color 180ms ease;
  }

  .vc-hero-proof {
    background-color: var(--vc-graphite);
    color: var(--vc-chalk);
    padding: clamp(1.75rem, 3.5vw, 2.75rem);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 2rem;
  }

  .vc-hero-mark-stage {
    display: grid;
    place-items: center;
    padding-block: 1rem;
  }

  .vc-hero-metrics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1rem;
  }

  .vc-metric-val {
    margin: 0;
    font-family: var(--vc-font-display);
    font-size: 1.25rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--vc-chalk);
  }

  .vc-metric-key {
    margin: 0.25rem 0 0;
    font-size: 0.8125rem;
    line-height: 1.35;
    color: var(--vc-chalk-muted);
  }

  .vc-stack {
    display: flex;
    flex-direction: column;
    gap: clamp(2rem, 4vw, 3rem);
  }

  .vc-section-head {
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
  }

  .vc-h2 {
    margin: 0;
    font-family: var(--vc-font-display);
    font-size: clamp(1.625rem, 3vw, 2.5rem);
    font-weight: 500;
    line-height: 1.08;
    letter-spacing: -0.02em;
    max-width: 28ch;
  }

  .vc-h3 {
    margin: 0;
    font-family: var(--vc-font-display);
    font-size: clamp(1.25rem, 1.9vw, 1.5rem);
    font-weight: 500;
    line-height: 1.18;
  }

  .vc-body {
    margin: 0;
    font-size: 1rem;
    line-height: 1.58;
    max-width: 62ch;
  }

  .vc-small {
    margin: 0;
    font-size: 0.875rem;
    line-height: 1.45;
    max-width: 60ch;
  }

  .vc-on-dark {
    color: var(--vc-chalk);
  }

  .vc-on-dark-muted {
    color: var(--vc-chalk-muted);
  }

  .vc-on-light {
    color: var(--vc-ink);
  }

  .vc-muted-text {
    color: var(--vc-muted);
  }

  .vc-tnum {
    font-variant-numeric: tabular-nums;
  }

  .vc-surface-dark {
    background-color: var(--vc-graphite-elevated);
    color: var(--vc-chalk);
  }

  .vc-surface-light {
    background-color: var(--vc-surface);
    color: var(--vc-ink);
  }

  .vc-visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .vc-card-pad {
    padding: clamp(1.375rem, 3vw, 2.25rem);
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .vc-id-grid,
  .vc-two-col,
  .vc-dodont-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
  }

  .vc-geometry-svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .vc-lockups {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .vc-lockup-box {
    padding: 1.5rem 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.875rem;
  }

  .vc-lockup-dark {
    background-color: var(--vc-graphite);
  }

  .vc-lockup-light {
    background-color: var(--vc-bg);
  }

  .vc-wordmark-lg {
    font-family: var(--vc-font-display);
    font-size: 2rem;
    font-weight: 600;
    letter-spacing: -0.025em;
  }

  .vc-scale-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .vc-dark-btn {
    min-height: 44px;
    padding: 0 1rem;
    background-color: var(--vc-graphite);
    color: var(--vc-chalk);
    border: 0;
    border-radius: 0;
    font-size: 0.9375rem;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition: background-color 180ms ease, color 180ms ease, transform 140ms var(--vc-ease-out);
  }

  .vc-dark-btn:active {
    transform: scale(0.97);
  }

  .vc-dark-btn[aria-pressed='true'] {
    background-color: var(--vc-accent-bright);
    color: var(--vc-graphite);
  }

  .vc-scale-focus-stage {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem 1.5rem;
    padding: 1.25rem;
    background-color: var(--vc-graphite);
    color: var(--vc-accent-bright);
    font-size: 0.875rem;
  }

  .vc-swatch-chip {
    display: inline-grid;
    place-items: center;
    padding: 0.5rem 0.75rem;
  }

  .vc-swatch-putty {
    background-color: var(--vc-bg);
  }

  .vc-swatch-graphite {
    background-color: var(--vc-graphite);
  }

  .vc-swatch-chalk {
    background-color: var(--vc-chalk);
  }

  .vc-swatch-ink {
    background-color: var(--vc-ink);
  }

  .vc-rule-card {
    padding: 1.75rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .vc-rule-do {
    border-left: 4px solid var(--vc-accent-bright);
  }

  .vc-rule-dont {
    border-left: 4px solid #e06c75;
  }

  .vc-plain-list {
    margin: 0;
    padding-inline-start: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    font-size: 1rem;
    line-height: 1.5;
  }

  .vc-table-wrap {
    background-color: var(--vc-graphite-elevated);
  }

  .vc-palette-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 1rem;
    text-align: left;
  }

  .vc-palette-table th,
  .vc-palette-table td {
    padding: 0.875rem 1rem;
    border-bottom: 1px solid #2b313a;
    vertical-align: middle;
  }

  .vc-palette-table th {
    font-weight: 600;
    color: var(--vc-chalk);
  }

  .vc-palette-table td {
    color: var(--vc-chalk-muted);
  }

  .vc-table-swatch {
    display: inline-block;
    width: 28px;
    height: 28px;
    vertical-align: middle;
  }

  .vc-type-specimen {
    background-color: var(--vc-graphite-elevated);
    padding: clamp(1.375rem, 3vw, 2.25rem);
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .vc-type-list {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .vc-type-row {
    display: grid;
    grid-template-columns: minmax(0, 15rem) minmax(0, 1fr);
    gap: 1rem 2rem;
    align-items: baseline;
    background-color: var(--vc-graphite);
    padding: 1.25rem;
  }

  .vc-type-meta {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .vc-type-step {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: var(--vc-accent-bright);
  }

  .vc-type-spec {
    margin: 0;
    font-size: 0.875rem;
    color: var(--vc-chalk-muted);
  }

  .vc-type-sample {
    margin: 0;
    color: var(--vc-chalk);
  }

  .vc-sample-display {
    font-family: var(--vc-font-display);
    font-size: clamp(2rem, 4vw, 3.25rem);
    font-weight: 500;
    line-height: 1.02;
    letter-spacing: -0.02em;
  }

  .vc-sample-head {
    font-family: var(--vc-font-display);
    font-size: clamp(1.5rem, 2.5vw, 2rem);
    font-weight: 500;
    line-height: 1.12;
  }

  .vc-sample-lead {
    font-size: 1.25rem;
    line-height: 1.45;
  }

  .vc-sample-body {
    font-size: 1rem;
    line-height: 1.55;
    font-variant-numeric: tabular-nums;
  }

  .vc-sample-small {
    font-size: 0.875rem;
    line-height: 1.4;
    color: var(--vc-chalk-muted);
    font-variant-numeric: tabular-nums;
  }

  .vc-plate-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 1.25rem;
  }

  .vc-plate-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .vc-plate-svg {
    width: 100%;
    height: auto;
    display: block;
    background-color: var(--vc-graphite);
    padding: 1rem;
  }

  .vc-plate-readout {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .vc-plate-stop {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: var(--vc-accent-bright);
  }

  .vc-plate-desc {
    margin: 0;
    font-size: 1rem;
    line-height: 1.5;
    color: var(--vc-chalk-muted);
  }

  .vc-voice-pairs {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .vc-voice-item {
    background-color: var(--vc-bg);
    padding: 1rem 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .vc-voice-label {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--vc-accent);
  }

  .vc-voice-before {
    margin: 0;
    font-size: 0.9375rem;
    color: var(--vc-muted);
  }

  .vc-voice-after {
    margin: 0;
    font-size: 1rem;
    font-weight: 500;
    color: var(--vc-ink);
  }

  .vc-code-shell {
    background-color: var(--vc-graphite);
    padding: clamp(1.25rem, 3vw, 2rem);
    overflow-x: auto;
  }

  .vc-pre {
    margin: 0;
    font-size: 0.9375rem;
    line-height: 1.6;
    color: var(--vc-chalk);
    white-space: pre-wrap;
    word-break: break-word;
  }

  .vc-footer {
    padding-block: 2rem;
  }

  .vc-footer-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 1rem 2rem;
    font-size: 0.9375rem;
    color: var(--vc-chalk-muted);
  }

  .vc-footer-id {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
    color: var(--vc-chalk);
    font-weight: 500;
  }

  .vc-footer-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.5rem;
  }

  .vc-footer-nav a {
    color: var(--vc-chalk);
    text-decoration: underline;
    text-decoration-color: var(--vc-accent-bright);
    text-decoration-thickness: 2px;
    text-underline-offset: 0.25em;
  }

  .vc-footer-meta {
    font-variant-numeric: tabular-nums;
  }

  @media (hover: hover) and (pointer: fine) {
    .vc-btn:hover {
      background-color: #1b5666;
    }

    .vc-link:hover {
      color: #1b5666;
    }

    .vc-dark-btn:hover {
      background-color: var(--vc-chalk);
      color: var(--vc-ink);
    }

    .vc-dark-btn[aria-pressed='true']:hover {
      background-color: #79c5d8;
      color: var(--vc-graphite);
    }

    .vc-footer-nav a:hover {
      color: var(--vc-accent-bright);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .vc-line-inner {
      opacity: 0.76;
      transform: translateY(16px);
      animation: vc-line-rise 460ms var(--vc-ease-expo) forwards;
      animation-delay: calc(var(--line-i, 0) * 80ms);
    }

    .vc-hero-fade {
      opacity: 0.78;
      transform: translateY(10px);
      animation: vc-fade-in 440ms var(--vc-ease-out) 140ms forwards;
    }

    .variant-c.js-motion [data-reveal] {
      opacity: 0;
      transform: translateY(20px);
      transition:
        opacity 640ms var(--vc-ease-out) var(--stagger, 0ms),
        transform 720ms var(--vc-ease-expo) var(--stagger, 0ms);
    }

    .variant-c.js-motion [data-reveal]:global(.is-in) {
      opacity: 1;
      transform: none;
    }
  }

  @keyframes vc-line-rise {
    to {
      opacity: 1;
      transform: none;
    }
  }

  @keyframes vc-fade-in {
    to {
      opacity: 1;
      transform: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .vc-line-inner,
    .vc-hero-fade {
      opacity: 1 !important;
      transform: none !important;
      animation: none !important;
    }

    .variant-c [data-reveal] {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
    }

    .vc-btn,
    .vc-link,
    .vc-dark-btn {
      transition: none !important;
    }
  }

  @media (max-width: 1024px) {
    .vc-hero-grid,
    .vc-id-grid,
    .vc-two-col,
    .vc-dodont-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 720px) {
    .vc-band {
      padding-block: 2rem;
    }

    .vc-hero {
      padding-block: 1.5rem 2rem;
    }

    .vc-stack {
      gap: 1.5rem;
    }

    .vc-card-pad {
      padding: 1.25rem;
    }

    .vc-lockups,
    .vc-hero-metrics {
      grid-template-columns: 1fr;
    }

    .vc-palette-table th,
    .vc-palette-table td {
      padding: 0.625rem 0.5rem;
      font-size: 0.875rem;
      word-break: break-word;
    }

    .vc-sample-display {
      font-size: 1.5rem;
    }

    .vc-sample-head {
      font-size: 1.25rem;
    }
  }
</style>
