<script lang="ts">
  import PlateMark from './PlateMark.svelte';
  import { TRACKS, type TrackSpec } from './brandData';

  interface Props {
    selectedTrack: TrackSpec;
    onSelectTrack: (track: TrackSpec) => void;
  }

  let { selectedTrack, onSelectTrack }: Props = $props();
</script>

<div class="kit-controls" role="group" aria-label="Selecionar trilha para atualizar o kit digital">
  <span class="kit-controls-label">Trilha ativa no kit:</span>
  <div class="kit-track-buttons">
    {#each TRACKS as track (track.id)}
      <button
        type="button"
        class="track-chip"
        class:is-active={track.id === selectedTrack.id}
        aria-pressed={track.id === selectedTrack.id}
        onclick={() => onSelectTrack(track)}
      >
        {track.name}
      </button>
    {/each}
  </div>
</div>

<div class="kit-grid">
  <!-- 1. Browser tab simulation: new 16px/32px plate mark vs retired #0f172a DC icon -->
  <article data-ui class="kit-card" data-reveal style="--reveal-delay: 0ms">
    <div class="kit-card-head">
      <p class="kit-card-title">Aba do navegador · 16px e 32px</p>
      <span class="kit-card-meta">Substitui o antigo DC em #0f172a</span>
    </div>

    <div class="browser-chrome">
      <div class="tab-strip">
        <div class="browser-tab is-new">
          <PlateMark size={16} variant="paper" framed label="Favicon novo 16px" />
          <span class="tab-label">Data Career Guide — {selectedTrack.shortName}</span>
        </div>
        <div class="browser-tab is-retired">
          <svg
            viewBox="0 0 32 32"
            width="16"
            height="16"
            role="img"
            aria-label="Favicon antigo DC aposentado"
          >
            <rect width="32" height="32" rx="7" fill="#0f172a" />
            <text
              x="5.5"
              y="21"
              fill="#ffffff"
              font-family="sans-serif"
              font-size="13.5"
              font-weight="700"
              letter-spacing="-0.6"
            >
              DC
            </text>
          </svg>
          <span class="tab-label">Data Career (aposentado)</span>
        </div>
      </div>

      <div class="browser-address">
        <span class="address-url">datacareer.guide/pt/tracks/{selectedTrack.id}</span>
      </div>

      <div class="favicon-zoom-row">
        <div class="favicon-zoom-item">
          <PlateMark size={32} variant="paper" framed label="Ícone novo 32px" />
          <div>
            <p class="zoom-title">Novo · Placa 32px / 16px</p>
            <p class="zoom-note">Zero letras, ângulo de 45° e foco #a51c30 legível na barra de abas.</p>
          </div>
        </div>
        <div class="favicon-zoom-item">
          <svg
            viewBox="0 0 32 32"
            width="32"
            height="32"
            role="img"
            aria-label="Ícone antigo 32px"
          >
            <rect width="32" height="32" rx="7" fill="#0f172a" />
            <text
              x="5.5"
              y="21"
              fill="#ffffff"
              font-family="sans-serif"
              font-size="13.5"
              font-weight="700"
              letter-spacing="-0.6"
            >
              DC
            </text>
          </svg>
          <div>
            <p class="zoom-title">Antigo · #0f172a DC</p>
            <p class="zoom-note">Monograma genérico em ardósia sem relação com o manual.</p>
          </div>
        </div>
      </div>
    </div>
  </article>

  <!-- 2. GitHub Org Avatar: square + circular crop -->
  <article data-ui class="kit-card" data-reveal style="--reveal-delay: 80ms">
    <div class="kit-card-head">
      <p class="kit-card-title">Avatar de organização no GitHub</p>
      <span class="kit-card-meta">Recorte quadrado e circular</span>
    </div>

    <div class="gh-org-panel">
      <div class="gh-avatar-pair">
        <div class="gh-avatar-sample">
          <PlateMark size={72} variant="paper" framed rounded="avatar" label="Avatar quadrado da org" />
          <span class="avatar-caption">Perfil da org (quadrado)</span>
        </div>
        <div class="gh-avatar-sample">
          <PlateMark size={72} variant="ink" framed rounded="circle" label="Avatar circular de commit" />
          <span class="avatar-caption">Commits e PRs (circular)</span>
        </div>
      </div>

      <div class="gh-org-meta">
        <p class="gh-org-name">Data Career Guide</p>
        <p class="gh-org-handle">github.com/datacareer-guide</p>
        <p class="gh-org-desc">
          Guia aberto e bilíngue de engenharia de dados, analytics e IA aplicada.
        </p>
      </div>
    </div>
  </article>

  <!-- 3. OG / Social Card (1200x630, live-linked to selected track) -->
  <article data-ui class="kit-card kit-card--wide" data-reveal style="--reveal-delay: 60ms">
    <div class="kit-card-head">
      <p class="kit-card-title">Cartão social Open Graph · 1200 × 630</p>
      <span class="kit-card-meta">Atualizado pela trilha: {selectedTrack.name}</span>
    </div>

    <div class="og-card">
      <div class="og-copy">
        <div class="og-brand">
          <PlateMark size={28} variant="paper" label="Símbolo no cartão OG" />
          <span class="og-wordmark">Data Career Guide</span>
        </div>
        <p class="og-headline">{selectedTrack.ogHeadline}</p>
        <p class="og-focus">Parada em foco: {selectedTrack.focusModule}</p>
        <p class="og-url">datacareer.guide · {selectedTrack.levelCount} · {selectedTrack.moduleCount}</p>
      </div>

      <div class="og-plate">
        <svg viewBox="0 0 400 220" role="img" aria-label="Esquema do cartão social para {selectedTrack.name}">
          {#each TRACKS as track (track.id)}
            {@const isSelected = track.id === selectedTrack.id}
            <path
              d={track.railPath}
              transform="translate(-14, -22) scale(0.66)"
              fill="none"
              stroke={isSelected ? '#a51c30' : '#cfc0a8'}
              stroke-width={isSelected ? '3' : '2'}
              stroke-linecap="round"
              stroke-linejoin="round"
              class="og-rail-path"
            />
            {#each track.stops as stop, idx (idx)}
              <circle
                cx={stop.x * 0.66 - 14}
                cy={stop.y * 0.66 - 22}
                r="4"
                fill="#f6f1e7"
                stroke={isSelected ? '#a51c30' : '#7a6c5c'}
                stroke-width="1.8"
              />
            {/each}
          {/each}
          <g
            class="og-focus-dot"
            style="transform: translate({selectedTrack.focus.x * 0.66 - 14}px, {selectedTrack.focus.y * 0.66 - 22}px)"
          >
            <circle cx="0" cy="0" r="8" fill="#a51c30" />
          </g>
        </svg>
      </div>
    </div>
  </article>

  <!-- 4. GitHub README Banner (live-linked to selected track) -->
  <article data-ui class="kit-card kit-card--wide" data-reveal style="--reveal-delay: 120ms">
    <div class="kit-card-head">
      <p class="kit-card-title">Banner de README no GitHub</p>
      <span class="kit-card-meta">Destaque em carmim para {selectedTrack.name}</span>
    </div>

    <div class="readme-shell">
      <div class="readme-banner">
        <div class="readme-banner-text">
          <div class="readme-lockup">
            <PlateMark size={36} variant="ink" label="Símbolo no banner README" />
            <span class="readme-wordmark">Data Career Guide</span>
          </div>
          <p class="readme-track-line">{selectedTrack.name} · {selectedTrack.focusModule}</p>
          <p class="readme-sub">{selectedTrack.readmeSubtitle}</p>
        </div>

        <svg class="readme-svg" viewBox="0 0 360 130" role="img" aria-label="Diagrama do banner para {selectedTrack.name}">
          {#each TRACKS as track (track.id)}
            {@const isSelected = track.id === selectedTrack.id}
            <path
              d={track.railPath}
              transform="translate(-10, -24) scale(0.58)"
              fill="none"
              stroke={isSelected ? '#a51c30' : '#4b4238'}
              stroke-width={isSelected ? '3.4' : '2'}
              stroke-linecap="round"
              stroke-linejoin="round"
              class="og-rail-path"
            />
            {#each track.stops as stop, idx (idx)}
              <circle
                cx={stop.x * 0.58 - 10}
                cy={stop.y * 0.58 - 24}
                r="3.5"
                fill="#17130f"
                stroke={isSelected ? '#f6f1e7' : '#685a4b'}
                stroke-width="1.6"
              />
            {/each}
          {/each}
          <g
            class="og-focus-dot"
            style="transform: translate({selectedTrack.focus.x * 0.58 - 10}px, {selectedTrack.focus.y * 0.58 - 24}px)"
          >
            <circle cx="0" cy="0" r="7.5" fill="#a51c30" />
            <circle cx="0" cy="0" r="3" fill="#f6f1e7" />
          </g>
        </svg>
      </div>

      <div class="readme-body">
        <p class="readme-heading">Data Career Guide ({selectedTrack.shortName})</p>
        <p class="readme-copy">
          Manual técnico gratuito e aberto. Consulte a trilha {selectedTrack.name} em português ou inglês em datacareer.guide.
        </p>
      </div>
    </div>
  </article>
</div>

<style>
  .kit-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1.25rem;
    margin-block-end: 2rem;
  }

  .kit-controls-label {
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--ink-secondary);
  }

  .kit-track-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .track-chip {
    min-height: 2.75rem;
    padding: 0.5rem 1rem;
    background-color: var(--bg);
    color: var(--ink);
    border: 0;
    border-radius: 2px;
    font-family: var(--font-sans), sans-serif;
    font-size: 0.9375rem;
    font-weight: 500;
    cursor: pointer;
    transition:
      background-color 180ms cubic-bezier(0.22, 1, 0.36, 1),
      color 180ms cubic-bezier(0.22, 1, 0.36, 1),
      transform 120ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .track-chip:active {
    transform: scale(0.98);
  }

  .track-chip.is-active {
    background-color: var(--accent);
    color: var(--accent-fg);
  }

  @media (hover: hover) and (pointer: fine) {
    .track-chip:not(.is-active):hover {
      background-color: var(--surface-muted);
    }
  }

  .kit-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  @media (min-width: 56rem) {
    .kit-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .kit-card--wide {
      grid-column: span 2;
    }
  }

  .kit-card[data-ui] {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
    min-width: 0;
    padding: clamp(0.85rem, 2.2vw, 1.4rem);
    background-color: var(--bg);
    border: 1px solid #cfc0a8;
    border-radius: 2px;
  }

  @media (min-width: 48rem) {
    .kit-card[data-ui] {
      min-height: 220px;
    }
  }

  .kit-card-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.5rem 1rem;
  }

  .kit-card-title {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--ink);
  }

  .kit-card-meta {
    font-size: 0.875rem;
    color: var(--ink-muted);
    font-variant-numeric: tabular-nums;
  }

  /* Browser tab specimen */
  [data-ui] .browser-chrome {
    display: flex;
    flex-direction: column;
    background-color: #e8dcc9;
    border: 1px solid #cfc0a8;
    border-radius: 2px;
    overflow: hidden;
  }

  [data-ui] .tab-strip {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px;
    padding: 8px 8px 0;
    background-color: #ded0b8;
  }

  [data-ui] .browser-tab {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
    padding: 0.5rem 0.65rem;
    background-color: #efe7d8;
    color: var(--ink-secondary);
    border-radius: 2px 2px 0 0;
    font-size: 0.8125rem;
  }

  [data-ui] .browser-tab.is-new {
    background-color: #f6f1e7;
    color: var(--ink);
    font-weight: 500;
  }

  [data-ui] .tab-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-ui] .browser-address {
    padding: 0.5rem 0.85rem;
    background-color: #f6f1e7;
    border-bottom: 1px solid #cfc0a8;
    font-size: 0.875rem;
    color: var(--ink-secondary);
  }

  [data-ui] .address-url {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-ui] .favicon-zoom-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1rem;
    padding: 1rem;
    background-color: #f6f1e7;
  }

  @media (min-width: 36rem) {
    [data-ui] .favicon-zoom-row {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  [data-ui] .favicon-zoom-item {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
  }

  [data-ui] .zoom-title {
    margin: 0;
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--ink);
  }

  [data-ui] .zoom-note {
    margin: 0.2rem 0 0;
    font-size: 0.8125rem;
    line-height: 1.4;
    color: var(--ink-secondary);
  }

  /* GitHub org avatar */
  [data-ui] .gh-org-panel {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.25rem;
    flex: 1;
    padding: 1.25rem;
    background-color: #efe7d8;
    border: 1px solid #cfc0a8;
    border-radius: 2px;
  }

  [data-ui] .gh-avatar-pair {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    align-items: flex-end;
  }

  [data-ui] .gh-avatar-sample {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  [data-ui] .avatar-caption {
    font-size: 0.8125rem;
    color: var(--ink-secondary);
  }

  [data-ui] .gh-org-name {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--ink);
  }

  [data-ui] .gh-org-handle {
    margin: 0.2rem 0 0;
    font-size: 0.875rem;
    color: var(--ink-muted);
  }

  [data-ui] .gh-org-desc {
    margin: 0.45rem 0 0;
    font-size: 0.9375rem;
    line-height: 1.45;
    color: var(--ink-secondary);
  }

  /* OG Card */
  [data-ui] .og-card {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
    align-items: center;
    padding: clamp(1.25rem, 3vw, 2.25rem);
    background-color: #f6f1e7;
    border: 1px solid #cfc0a8;
    border-radius: 2px;
  }

  @media (min-width: 56rem) {
    [data-ui] .og-card {
      aspect-ratio: 1200 / 630;
      grid-template-columns: 1.15fr 0.85fr;
    }
  }

  [data-ui] .og-copy {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  [data-ui] .og-brand {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  [data-ui] .og-wordmark {
    font-family: var(--font-serif), serif;
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--ink);
  }

  [data-ui] .og-headline {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: clamp(1.5rem, 2.5vw, 2.15rem);
    font-weight: 600;
    line-height: 1.12;
    color: var(--ink);
  }

  [data-ui] .og-focus {
    margin: 0;
    font-size: 1rem;
    font-weight: 500;
    color: var(--accent);
  }

  [data-ui] .og-url {
    margin: 0;
    font-size: 0.875rem;
    color: var(--ink-muted);
    font-variant-numeric: tabular-nums;
  }

  [data-ui] .og-plate {
    background-color: #efe7d8;
    padding: 1rem;
    border-radius: 2px;
  }

  [data-ui] .og-plate svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .og-rail-path {
    transition:
      stroke 280ms cubic-bezier(0.22, 1, 0.36, 1),
      stroke-width 280ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .og-focus-dot {
    transition: transform 400ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  /* GitHub README Banner */
  [data-ui] .readme-shell {
    display: flex;
    flex-direction: column;
    border: 1px solid #cfc0a8;
    border-radius: 2px;
    overflow: hidden;
    background-color: #f6f1e7;
  }

  [data-ui] .readme-banner {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.25rem;
    align-items: center;
    padding: clamp(1.25rem, 3vw, 2rem);
    background-color: #17130f;
    color: #f6f1e7;
  }

  @media (min-width: 48rem) {
    [data-ui] .readme-banner {
      grid-template-columns: 1.25fr 0.75fr;
    }
  }

  [data-ui] .readme-banner-text {
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  [data-ui] .readme-lockup {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  [data-ui] .readme-wordmark {
    font-family: var(--font-serif), serif;
    font-size: 1.375rem;
    font-weight: 600;
    color: #f6f1e7;
  }

  [data-ui] .readme-track-line {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: 1.125rem;
    color: #efe7d8;
  }

  [data-ui] .readme-sub {
    margin: 0;
    font-size: 0.9375rem;
    color: #cfc0a8;
    max-width: 46ch;
  }

  [data-ui] .readme-svg {
    display: block;
    width: 100%;
    height: auto;
  }

  [data-ui] .readme-body {
    padding: 1rem clamp(1.25rem, 3vw, 2rem);
    background-color: #f6f1e7;
  }

  [data-ui] .readme-heading {
    margin: 0;
    font-family: var(--font-serif), serif;
    font-size: 1.125rem;
    font-weight: 600;
    color: var(--ink);
  }

  [data-ui] .readme-copy {
    margin: 0.35rem 0 0;
    font-size: 0.9375rem;
    color: var(--ink-secondary);
  }

  @media (prefers-reduced-motion: reduce) {
    .track-chip,
    .og-rail-path,
    .og-focus-dot {
      transition: none;
    }
  }
</style>
