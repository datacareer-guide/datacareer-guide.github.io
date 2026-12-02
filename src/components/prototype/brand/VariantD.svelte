<script lang="ts">
  import { onMount } from 'svelte';
  import ConfluenceMark from './variant-d/ConfluenceMark.svelte';

  type BrandKey = 'linhagem' | 'dcg';
  type LangKey = 'pt' | 'en';
  type PolarityKey = 'mineral' | 'forest' | 'basalt' | 'mono';
  type ChapterKey = 'bone' | 'forest' | 'stone' | 'ochre' | 'basalt';

  let brandKey = $state<BrandKey>('linhagem');
  let lang = $state<LangKey>('pt');
  let lockupPolarity = $state<PolarityKey>('mineral');
  let pulseKey = $state(0);
  let activeChapter = $state<ChapterKey>('bone');
  let rootEl: HTMLElement | undefined = $state();

  const brandName = $derived(brandKey === 'linhagem' ? 'Linhagem' : 'Data Career Guide');
  const domain = $derived(brandKey === 'linhagem' ? 'linhagem.guide' : 'datacareer.guide');
  const orgHandle = $derived(brandKey === 'linhagem' ? 'linhagem-guide' : 'datacareer-guide');

  const heroLineOne = $derived.by(() => {
    if (brandKey === 'linhagem') {
      return lang === 'pt' ? 'CURSOS E NOTAS' : 'COURSES & NOTES';
    }
    return lang === 'pt' ? 'TRILHAS & NOTAS' : 'TRACKS & NOTES';
  });

  const heroLineTwoPrefix = $derived.by(() => {
    if (brandKey === 'linhagem') {
      return lang === 'pt' ? 'EM' : 'IN';
    }
    return 'DATA';
  });

  const heroLineTwoSuffix = $derived(brandKey === 'linhagem' ? 'LINHAGEM' : 'GUIDE');

  const lockupSpec = $derived.by(() => {
    if (lockupPolarity === 'forest') {
      return {
        bg: '#183d29',
        fg: '#eeecea',
        accent: '#7fd4a0',
        label: lang === 'pt' ? 'Floresta (#183d29)' : 'Forest (#183d29)',
      };
    }
    if (lockupPolarity === 'basalt') {
      return {
        bg: '#171917',
        fg: '#eeecea',
        accent: '#7fd4a0',
        label: lang === 'pt' ? 'Basalto (#171917)' : 'Basalt (#171917)',
      };
    }
    if (lockupPolarity === 'mono') {
      return {
        bg: '#eeecea',
        fg: '#1d1f1c',
        accent: '#1d1f1c',
        label: lang === 'pt' ? 'Monocromático (#1d1f1c)' : 'Monochrome (#1d1f1c)',
      };
    }
    return {
      bg: '#eeecea',
      fg: '#1d1f1c',
      accent: '#183d29',
      label: lang === 'pt' ? 'Osso mineral (#eeecea)' : 'Mineral bone (#eeecea)',
    };
  });

  const navItems = $derived(
    lang === 'pt'
      ? ['Trilhas', 'Certificações', 'Notas', 'Flashcards']
      : ['Tracks', 'Certifications', 'Notes', 'Flashcards'],
  );

  const footerItems = $derived(
    lang === 'pt'
      ? ['MIT License', 'Contributors', 'Contribuir', 'Privacidade', 'Preferências de cookies']
      : ['MIT License', 'Contributors', 'Contribute', 'Privacy', 'Cookie preferences'],
  );

  const paletteRows = $derived(
    lang === 'pt'
      ? [
          { token: '--bg', hex: '#eeecea', role: 'Fundo principal osso mineral', pair: '#1d1f1c', ratio: '14.09:1 (AAA)' },
          { token: '--surface', hex: '#e4e1dd', role: 'Capítulo pedra clara', pair: '#1d1f1c', ratio: '12.74:1 (AAA)' },
          { token: '--field-ochre', hex: '#cdc3b6', role: 'Capítulo ocre mineral', pair: '#1d1f1c', ratio: '9.55:1 (AAA)' },
          { token: '--ink', hex: '#1d1f1c', role: 'Texto principal e títulos', pair: '#eeecea', ratio: '14.09:1 (AAA)' },
          { token: '--ink-secondary', hex: '#52504c', role: 'Notas secundárias e metadados', pair: '#eeecea', ratio: '6.83:1 (AA+)' },
          { token: '--accent-forest', hex: '#183d29', role: 'Verde floresta de destaque e capítulo', pair: '#eeecea', ratio: '10.25:1 (AAA)' },
          { token: '--accent-action', hex: '#1d5c3b', role: 'Botões e nós ativos', pair: '#ffffff', ratio: '7.94:1 (AAA)' },
          { token: '--field-basalt', hex: '#171917', role: 'Capítulo escuro e fechamento', pair: '#eeecea', ratio: '15.00:1 (AAA)' },
        ]
      : [
          { token: '--bg', hex: '#eeecea', role: 'Mineral bone page ground', pair: '#1d1f1c', ratio: '14.09:1 (AAA)' },
          { token: '--surface', hex: '#e4e1dd', role: 'Warm stone chapter', pair: '#1d1f1c', ratio: '12.74:1 (AAA)' },
          { token: '--field-ochre', hex: '#cdc3b6', role: 'Silt ochre chapter', pair: '#1d1f1c', ratio: '9.55:1 (AAA)' },
          { token: '--ink', hex: '#1d1f1c', role: 'Primary ink and headings', pair: '#eeecea', ratio: '14.09:1 (AAA)' },
          { token: '--ink-secondary', hex: '#52504c', role: 'Secondary notes and metadata', pair: '#eeecea', ratio: '6.83:1 (AA+)' },
          { token: '--accent-forest', hex: '#183d29', role: 'Atlantic forest chapter and mark', pair: '#eeecea', ratio: '10.25:1 (AAA)' },
          { token: '--accent-action', hex: '#1d5c3b', role: 'Primary actions and live nodes', pair: '#ffffff', ratio: '7.94:1 (AAA)' },
          { token: '--field-basalt', hex: '#171917', role: 'Dark chapter and footer close', pair: '#eeecea', ratio: '15.00:1 (AAA)' },
        ],
  );

  const typeSteps = $derived(
    lang === 'pt'
      ? [
          { step: 'Display', family: 'Barlow Condensed 700', spec: 'clamp(42px, 6.2vw, 88px) / 0.94', sample: `${brandName} em fluxo direto` },
          { step: 'Head', family: 'Barlow Condensed 700', spec: 'clamp(32px, 3.6vw, 52px) / 0.96', sample: 'Trilhas e notas convergentes' },
          { step: 'Lead', family: 'Barlow 500', spec: '22px / 1.38', sample: 'Cada conceito aponta de onde vem e o que exige antes.' },
          { step: 'Body', family: 'Barlow 400', spec: '17px / 1.55 (max 58ch)', sample: 'Modelagem dimensional, carga incremental e bancos OLTP/OLAP em português e inglês.' },
          { step: 'Small', family: 'Barlow 500 (tabular-nums)', spec: '14px / 1.4', sample: '3 trilhas · 3 exames · 6 notas atômicas · 2 idiomas' },
        ]
      : [
          { step: 'Display', family: 'Barlow Condensed 700', spec: 'clamp(42px, 6.2vw, 88px) / 0.94', sample: `${brandName} in direct flow` },
          { step: 'Head', family: 'Barlow Condensed 700', spec: 'clamp(32px, 3.6vw, 52px) / 0.96', sample: 'Converging tracks and notes' },
          { step: 'Lead', family: 'Barlow 500', spec: '22px / 1.38', sample: 'Every concept states where it comes from and what it requires first.' },
          { step: 'Body', family: 'Barlow 400', spec: '17px / 1.55 (max 58ch)', sample: 'Dimensional modeling, incremental loads, and OLTP/OLAP systems in Portuguese and English.' },
          { step: 'Small', family: 'Barlow 500 (tabular-nums)', spec: '14px / 1.4', sample: '3 tracks · 3 exams · 6 atomic notes · 2 languages' },
        ],
  );

  const scaleSpecs = $derived(
    lang === 'pt'
      ? [
          { px: 16, label: '16px', use: 'Favicon e aba do navegador (traço mínimo legível)' },
          { px: 32, label: '32px', use: 'Barra de navegação, atalhos e ícones de busca' },
          { px: 64, label: '64px', use: 'Avatar de organização GitHub e selo editorial' },
          { px: 160, label: '160px', use: 'Capas de guia, cartões sociais e impressão' },
        ]
      : [
          { px: 16, label: '16px', use: 'Browser favicon and active tab icon (minimum legibility)' },
          { px: 32, label: '32px', use: 'Top navigation bar and inline search lockup' },
          { px: 64, label: '64px', use: 'GitHub organization avatar and editorial seal' },
          { px: 160, label: '160px', use: 'Guide covers, social cards, and print plates' },
        ],
  );

  const voiceRows = $derived(
    lang === 'pt'
      ? [
          {
            context: 'Abertura da página',
            before: 'Aprenda tudo sobre dados do zero ao sênior em 12 semanas com certificado garantido.',
            after: 'Três trilhas estruturadas com pré-requisitos explícitos, seis notas de referência e três simulados.',
          },
          {
            context: 'Promessa do currículo',
            before: 'Saia na frente no mercado com o guia definitivo para profissionais de dados.',
            after: 'Estudo sequencial de modelagem, carga incremental e bancos OLTP e OLAP em português e inglês.',
          },
          {
            context: 'Progresso do leitor',
            before: 'Acompanhe sua jornada na nuvem com nossa plataforma exclusiva de ensino.',
            after: 'O progresso fica salvo neste navegador em formato JSON exportável; não há login nem servidor.',
          },
        ]
      : [
          {
            context: 'Landing opening',
            before: 'Master data engineering fast with our exclusive academy and career accelerator.',
            after: 'Three structured tracks with explicit prerequisites, six reference notes, and three practice exams.',
          },
          {
            context: 'Curriculum scope',
            before: 'Stay ahead in the market with the ultimate career playbook for data teams.',
            after: 'Sequential study across modeling, incremental loads, and OLTP/OLAP engines in PT-BR and EN.',
          },
          {
            context: 'Reader progress',
            before: 'Track your cloud learning journey inside our proprietary member workspace.',
            after: 'Progress stays in your browser as exportable JSON; there is no sign-in and no remote sync.',
          },
        ],
  );

  const domainRows = $derived([
    { target: 'linhagem.guide', kind: lang === 'pt' ? 'Domínio principal' : 'Primary domain', status: 'RDAP 404 (2026-12-02)' },
    { target: 'linhagem.dev', kind: lang === 'pt' ? 'Documentação técnica' : 'Technical mirror', status: 'RDAP 404 (2026-12-02)' },
    { target: 'linhagem.org', kind: lang === 'pt' ? 'Comunidade aberta' : 'Open community', status: 'RDAP 404 (2026-12-02)' },
    { target: 'github.com/linhagem-guide', kind: lang === 'pt' ? 'Organização GitHub' : 'GitHub organization', status: 'HTTP 404 (2026-12-02)' },
  ]);

  function setBrand(next: BrandKey) {
    if (brandKey !== next) {
      brandKey = next;
      pulseKey += 1;
    }
  }

  function setLang(next: LangKey) {
    if (lang !== next) {
      lang = next;
      pulseKey += 1;
    }
  }

  function replayMark() {
    pulseKey += 1;
  }

  onMount(() => {
    if (!rootEl) return;
    rootEl.classList.add('js-motion');

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealEls = [...rootEl.querySelectorAll<HTMLElement>('[data-reveal]')];

    if (reduced || !('IntersectionObserver' in window)) {
      for (const el of revealEls) el.classList.add('is-in');
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            revealObserver.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    const revealVisibleAndPassed = () => {
      const doc = document.documentElement;
      const nearEnd = window.scrollY + window.innerHeight >= doc.scrollHeight * 0.65;
      for (const el of revealEls) {
        const rect = el.getBoundingClientRect();
        if (nearEnd || rect.top < window.innerHeight * 1.05) {
          el.classList.add('is-in');
          revealObserver.unobserve(el);
        }
      }
    };

    revealVisibleAndPassed();
    for (const el of revealEls) {
      if (!el.classList.contains('is-in')) {
        revealObserver.observe(el);
      }
    }
    window.addEventListener('scroll', revealVisibleAndPassed, { passive: true });

    const chapterEls = [...rootEl.querySelectorAll<HTMLElement>('[data-chapter]')];
    const chapterObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const chapter = entry.target.getAttribute('data-chapter') as ChapterKey | null;
            if (chapter) activeChapter = chapter;
          }
        }
      },
      { rootMargin: '-10% 0px -82% 0px', threshold: 0 },
    );

    for (const el of chapterEls) chapterObserver.observe(el);

    return () => {
      window.removeEventListener('scroll', revealVisibleAndPassed);
      revealObserver.disconnect();
      chapterObserver.disconnect();
    };
  });
</script>

<div class="variant-d" bind:this={rootEl}>
  <header class="chapter-bar chapter-bar--{activeChapter}">
    <div class="chapter-inner chapter-bar__inner">
      <a href="#topo" class="brand-lockup" aria-label={brandName}>
        {#key pulseKey}
          <ConfluenceMark
            size={28}
            fg="currentColor"
            accent={activeChapter === 'forest' || activeChapter === 'basalt' ? '#7fd4a0' : '#1d5c3b'}
            animate={true}
          />
        {/key}
        <span class="brand-lockup__text">{brandName}</span>
      </a>

      <div class="live-controls" role="group" aria-label={lang === 'pt' ? 'Alternador de nome e idioma' : 'Name and language switcher'}>
        <div class="control-group" role="group" aria-label={lang === 'pt' ? 'Nome da marca' : 'Brand name'}>
          <button
            type="button"
            class="ctrl-btn"
            class:is-selected={brandKey === 'linhagem'}
            aria-pressed={brandKey === 'linhagem'}
            onclick={() => setBrand('linhagem')}
          >
            Linhagem
          </button>
          <button
            type="button"
            class="ctrl-btn"
            class:is-selected={brandKey === 'dcg'}
            aria-pressed={brandKey === 'dcg'}
            onclick={() => setBrand('dcg')}
          >
            Data Career Guide
          </button>
        </div>

        <div class="control-group" role="group" aria-label={lang === 'pt' ? 'Idioma' : 'Language'}>
          <button
            type="button"
            class="ctrl-btn"
            class:is-selected={lang === 'pt'}
            aria-pressed={lang === 'pt'}
            onclick={() => setLang('pt')}
          >
            PT-BR
          </button>
          <button
            type="button"
            class="ctrl-btn"
            class:is-selected={lang === 'en'}
            aria-pressed={lang === 'en'}
            onclick={() => setLang('en')}
          >
            EN
          </button>
        </div>
      </div>
    </div>
  </header>

  <main id="topo">
    <!-- CHAPTER 0: HERO (Headline across two fields + Sentence as layout) -->
    <section class="hero" data-chapter="bone">
      <div class="hero__upper">
        <div class="chapter-inner hero__upper-inner">
          <h1 class="hero__title">
            <span class="hero__line">{heroLineOne}</span>
            <span class="hero__line hero__line--slot">
              <span>{heroLineTwoPrefix}</span>
              <span class="hero__inline-mark" aria-hidden="true">
                {#key pulseKey}
                  <ConfluenceMark size={44} fg="#eeecea" accent="#7fd4a0" animate={true} />
                {/key}
              </span>
              <span>{heroLineTwoSuffix}</span>
            </span>
          </h1>
        </div>
      </div>

      <div class="hero__lower" data-chapter="forest">
        <div class="chapter-inner hero__lower-grid">
          <div class="hero__statement" data-reveal style="--reveal-i: 0">
            <p class="lead-text lead-text--light">
              {#if lang === 'pt'}
                {brandName} é um currículo aberto e bilíngue para carreiras em dados: três trilhas estruturadas, notas atômicas interligadas e simulados de certificação com progresso local no navegador.
              {:else}
                {brandName} is an open, bilingual curriculum for data careers: three structured tracks, linked atomic notes, and certification practice exams with browser-local progress.
              {/if}
            </p>
            <p class="hero__domain tabular-nums">
              {domain} · github.com/{orgHandle}
            </p>
          </div>

          <div class="hero__metrics" data-reveal style="--reveal-i: 1">
            <dl class="fact-grid tabular-nums">
              <div class="fact-item">
                <dd>3</dd>
                <dt>{lang === 'pt' ? 'trilhas' : 'tracks'}</dt>
              </div>
              <div class="fact-item">
                <dd>3</dd>
                <dt>{lang === 'pt' ? 'exames' : 'exams'}</dt>
              </div>
              <div class="fact-item">
                <dd>6</dd>
                <dt>{lang === 'pt' ? 'notas' : 'notes'}</dt>
              </div>
              <div class="fact-item">
                <dd>2</dd>
                <dt>{lang === 'pt' ? 'idiomas' : 'languages'}</dt>
              </div>
            </dl>

            <a href="#identidade" class="cta-btn">
              {lang === 'pt' ? 'Explorar sistema de marca' : 'Inspect brand system'}
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- SURFACE 1: IDENTIDADE & LOGO SYSTEM -->
    <section id="identidade" class="chapter chapter--stone" data-chapter="stone">
      <div class="chapter-inner spread">
        <div class="spread__left" data-reveal style="--reveal-i: 0">
          <h2 class="section-title">
            {lang === 'pt' ? 'Símbolo de confluência' : 'Confluence mark'}
          </h2>
          <p class="body-copy">
            {#if lang === 'pt'}
              Duas correntes de estudo entram pela esquerda: trilhas de carreira no ramo superior e notas atômicas no ramo inferior. Elas convergem a 45 graus para uma haste única e um nó terminal verificado.
            {:else}
              Two learning currents enter from the left: career tracks along the upper branch and atomic notes along the lower branch. They meet at 45 degrees into one shared stem and a verified terminal node.
            {/if}
          </p>
          <p class="body-copy">
            {#if lang === 'pt'}
              Grade inteira de 32 por 32 unidades, traço de 2,75 unidades, aresta limpa em 16 pixels e área de respiro mínima igual ao diâmetro do nó terminal em todos os quatro lados.
            {:else}
              Built on an integer 32 by 32 grid with a 2.75-unit stroke, crisp at 16 pixels, and clearspace equal to one terminal node diameter on all four sides.
            {/if}
          </p>

          <div class="polarity-controls" role="group" aria-label={lang === 'pt' ? 'Polaridade da marca' : 'Mark polarity'}>
            <button type="button" class="chip-btn" class:is-selected={lockupPolarity === 'mineral'} onclick={() => (lockupPolarity = 'mineral')}>
              {lang === 'pt' ? 'Osso mineral' : 'Mineral bone'}
            </button>
            <button type="button" class="chip-btn" class:is-selected={lockupPolarity === 'forest'} onclick={() => (lockupPolarity = 'forest')}>
              {lang === 'pt' ? 'Floresta' : 'Forest'}
            </button>
            <button type="button" class="chip-btn" class:is-selected={lockupPolarity === 'basalt'} onclick={() => (lockupPolarity = 'basalt')}>
              {lang === 'pt' ? 'Basalto' : 'Basalt'}
            </button>
            <button type="button" class="chip-btn" class:is-selected={lockupPolarity === 'mono'} onclick={() => (lockupPolarity = 'mono')}>
              {lang === 'pt' ? 'Mono' : 'Mono'}
            </button>
            <button type="button" class="chip-btn chip-btn--action" onclick={replayMark}>
              {lang === 'pt' ? 'Reanimar traço' : 'Replay mark'}
            </button>
          </div>
        </div>

        <div class="spread__right" data-reveal style="--reveal-i: 1">
          <!-- Primary lockup reactive to name & polarity -->
          <div class="lockup-stage" style:background-color={lockupSpec.bg} style:color={lockupSpec.fg}>
            <div class="lockup-stage__pair">
              {#key pulseKey}
                <ConfluenceMark size={80} fg={lockupSpec.fg} accent={lockupSpec.accent} animate={true} label={`${brandName} mark`} />
              {/key}
              <span class="lockup-stage__wordmark">{brandName}</span>
            </div>
            <p class="lockup-stage__meta tabular-nums" style:color={lockupSpec.fg}>
              {lockupSpec.label} · {domain} · {lang === 'pt' ? 'Tamanho mínimo 16px / 10mm' : 'Minimum size 16px / 10mm'}
            </p>
          </div>

          <!-- Scale proof: 16, 32, 64, 160 -->
          <div class="scale-proof" data-reveal style="--reveal-i: 2">
            <table class="data-table tabular-nums">
              <thead>
                <tr>
                  <th>{lang === 'pt' ? 'Símbolo' : 'Mark'}</th>
                  <th>{lang === 'pt' ? 'Escala' : 'Scale'}</th>
                  <th>{lang === 'pt' ? 'Aplicação' : 'Use'}</th>
                </tr>
              </thead>
              <tbody>
                {#each scaleSpecs as item}
                  <tr>
                    <td><ConfluenceMark size={item.px} fg="#1d1f1c" accent="#1d5c3b" /></td>
                    <td><strong>{item.label}</strong></td>
                    <td>{item.use}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>

          <!-- Light / Dark / Mono triad + Do vs Don't -->
          <div class="proof-pair" data-reveal style="--reveal-i: 3">
            <div class="proof-block proof-block--do">
              <p class="proof-title">{lang === 'pt' ? 'Uso correto: ângulo 45° e fundo plano' : 'Do: 45° confluence on flat field'}</p>
              <div class="proof-samples">
                <div class="swatch-tile swatch-tile--light">
                  <ConfluenceMark size={40} fg="#1d1f1c" accent="#1d5c3b" />
                  <span>{lang === 'pt' ? 'Claro' : 'Light'}</span>
                </div>
                <div class="swatch-tile swatch-tile--forest">
                  <ConfluenceMark size={40} fg="#eeecea" accent="#7fd4a0" />
                  <span>{lang === 'pt' ? 'Escuro' : 'Dark'}</span>
                </div>
                <div class="swatch-tile swatch-tile--mono">
                  <ConfluenceMark size={40} fg="#1d1f1c" accent="#1d1f1c" />
                  <span>Mono</span>
                </div>
              </div>
            </div>

            <div class="proof-block proof-block--dont">
              <p class="proof-title">{lang === 'pt' ? 'Evitar: distorção, rotação ou baixo contraste' : 'Avoid: distortion, rotation, low contrast'}</p>
              <div class="proof-samples">
                <div class="swatch-tile swatch-tile--bad">
                  <div class="bad-squish"><ConfluenceMark size={40} fg="#1d1f1c" accent="#1d5c3b" /></div>
                  <span>{lang === 'pt' ? 'Comprimido' : 'Squashed'}</span>
                </div>
                <div class="swatch-tile swatch-tile--bad">
                  <div class="bad-rotate"><ConfluenceMark size={40} fg="#1d1f1c" accent="#1d5c3b" /></div>
                  <span>{lang === 'pt' ? 'Rotacionado' : 'Rotated'}</span>
                </div>
                <div class="swatch-tile swatch-tile--low">
                  <span class="low-contrast-box"><ConfluenceMark size={36} fg="#6c736d" accent="#6c736d" /></span>
                  <span>{lang === 'pt' ? 'Sem contraste' : 'Low contrast'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SURFACE 2: SITE APPLICATION -->
    <section id="aplicacao" class="chapter chapter--ochre" data-chapter="ochre">
      <div class="chapter-inner">
        <div class="section-intro" data-reveal style="--reveal-i: 0">
          <h2 class="section-title">
            {lang === 'pt' ? 'Aplicação no site' : 'Site application'}
          </h2>
          <p class="body-copy">
            {#if lang === 'pt'}
              Prévia viva da barra superior e do rodapé reais do projeto sob o nome {brandName} em português, preservando os quatro destinos, a busca rápida e a troca de idioma em texto.
            {:else}
              Live simulation of the site TopNav and Footer under {brandName} in English, preserving all four destinations, quick search, and text language switch.
            {/if}
          </p>
        </div>

        <div data-ui class="site-sim" data-reveal style="--reveal-i: 1" aria-label={lang === 'pt' ? 'Simulação de cabeçalho e rodapé' : 'Header and footer simulation'}>
          <div class="site-sim__nav">
            <div class="site-sim__brand">
              <ConfluenceMark size={22} fg="#1d1f1c" accent="#1d5c3b" />
              <span class="site-sim__wordmark">{brandName}</span>
              <span class="site-sim__status">
                <span class="site-sim__dot" aria-hidden="true"></span>
                {lang === 'pt' ? 'Prévia' : 'Preview'}
              </span>
            </div>

            <div class="site-sim__links">
              {#each navItems as item}
                <span class="site-sim__link">{item}</span>
              {/each}
            </div>

            <div class="site-sim__actions">
              <span class="site-sim__pill">{lang === 'pt' ? 'Buscar · ⌘K' : 'Search · ⌘K'}</span>
              <span class="site-sim__pill">{lang === 'pt' ? 'Progresso' : 'Progress'}</span>
              <span class="site-sim__lang">
                <strong class:is-active-lang={lang === 'pt'}>PT</strong>
                <span aria-hidden="true">·</span>
                <strong class:is-active-lang={lang === 'en'}>EN</strong>
              </span>
            </div>
          </div>

          <div class="site-sim__body">
            <div class="site-sim__lead">
              <p class="site-sim__headline">
                {lang === 'pt'
                  ? 'Trilhas abertas de dados com pré-requisitos explícitos'
                  : 'Open data tracks with explicit prerequisites'}
              </p>
              <p class="site-sim__sub">
                {lang === 'pt'
                  ? 'Engenharia de Dados, Analytics e IA/ML organizados por módulos, notas ligadas e simulados.'
                  : 'Data Engineering, Analytics, and AI/ML organized by modules, linked notes, and exams.'}
              </p>
            </div>
            <div class="site-sim__tracks tabular-nums">
              <div class="site-sim__track-row">
                <span>Data Engineer</span>
                <span>6 {lang === 'pt' ? 'módulos' : 'modules'}</span>
              </div>
              <div class="site-sim__track-row">
                <span>Analytics Engineer</span>
                <span>5 {lang === 'pt' ? 'módulos' : 'modules'}</span>
              </div>
              <div class="site-sim__track-row">
                <span>AI / ML Engineer</span>
                <span>6 {lang === 'pt' ? 'módulos' : 'modules'}</span>
              </div>
            </div>
          </div>

          <div class="site-sim__footer">
            <div>
              <div class="site-sim__footer-brand">
                <ConfluenceMark size={18} fg="#1d1f1c" accent="#1d5c3b" />
                <span>{brandName}</span>
              </div>
              <p class="site-sim__footer-note">
                {lang === 'pt'
                  ? 'Conteúdo versionado no Git; correções são bem-vindas.'
                  : 'Git-versioned content; corrections are welcome.'}
              </p>
            </div>
            <div class="site-sim__footer-right">
              <div class="site-sim__footer-links">
                {#each footerItems as fitem}
                  <span>{fitem}</span>
                {/each}
              </div>
              <p class="site-sim__repo">github.com/{orgHandle}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SURFACE 3: DIGITAL KIT (4 data-ui previews >= 300x200px) -->
    <section id="kit-digital" class="chapter chapter--basalt" data-chapter="basalt">
      <div class="chapter-inner">
        <div class="section-intro" data-reveal style="--reveal-i: 0">
          <h2 class="section-title section-title--light">
            {lang === 'pt' ? 'Kit digital e superfícies' : 'Digital asset kit'}
          </h2>
          <p class="body-copy body-copy--light">
            {#if lang === 'pt'}
              Quatro superfícies digitais ligadas em tempo real ao alternador de nome e idioma: aba do navegador em 16px contra o favicon aposentado, avatar do GitHub, cartão social 1200 por 630 e cabeçalho de README.
            {:else}
              Four live digital surfaces synced to the name and language switcher: 16px browser tab against the retired favicon, GitHub org avatar, 1200 by 630 social card, and repository README banner.
            {/if}
          </p>
        </div>

        <!-- Kit Digital: two asymmetric spreads matching natural aspect ratios -->
        <div class="kit-spreads">
          <div class="kit-row kit-row--top">
            <!-- 3a. Browser Tab Simulation -->
            <div data-ui class="kit-card" data-reveal style="--reveal-i: 1">
              <div class="kit-card__meta">
                <span class="kit-card__title">{lang === 'pt' ? 'Aba do navegador (16px / 32px)' : 'Browser tab (16px / 32px)'}</span>
                <span class="kit-card__spec tabular-nums">favicon.svg</span>
              </div>

              <div class="browser-chrome">
                <div class="browser-tab browser-tab--active">
                  <ConfluenceMark size={16} fg="#eeecea" accent="#7fd4a0" bg="#183d29" radius="4px" />
                  <span class="browser-tab__title">{brandName} · {lang === 'pt' ? 'Trilhas' : 'Tracks'}</span>
                </div>
                <div class="browser-tab browser-tab--retired">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="16" height="16" aria-hidden="true">
                    <rect width="32" height="32" rx="7" fill="#0f172a" />
                    <path d="M7 10.5h4.2c3.1 0 4.8 1.9 4.8 5.5s-1.7 5.5-4.8 5.5H7V10.5Zm2.2 2v7h1.9c1.8 0 2.6-1.2 2.6-3.5s-.8-3.5-2.6-3.5H9.2Zm14.8 7.8c-.9.8-2 1.2-3.4 1.2-2.9 0-4.8-2.1-4.8-5.5s1.9-5.5 4.8-5.5c1.4 0 2.5.4 3.4 1.2l-1.2 1.6c-.6-.5-1.3-.8-2.1-.8-1.7 0-2.6 1.3-2.6 3.5s.9 3.5 2.6 3.5c.8 0 1.5-.3 2.1-.8l1.2 1.6Z" fill="#ffffff" />
                  </svg>
                  <span class="browser-tab__title">{lang === 'pt' ? 'Legado (#0f172a)' : 'Retired (#0f172a)'}</span>
                </div>
              </div>

              <div class="tab-compare">
                <div class="tab-compare__item">
                  <ConfluenceMark size={32} fg="#eeecea" accent="#7fd4a0" bg="#183d29" radius="6px" />
                  <div>
                    <p class="kit-note-strong">{lang === 'pt' ? 'Novo marco (32px e 16px)' : 'New mark (32px and 16px)'}</p>
                    <p class="kit-note">{lang === 'pt' ? 'Reconhecível sem letras.' : 'Legible without letters.'}</p>
                  </div>
                </div>
                <div class="tab-compare__item">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
                    <rect width="32" height="32" rx="7" fill="#0f172a" />
                    <path d="M7 10.5h4.2c3.1 0 4.8 1.9 4.8 5.5s-1.7 5.5-4.8 5.5H7V10.5Zm2.2 2v7h1.9c1.8 0 2.6-1.2 2.6-3.5s-.8-3.5-2.6-3.5H9.2Zm14.8 7.8c-.9.8-2 1.2-3.4 1.2-2.9 0-4.8-2.1-4.8-5.5s1.9-5.5 4.8-5.5c1.4 0 2.5.4 3.4 1.2l-1.2 1.6c-.6-.5-1.3-.8-2.1-.8-1.7 0-2.6 1.3-2.6 3.5s.9 3.5 2.6 3.5c.8 0 1.5-.3 2.1-.8l1.2 1.6Z" fill="#ffffff" />
                  </svg>
                  <div>
                    <p class="kit-note-strong">{lang === 'pt' ? 'Ícone DC aposentado' : 'Retired DC icon'}</p>
                    <p class="kit-note">{lang === 'pt' ? 'Preso ao nome antigo.' : 'Tied to old initials.'}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- 3c. OG / Social Card (1200x630) -->
            <div data-ui class="kit-card" data-reveal style="--reveal-i: 2">
              <div class="kit-card__meta">
                <span class="kit-card__title">{lang === 'pt' ? 'Cartão social Open Graph' : 'Open Graph social card'}</span>
                <span class="kit-card__spec tabular-nums">1200 × 630</span>
              </div>

              <div class="og-card">
                <div class="og-card__top">
                  <div class="og-card__brand">
                    <ConfluenceMark size={30} fg="#eeecea" accent="#7fd4a0" />
                    <span>{brandName}</span>
                  </div>
                  <span class="og-card__domain">{domain}</span>
                </div>
                <p class="og-card__headline">
                  {lang === 'pt'
                    ? 'Trilhas e notas abertas para dados.'
                    : 'Open data tracks and atomic notes.'}
                </p>
                <div class="og-card__foot tabular-nums">
                  <span>Data Engineer · Analytics Engineer · AI / ML</span>
                  <span>{lang === 'pt' ? 'PT-BR / EN · Aberto' : 'EN / PT-BR · Open'}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="kit-row kit-row--bottom">
            <!-- 3b. GitHub Org Avatar -->
            <div data-ui class="kit-card" data-reveal style="--reveal-i: 1">
              <div class="kit-card__meta">
                <span class="kit-card__title">{lang === 'pt' ? 'Avatar da organização GitHub' : 'GitHub organization avatar'}</span>
                <span class="kit-card__spec">@{orgHandle}</span>
              </div>

              <div class="avatar-row">
                <div class="avatar-sample">
                  <ConfluenceMark size={88} fg="#eeecea" accent="#7fd4a0" bg="#183d29" radius="6px" />
                  <span class="kit-note">{lang === 'pt' ? 'Corte quadrado (perfil)' : 'Square crop (org page)'}</span>
                </div>
                <div class="avatar-sample">
                  <ConfluenceMark size={88} fg="#1d1f1c" accent="#1d5c3b" bg="#eeecea" radius="50%" />
                  <span class="kit-note">{lang === 'pt' ? 'Corte circular (comentários)' : 'Circular crop (threads)'}</span>
                </div>
              </div>
            </div>

            <!-- 3d. GitHub README Banner -->
            <div data-ui class="kit-card" data-reveal style="--reveal-i: 2">
              <div class="kit-card__meta">
                <span class="kit-card__title">{lang === 'pt' ? 'Cabeçalho do README.md' : 'GitHub README banner'}</span>
                <span class="kit-card__spec">github.com/{orgHandle}</span>
              </div>

              <div class="readme-banner">
                <div class="readme-banner__left">
                  <ConfluenceMark size={52} fg="#1d1f1c" accent="#1d5c3b" />
                  <div>
                    <p class="readme-banner__title">{brandName}</p>
                    <p class="readme-banner__desc">
                      {lang === 'pt'
                        ? 'Currículo técnico aberto com grafo de pré-requisitos e notas versionadas.'
                        : 'Open technical curriculum with prerequisite graph and versioned notes.'}
                    </p>
                  </div>
                </div>
                <div class="readme-banner__meta tabular-nums">
                  <span>{domain}</span>
                  <span>MIT · Astro · Svelte</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SURFACE 4: VISUAL SYSTEM & PREREQUISITE GRAPH -->
    <section id="sistema-visual" class="chapter chapter--bone" data-chapter="bone">
      <div class="chapter-inner">
        <div class="section-intro" data-reveal style="--reveal-i: 0">
          <h2 class="section-title">
            {lang === 'pt' ? 'Sistema visual e grafo' : 'Visual system and graph'}
          </h2>
          <p class="body-copy">
            {#if lang === 'pt'}
              Oito tokens de cor testados contra WCAG AA/AAA, cinco degraus tipográficos em Barlow Condensed e Barlow com algarismos tabulares, e o mesmo ângulo de confluência de 45 graus aplicado ao grafo de pré-requisitos.
            {:else}
              Eight color tokens verified for WCAG AA/AAA contrast, a five-step Barlow Condensed and Barlow scale with tabular figures, and the same 45-degree confluence geometry applied to the prerequisite graph.
            {/if}
          </p>
        </div>

        <div class="system-grid">
          <div class="type-specimen" data-reveal style="--reveal-i: 1">
            {#each typeSteps as tstep}
              <div class="type-row">
                <p class="type-sample type-sample--{tstep.step.toLowerCase()}">{tstep.sample}</p>
                <div class="type-row__meta tabular-nums">
                  <strong>{tstep.step}</strong>
                  <span>{tstep.family} · {tstep.spec}</span>
                </div>
              </div>
            {/each}
          </div>

          <div class="palette-wrap" data-reveal style="--reveal-i: 2">
            <table class="data-table tabular-nums">
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Hex</th>
                  <th>{lang === 'pt' ? 'Papel' : 'Role'}</th>
                  <th>{lang === 'pt' ? 'Contraste' : 'Contrast'}</th>
                </tr>
              </thead>
              <tbody>
                {#each paletteRows as row}
                  <tr>
                    <td>
                      <span class="swatch-cell">
                        <span class="swatch-square" style:background-color={row.hex} aria-hidden="true"></span>
                        <span>{row.token}</span>
                      </span>
                    </td>
                    <td>{row.hex}</td>
                    <td>{row.role}</td>
                    <td>{row.ratio}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Prerequisite Graph Philosophy under Linhagem -->
        <div class="graph-spread" data-reveal style="--reveal-i: 3">
          <div class="graph-spread__copy">
            <p class="lead-text">
              {lang === 'pt'
                ? 'Grafo de linhagem curricular'
                : 'Curriculum lineage graph'}
            </p>
            <p class="body-copy">
              {#if lang === 'pt'}
                Sob {brandName}, o mapa de pré-requisitos abandona redes de nós caóticas e adota três trilhos horizontais com derivações de 45 graus ligando módulos às notas atômicas compartilhadas e aos exames finais.
              {:else}
                Under {brandName}, the prerequisite map replaces chaotic node clouds with three horizontal rails and 45-degree junctions linking modules into shared atomic notes and final exams.
              {/if}
            </p>
          </div>

          <div class="graph-plate">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 230" class="lineage-svg" role="img" aria-label={lang === 'pt' ? 'Esquema de linhagem de três trilhas convergindo para notas e exames' : 'Schematic of three curriculum rails converging into notes and exams'}>
              <!-- Rails -->
              <path d="M 32 48 H 360 L 408 96 H 712" fill="none" stroke="#857f76" stroke-width="2" />
              <path d="M 32 115 H 712" fill="none" stroke="#183d29" stroke-width="2.75" />
              <path d="M 32 182 H 320 L 387 115" fill="none" stroke="#857f76" stroke-width="2" />
              <path d="M 408 182 H 712" fill="none" stroke="#857f76" stroke-width="2" />

              <!-- Track labels -->
              <text x="32" y="30" fill="#1d1f1c" font-family="Barlow, sans-serif" font-size="14" font-weight="600">Data Engineer</text>
              <text x="32" y="98" fill="#183d29" font-family="Barlow, sans-serif" font-size="14" font-weight="600">Analytics Engineer</text>
              <text x="32" y="164" fill="#1d1f1c" font-family="Barlow, sans-serif" font-size="14" font-weight="600">AI / ML Engineer</text>

              <!-- Nodes -->
              <circle cx="150" cy="48" r="5" fill="#eeecea" stroke="#1d1f1c" stroke-width="2" />
              <circle cx="270" cy="48" r="5" fill="#eeecea" stroke="#1d1f1c" stroke-width="2" />

              <circle cx="150" cy="115" r="5" fill="#eeecea" stroke="#183d29" stroke-width="2.5" />
              <circle cx="270" cy="115" r="5" fill="#eeecea" stroke="#183d29" stroke-width="2.5" />
              <circle cx="387" cy="115" r="8" fill="#183d29" />
              <circle cx="535" cy="115" r="5" fill="#eeecea" stroke="#183d29" stroke-width="2.5" />
              <circle cx="660" cy="115" r="6" fill="#1d5c3b" />

              <circle cx="150" cy="182" r="5" fill="#eeecea" stroke="#1d1f1c" stroke-width="2" />
              <circle cx="535" cy="182" r="5" fill="#eeecea" stroke="#1d1f1c" stroke-width="2" />

              <!-- Callout annotations >= 13px -->
              <text x="366" y="142" fill="#183d29" font-family="Barlow, sans-serif" font-size="13" font-weight="600">Dimensional Modeling</text>
              <text x="598" y="96" fill="#1d1f1c" font-family="Barlow, sans-serif" font-size="13" font-weight="500">AWS / GCP / DP-700</text>
            </svg>
          </div>
        </div>
      </div>
    </section>

    <!-- SURFACE 5: VOICE, POSITIONING & NAMING -->
    <section id="voz" class="chapter chapter--stone" data-chapter="stone">
      <div class="chapter-inner spread">
        <div class="spread__left" data-reveal style="--reveal-i: 0">
          <h2 class="section-title">
            {lang === 'pt' ? 'Voz, nome e domínio' : 'Voice, naming and domain'}
          </h2>
          <p class="body-copy">
            {#if lang === 'pt'}
              Português como língua de origem, inglês em paralelo com o mesmo rigor técnico. Cada página informa o nível, o que exige antes e como comprovar o aprendizado, sem promessas de bootcamp nem linguagem promocional.
            {:else}
              Portuguese as the origin language, English in parallel with equal technical rigor. Every page states its level, prerequisites, and proof artifact, with zero bootcamp hype or promotional phrasing.
            {/if}
          </p>

          <div class="domain-block" data-reveal style="--reveal-i: 1">
            <p class="lead-text">
              {lang === 'pt' ? 'Verificação técnica RDAP (2026-12-02)' : 'Technical RDAP check (2026-12-02)'}
            </p>
            <table class="data-table tabular-nums">
              <thead>
                <tr>
                  <th>{lang === 'pt' ? 'Endereço' : 'Handle / Domain'}</th>
                  <th>{lang === 'pt' ? 'Uso' : 'Purpose'}</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {#each domainRows as item}
                  <tr>
                    <td>{item.target}</td>
                    <td>{item.kind}</td>
                    <td>{item.status}</td>
                  </tr>
                {/each}
              </tbody>
            </table>
            <p class="caveat-copy">
              {#if lang === 'pt'}
                Nota jurídica: a consulta RDAP 404 comprova apenas disponibilidade técnica de registro; pesquisa prévia de marca nominativa no INPI é obrigatória antes do registro definitivo.
              {:else}
                Legal caveat: an RDAP 404 response checks technical registry availability only; formal trademark and INPI clearance is required before domain registration.
              {/if}
            </p>
          </div>
        </div>

        <div class="spread__right" data-reveal style="--reveal-i: 2">
          <p class="lead-text">
            {lang === 'pt' ? 'Contraste editorial: antes e depois' : 'Editorial contrast: before and after'}
          </p>
          <table class="data-table">
            <thead>
              <tr>
                <th>{lang === 'pt' ? 'Superfície' : 'Context'}</th>
                <th>{lang === 'pt' ? 'Antes (clichê)' : 'Before (cliché)'}</th>
                <th>{lang === 'pt' ? `Depois (${brandName})` : `After (${brandName})`}</th>
              </tr>
            </thead>
            <tbody>
              {#each voiceRows as row}
                <tr>
                  <td><strong>{row.context}</strong></td>
                  <td>{row.before}</td>
                  <td>{row.after}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- SURFACE 6: PROPOSED DESIGN.MD AMENDMENT -->
    <section id="emenda" class="chapter chapter--forest" data-chapter="forest">
      <div class="chapter-inner">
        <div class="section-intro" data-reveal style="--reveal-i: 0">
          <h2 class="section-title section-title--light">
            {lang === 'pt' ? 'Emenda proposta ao DESIGN.md' : 'Proposed DESIGN.md amendment'}
          </h2>
          <p class="body-copy body-copy--light">
            {#if lang === 'pt'}
              Bloco pronto para substituir a seção de tokens e marca no contrato DESIGN.md caso a variante D ({brandName}) seja escolhida como direção oficial.
            {:else}
              Drop-in amendment ready to replace the brand and token section of DESIGN.md if Variant D ({brandName}) is selected as the official direction.
            {/if}
          </p>
        </div>

        <div class="code-panel" data-reveal style="--reveal-i: 1">
          <pre><code>## Marca (Proposta Variante D - {brandName})

- **Nome e domínio:** {brandName} ({domain}, github.com/{orgHandle})
- **Símbolo:** Confluência direcionada a 45 graus (grade 32x32, traço 2.75, nó terminal único).
- **Respiro mínimo:** 1x diâmetro do nó em todos os lados; tamanho mínimo digital 16px.
- **Voz:** Português primeiro, inglês paralelo; declara pré-requisitos, contagem e formato local sem login.

### Paleta e capítulos de cor

| Token | Hex | Contraste base | Uso |
| --- | --- | --- | --- |
| `--bg` | `#eeecea` | 14.09:1 com `#1d1f1c` | Fundo principal osso mineral |
| `--surface` | `#e4e1dd` | 12.74:1 com `#1d1f1c` | Capítulo pedra clara |
| `--field-ochre` | `#cdc3b6` | 9.55:1 com `#1d1f1c` | Capítulo ocre mineral |
| `--ink` | `#1d1f1c` | 14.09:1 | Texto principal e títulos |
| `--ink-secondary` | `#52504c` | 6.83:1 | Metadados e legendas |
| `--accent-forest` | `#183d29` | 10.25:1 com `#eeecea` | Capítulo verde floresta e símbolo |
| `--accent-action` | `#1d5c3b` | 7.94:1 com `#ffffff` | Ação primária e nó ativo |
| `--field-basalt` | `#171917` | 15.00:1 com `#eeecea` | Capítulo escuro e rodapé |

### Tipografia (Google Fonts)

- **Display:** `Barlow Condensed` (700), tracking `-0.02em`, leading `0.94`.
- **Texto e UI:** `Barlow` (400, 500, 600), `tabular-nums` para números alinhados.
- **Escala:** Display `clamp(42px, 6.2vw, 88px)` | Head `clamp(32px, 3.6vw, 52px)` | Lead `22px` | Body `17px` | Small `14px`.</code></pre>
        </div>
      </div>
    </section>
  </main>

  <!-- FOOTER: Invitation over a cropped name -->
  <footer class="close-footer" data-chapter="basalt">
    <div class="chapter-inner close-footer__top" data-reveal style="--reveal-i: 0">
      <div class="close-footer__invite">
        <p class="close-footer__headline">
          {lang === 'pt' ? `Estude em fluxo aberto com ${brandName}` : `Study in open lineage with ${brandName}`}
        </p>
        <a href="#topo" class="cta-btn cta-btn--light">
          {lang === 'pt' ? 'Voltar ao topo do sistema' : 'Return to system top'}
        </a>
      </div>

      <nav class="close-footer__links" aria-label={lang === 'pt' ? 'Links do projeto' : 'Project links'}>
        <a href="#identidade">{lang === 'pt' ? 'Identidade' : 'Identity'}</a>
        <a href="#aplicacao">{lang === 'pt' ? 'Interface' : 'Interface'}</a>
        <a href="#kit-digital">{lang === 'pt' ? 'Kit digital' : 'Digital kit'}</a>
        <a href="#sistema-visual">{lang === 'pt' ? 'Sistema visual' : 'Visual system'}</a>
        <a href="#emenda">DESIGN.md</a>
      </nav>
    </div>

    <div class="chapter-inner close-footer__legal tabular-nums">
      <span>{domain} · MIT License</span>
      <span>RDAP 404 (2026-12-02) · {lang === 'pt' ? 'Requer consulta INPI' : 'INPI clearance required'}</span>
    </div>

    <div class="close-footer__monument" aria-hidden="true">
      <span>{brandName}</span>
    </div>
  </footer>
</div>

<style>
  .variant-d {
    --d-bone: #eeecea;
    --d-stone: #e4e1dd;
    --d-ochre: #cdc3b6;
    --d-ink: #1d1f1c;
    --d-muted: #52504c;
    --d-muted-ochre: #4a4844;
    --d-forest: #183d29;
    --d-action: #1d5c3b;
    --d-basalt: #171917;
    --d-mint: #7fd4a0;
    --d-mist: #cbe0d2;
    --d-font-display: 'Barlow Condensed', 'Barlow', sans-serif;
    --d-font-body: 'Barlow', sans-serif;
    --d-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
    --d-ease-expo: cubic-bezier(0.16, 1, 0.3, 1);
    --d-margin: clamp(1.25rem, 4.5vw, 4rem);
    --d-radius: 2px;
    --fs-small: 0.875rem;
    --fs-body: 1.0625rem;
    --fs-lead: 1.375rem;
    --fs-head: clamp(2rem, 3.6vw, 3.25rem);
    --fs-display: clamp(2.65rem, 6.2vw, 5.5rem);

    background-color: var(--d-bone);
    color: var(--d-ink);
    font-family: var(--d-font-body);
    font-size: var(--fs-body);
    line-height: 1.55;
    padding-bottom: 0;
    overflow-x: clip;
  }

  .variant-d *,
  .variant-d *::before,
  .variant-d *::after {
    box-sizing: border-box;
  }

  .chapter-inner {
    width: 100%;
    max-width: 82rem;
    margin-inline: auto;
    padding-inline: var(--d-margin);
  }

  .tabular-nums {
    font-variant-numeric: tabular-nums;
    font-feature-settings: 'tnum' 1;
  }

  /* Static chapter bar with 300ms colour transition */
  .chapter-bar {
    position: relative;
    z-index: 20;
    background-color: var(--d-bone);
    color: var(--d-ink);
    transition: background-color 300ms ease, color 300ms ease;
  }

  .chapter-bar--forest {
    background-color: var(--d-forest);
    color: var(--d-bone);
  }

  .chapter-bar--stone {
    background-color: var(--d-stone);
    color: var(--d-ink);
  }

  .chapter-bar--ochre {
    background-color: var(--d-ochre);
    color: var(--d-ink);
  }

  .chapter-bar--basalt {
    background-color: var(--d-basalt);
    color: var(--d-bone);
  }

  .chapter-bar__inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
    padding-block: 0.875rem;
  }

  .brand-lockup {
    display: inline-flex;
    align-items: center;
    gap: 0.625rem;
    min-height: 2.75rem;
    color: inherit;
    text-decoration: none;
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-lead);
    letter-spacing: -0.015em;
    line-height: 1;
  }

  .live-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  .control-group {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  .ctrl-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    min-width: 2.75rem;
    padding-inline: 0.9375rem;
    border: 0;
    border-radius: var(--d-radius);
    background-color: color-mix(in oklab, currentColor 11%, transparent);
    color: inherit;
    font-family: var(--d-font-body);
    font-size: var(--fs-body);
    font-weight: 500;
    line-height: 1.2;
    cursor: pointer;
    transition: background-color 180ms ease, color 180ms ease, transform 140ms var(--d-ease-out);
  }

  .ctrl-btn:active {
    transform: scale(0.97);
  }

  .ctrl-btn.is-selected {
    background-color: var(--d-action);
    color: #ffffff;
  }

  .chapter-bar--forest .ctrl-btn.is-selected,
  .chapter-bar--basalt .ctrl-btn.is-selected {
    background-color: var(--d-bone);
    color: var(--d-ink);
  }

  /* Hero: Headline across two fields + Sentence as layout */
  .hero__upper {
    background-color: var(--d-bone);
    color: var(--d-ink);
    padding-block: clamp(3rem, 7.5vw, 6.5rem) clamp(2.5rem, 5.5vw, 4.75rem);
  }

  .hero__title {
    margin: 0;
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-display);
    line-height: 0.94;
    letter-spacing: -0.02em;
    color: var(--d-ink);
  }

  @media (prefers-reduced-motion: no-preference) {
    .hero__title {
      animation: hero-settle 420ms var(--d-ease-expo) both;
    }
  }

  @keyframes hero-settle {
    from {
      opacity: 0.88;
      transform: translateY(12px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  .hero__line {
    display: block;
  }

  .hero__line--slot {
    display: flex;
    flex-wrap: nowrap;
    align-items: baseline;
    gap: 0.22em;
    margin-top: 0.08em;
  }

  .hero__inline-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.32em;
    height: 0.84em;
    padding-inline: 0.14em;
    border-radius: var(--d-radius);
    background-color: var(--d-forest);
    vertical-align: -0.05em;
    flex-shrink: 0;
  }

  .hero__inline-mark :global(svg) {
    width: 0.72em;
    height: 0.72em;
  }

  .hero__lower {
    background-color: var(--d-forest);
    color: var(--d-bone);
    padding-block: clamp(2.5rem, 6vw, 5.25rem);
  }

  .hero__lower-grid {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    gap: clamp(1.75rem, 4vw, 3.5rem);
    align-items: end;
  }

  .lead-text {
    margin: 0;
    font-size: var(--fs-lead);
    font-weight: 500;
    line-height: 1.38;
    max-width: 52ch;
    color: var(--d-ink);
  }

  .lead-text--light {
    color: var(--d-bone);
  }

  .hero__domain {
    margin: 1rem 0 0;
    font-size: var(--fs-small);
    font-weight: 500;
    color: var(--d-mist);
  }

  .hero__metrics {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 1.5rem;
    width: 100%;
  }

  .fact-grid {
    margin: 0;
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    width: 100%;
  }

  .fact-item dd {
    margin: 0;
    font-family: var(--d-font-display);
    font-size: var(--fs-lead);
    font-weight: 700;
    line-height: 1;
    color: var(--d-bone);
  }

  .fact-item dt {
    margin-top: 0.25rem;
    font-size: var(--fs-small);
    color: var(--d-mist);
    font-weight: 500;
  }

  .cta-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    padding-inline: 1.375rem;
    border: 0;
    border-radius: var(--d-radius);
    background-color: var(--d-bone);
    color: var(--d-forest);
    font-weight: 600;
    font-size: var(--fs-body);
    text-decoration: none;
    transition: background-color 180ms ease, color 180ms ease, transform 140ms var(--d-ease-out);
  }

  .cta-btn:active {
    transform: scale(0.97);
  }

  @media (hover: hover) and (pointer: fine) {
    .cta-btn:hover {
      background-color: #ffffff;
    }
    .ctrl-btn:hover {
      background-color: color-mix(in oklab, currentColor 18%, transparent);
    }
    .ctrl-btn.is-selected:hover {
      background-color: #16482e;
    }
  }

  /* Chapters */
  .chapter {
    padding-block: clamp(4rem, 7vw, 7rem);
  }

  .chapter--bone {
    background-color: var(--d-bone);
    color: var(--d-ink);
  }

  .chapter--stone {
    background-color: var(--d-stone);
    color: var(--d-ink);
  }

  .chapter--ochre {
    background-color: var(--d-ochre);
    color: var(--d-ink);
  }

  .chapter--basalt {
    background-color: var(--d-basalt);
    color: var(--d-bone);
  }

  .chapter--forest {
    background-color: var(--d-forest);
    color: var(--d-bone);
  }

  .section-title {
    margin: 0 0 1rem;
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-head);
    line-height: 0.96;
    letter-spacing: -0.02em;
    color: var(--d-ink);
  }

  .section-title--light {
    color: var(--d-bone);
  }

  .body-copy {
    margin: 0 0 1rem;
    max-width: 58ch;
    color: var(--d-ink);
  }

  .body-copy--light {
    color: var(--d-bone);
  }

  .section-intro {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: 1rem clamp(2rem, 4.5vw, 4rem);
    align-items: baseline;
    margin-bottom: clamp(2rem, 4vw, 3rem);
  }

  .section-intro .body-copy {
    margin: 0;
    max-width: none;
  }

  /* Asymmetric 5/7 spread */
  .spread {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    gap: clamp(2rem, 4.5vw, 4rem);
    align-items: start;
  }

  .spread__left,
  .spread__right,
  .hero__statement,
  .hero__metrics,
  .system-grid > *,
  .graph-spread > * {
    min-width: 0;
  }

  .polarity-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 1.5rem;
  }

  .chip-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    padding-inline: 0.9375rem;
    border: 0;
    border-radius: var(--d-radius);
    background-color: var(--d-bone);
    color: var(--d-ink);
    font-family: var(--d-font-body);
    font-size: var(--fs-small);
    font-weight: 500;
    cursor: pointer;
    transition: background-color 180ms ease, color 180ms ease, transform 140ms var(--d-ease-out);
  }

  .chip-btn.is-selected {
    background-color: var(--d-action);
    color: #ffffff;
  }

  .chip-btn--action {
    background-color: var(--d-ochre);
    color: var(--d-ink);
    font-weight: 600;
  }

  .chip-btn:active {
    transform: scale(0.97);
  }

  /* Surface 1: Lockup, scale proof, Do vs Don't */
  .lockup-stage {
    padding: clamp(1.75rem, 3.5vw, 2.75rem);
    border-radius: var(--d-radius);
    transition: background-color 260ms ease, color 260ms ease;
  }

  .lockup-stage__pair {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1.125rem;
  }

  .lockup-stage__wordmark {
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-head);
    line-height: 0.96;
    letter-spacing: -0.02em;
  }

  .lockup-stage__meta {
    margin: 1.25rem 0 0;
    font-size: var(--fs-small);
    font-weight: 500;
  }

  .scale-proof {
    margin-top: 1.5rem;
    padding: 1.25rem 1.5rem;
    background-color: var(--d-bone);
    border-radius: var(--d-radius);
  }

  .proof-pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.25rem;
    margin-top: 1.5rem;
  }

  .proof-block {
    padding: 1.25rem;
    background-color: var(--d-bone);
    border-radius: var(--d-radius);
  }

  .proof-title {
    margin: 0 0 1rem;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--d-ink);
  }

  .proof-samples {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.75rem;
  }

  .swatch-tile {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    padding: 0.875rem 0.5rem;
    border-radius: var(--d-radius);
    font-size: var(--fs-small);
    font-weight: 500;
  }

  .swatch-tile--light {
    background-color: var(--d-stone);
    color: var(--d-ink);
  }

  .swatch-tile--forest {
    background-color: var(--d-forest);
    color: var(--d-bone);
  }

  .swatch-tile--mono {
    background-color: #ffffff;
    color: var(--d-ink);
  }

  .swatch-tile--bad {
    background-color: var(--d-stone);
    color: var(--d-ink);
  }

  .swatch-tile--low {
    background-color: var(--d-stone);
    color: var(--d-ink);
  }

  .low-contrast-box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.15rem;
    background-color: #7d857e;
    border-radius: var(--d-radius);
  }

  .bad-squish {
    transform: scaleX(1.42) scaleY(0.72);
  }

  .bad-rotate {
    transform: rotate(90deg);
  }

  /* Surface 2: Site simulation [data-ui] */
  .site-sim[data-ui] {
    background-color: var(--d-bone);
    color: var(--d-ink);
    border: 1px solid #b5aea4;
    border-radius: 4px;
    overflow: hidden;
  }

  .site-sim__nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1rem 1.5rem;
    padding: 1rem 1.5rem;
  }

  .site-sim__brand {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .site-sim__wordmark {
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-lead);
    line-height: 1;
    color: var(--d-ink);
  }

  .site-sim__status {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: var(--fs-small);
    color: var(--d-muted);
    margin-left: 0.35rem;
  }

  .site-sim__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: var(--d-action);
  }

  .site-sim__links {
    display: flex;
    flex-wrap: wrap;
    gap: 1.25rem;
    font-size: var(--fs-small);
    color: var(--d-muted);
  }

  .site-sim__actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    font-size: var(--fs-small);
  }

  .site-sim__pill {
    padding: 0.25rem 0.625rem;
    background-color: var(--d-stone);
    border-radius: 2px;
    color: var(--d-ink);
  }

  .site-sim__lang {
    display: inline-flex;
    gap: 0.35rem;
    color: var(--d-muted);
  }

  .site-sim__lang strong {
    font-weight: 400;
  }

  .site-sim__lang strong.is-active-lang {
    font-weight: 700;
    color: var(--d-ink);
  }

  .site-sim__body {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    gap: 1.5rem;
    padding: 1.75rem 1.5rem;
    background-color: var(--d-stone);
  }

  .site-sim__headline {
    margin: 0 0 0.5rem;
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-lead);
    line-height: 1.05;
    color: var(--d-ink);
  }

  .site-sim__sub {
    margin: 0;
    max-width: 48ch;
    font-size: var(--fs-body);
    color: var(--d-ink);
  }

  .site-sim__tracks {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }

  .site-sim__track-row {
    display: flex;
    justify-content: space-between;
    padding: 0.625rem 0.875rem;
    background-color: var(--d-bone);
    border-radius: 2px;
    font-size: var(--fs-small);
    font-weight: 500;
  }

  .site-sim__footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 1rem 2rem;
    padding: 1.25rem 1.5rem;
    background-color: var(--d-bone);
  }

  .site-sim__footer-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-lead);
  }

  .site-sim__footer-note {
    margin: 0.35rem 0 0;
    font-size: var(--fs-small);
    color: var(--d-muted);
  }

  .site-sim__footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem 1.25rem;
    font-size: var(--fs-small);
    color: var(--d-ink);
  }

  .site-sim__repo {
    margin: 0.35rem 0 0;
    font-size: var(--fs-small);
    color: var(--d-muted);
  }

  /* Surface 3: Digital Kit [data-ui] */
  .kit-spreads {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .kit-row {
    display: grid;
    gap: 1.5rem;
  }

  .kit-row--top {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  }

  .kit-row--bottom {
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  }

  .kit-card[data-ui] {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
    min-width: 0;
    min-height: 230px;
    padding: 1.5rem;
    background-color: #202320;
    color: var(--d-bone);
    border: 1px solid #353a35;
    border-radius: 4px;
  }

  .kit-card__meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: var(--fs-small);
  }

  .kit-card__title {
    font-weight: 600;
    color: var(--d-bone);
  }

  .kit-card__spec {
    font-size: var(--fs-small);
    color: #b9b5ae;
  }

  .browser-chrome {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.5rem;
    padding: 0.5rem;
    background-color: #121412;
    border-radius: 4px;
  }

  .browser-tab {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.625rem 0.75rem;
    border-radius: 4px;
    font-size: var(--fs-small);
    min-width: 0;
  }

  .browser-tab--active {
    background-color: #2c302c;
    color: #ffffff;
  }

  .browser-tab--retired {
    background-color: #191b19;
    color: #b9b5ae;
  }

  .browser-tab__title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .tab-compare {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .tab-compare__item {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .kit-note-strong {
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--d-bone);
  }

  .kit-note {
    margin: 0.125rem 0 0;
    font-size: var(--fs-small);
    color: #b9b5ae;
  }

  .avatar-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .avatar-sample {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.625rem;
    padding: 1rem;
    background-color: #151715;
    border-radius: 4px;
  }

  .og-card {
    aspect-ratio: 1200 / 630;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 1.25rem 1.5rem;
    background-color: var(--d-forest);
    color: var(--d-bone);
    border-radius: 4px;
  }

  .og-card__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .og-card__brand {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-lead);
    line-height: 1;
  }

  .og-card__domain {
    font-size: var(--fs-small);
    color: var(--d-mist);
  }

  .og-card__headline {
    margin: 0;
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-lead);
    line-height: 1.08;
    max-width: 26ch;
  }

  .og-card__foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: var(--fs-small);
    color: var(--d-mist);
  }

  .readme-banner {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
    padding: 1.5rem;
    background-color: var(--d-bone);
    color: var(--d-ink);
    border-radius: 4px;
  }

  .readme-banner__left {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
  }

  .readme-banner__title {
    margin: 0;
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-lead);
    line-height: 1;
  }

  .readme-banner__desc {
    margin: 0.375rem 0 0;
    font-size: var(--fs-body);
    color: var(--d-ink);
    max-width: 42ch;
  }

  .readme-banner__meta {
    display: flex;
    justify-content: space-between;
    font-size: var(--fs-small);
    font-weight: 500;
    color: var(--d-muted);
  }

  /* Surface 4: Visual System & Graph */
  .system-grid {
    display: grid;
    grid-template-columns: minmax(0, 6fr) minmax(0, 6fr);
    gap: clamp(2rem, 4vw, 3.5rem);
    align-items: start;
  }

  .palette-wrap {
    min-width: 0;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--fs-small);
    text-align: left;
  }

  .data-table th {
    padding: 0.75rem 0.625rem;
    font-weight: 600;
    color: inherit;
    border-bottom: 2px solid currentColor;
  }

  .data-table td {
    padding: 0.75rem 0.625rem;
    vertical-align: top;
    border-bottom: 1px solid color-mix(in oklab, currentColor 20%, transparent);
  }

  .swatch-cell {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }

  .swatch-square {
    width: 1rem;
    height: 1rem;
    border-radius: var(--d-radius);
    flex-shrink: 0;
  }

  .type-specimen {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  .type-row {
    padding: 1rem 1.25rem;
    background-color: var(--d-stone);
    border-radius: var(--d-radius);
  }

  .type-row__meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;
    font-size: var(--fs-small);
    color: var(--d-muted);
    margin-top: 0.5rem;
  }

  .type-row__meta strong {
    color: var(--d-ink);
  }

  .type-sample {
    margin: 0;
    color: var(--d-ink);
  }

  .type-sample--display {
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-head);
    line-height: 0.96;
  }

  .type-sample--head {
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-head);
    line-height: 0.98;
  }

  .type-sample--lead {
    font-size: var(--fs-lead);
    font-weight: 500;
    line-height: 1.38;
  }

  .type-sample--body {
    font-size: var(--fs-body);
    line-height: 1.55;
  }

  .type-sample--small {
    font-size: var(--fs-small);
    font-weight: 500;
    line-height: 1.4;
  }

  .graph-spread {
    display: grid;
    grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
    gap: clamp(1.5rem, 3.5vw, 3rem);
    align-items: center;
    margin-top: clamp(2.5rem, 5vw, 4rem);
    padding: clamp(1.5rem, 3vw, 2.5rem);
    background-color: var(--d-stone);
    border-radius: var(--d-radius);
  }

  .graph-spread__copy .lead-text {
    margin-bottom: 0.75rem;
  }

  .lineage-svg {
    display: block;
    width: 100%;
    height: auto;
    background-color: var(--d-bone);
    border-radius: var(--d-radius);
  }

  /* Surface 5: Voice & Naming */
  .domain-block {
    margin-top: 1.75rem;
  }

  .domain-block .lead-text {
    margin-bottom: 0.75rem;
  }

  .caveat-copy {
    margin: 0.875rem 0 0;
    font-size: var(--fs-small);
    color: var(--d-ink);
    max-width: 56ch;
  }

  .spread__right .lead-text {
    margin-bottom: 1rem;
  }

  /* Surface 6: Code Amendment */
  .code-panel {
    background-color: var(--d-basalt);
    color: var(--d-bone);
    border-radius: var(--d-radius);
    padding: clamp(1.25rem, 3vw, 2rem);
    overflow-x: auto;
  }

  .code-panel pre {
    margin: 0;
    font-size: var(--fs-small);
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
  }

  /* Footer: Invitation over cropped name */
  .close-footer {
    background-color: var(--d-basalt);
    color: var(--d-bone);
    padding-top: clamp(3.5rem, 6vw, 5.5rem);
    overflow: hidden;
  }

  .close-footer__top {
    display: grid;
    grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
    gap: 2rem;
    align-items: start;
  }

  .close-footer__headline {
    margin: 0 0 1.5rem;
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: var(--fs-head);
    line-height: 0.96;
    max-width: 18ch;
  }

  .cta-btn--light {
    background-color: var(--d-bone);
    color: var(--d-basalt);
  }

  .close-footer__links {
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
    align-items: flex-end;
    justify-self: end;
    text-align: right;
  }

  .close-footer__links a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    color: var(--d-bone);
    text-decoration: underline;
    text-decoration-color: var(--d-mint);
    text-underline-offset: 0.25em;
    font-size: var(--fs-body);
    font-weight: 500;
  }

  .close-footer__legal {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.75rem 1.5rem;
    margin-top: clamp(2.5rem, 5vw, 4rem);
    font-size: var(--fs-small);
    color: #b9b5ae;
  }

  .close-footer__monument {
    margin-top: 1.5rem;
    padding-inline: var(--d-margin);
    font-family: var(--d-font-display);
    font-weight: 700;
    font-size: clamp(5.5rem, 22vw, 18rem);
    line-height: 0.82;
    letter-spacing: -0.03em;
    white-space: nowrap;
    color: var(--d-bone);
    transform: translateY(22%);
    user-select: none;
  }

  /* Reveal motion layer (non-blocking if JS off, 60-90ms stagger) */
  @media (prefers-reduced-motion: no-preference) {
    .variant-d:global(.js-motion) [data-reveal] {
      opacity: 0;
      transform: translateY(20px);
      transition:
        opacity 680ms var(--d-ease-expo) calc(var(--reveal-i, 0) * 75ms),
        transform 720ms var(--d-ease-expo) calc(var(--reveal-i, 0) * 75ms);
    }

    .variant-d:global(.js-motion) [data-reveal]:global(.is-in) {
      opacity: 1;
      transform: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .variant-d,
    .variant-d *,
    .variant-d:global(.js-motion) [data-reveal] {
      opacity: 1 !important;
      transform: none !important;
      animation: none !important;
      transition: none !important;
    }
  }

  /* Responsive rules */
  @media (max-width: 960px) {
    .hero__lower-grid,
    .section-intro,
    .spread,
    .system-grid,
    .graph-spread,
    .site-sim__body,
    .kit-row--top,
    .kit-row--bottom,
    .close-footer__top {
      grid-template-columns: 1fr;
    }

    .hero__metrics {
      align-items: flex-start;
    }

    .close-footer__links {
      align-items: flex-start;
      justify-self: start;
      text-align: left;
    }

    .proof-pair {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 600px) {
    .fact-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .data-table th,
    .data-table td {
      padding: 0.5rem 0.35rem;
    }

    .browser-chrome,
    .tab-compare,
    .avatar-row,
    .proof-samples {
      grid-template-columns: 1fr;
    }

    .hero__title {
      font-size: clamp(2.4rem, 10.5vw, 3.25rem);
    }

    .chapter {
      padding-block: 2.25rem;
    }

    .hero__upper {
      padding-block: 2rem 1.75rem;
    }

    .hero__lower {
      padding-block: 1.75rem 2rem;
    }

    .close-footer {
      padding-top: 2.25rem;
    }

    .close-footer__monument {
      transform: translateY(8%);
      padding-bottom: 5rem;
    }
  }
</style>
