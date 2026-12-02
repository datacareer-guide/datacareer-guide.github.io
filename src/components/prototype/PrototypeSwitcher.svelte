<script lang="ts">
  import type { BrandVariantKey, BrandVariantMeta } from './brand/types';

  interface Props {
    variants: readonly BrandVariantMeta[];
    current: BrandVariantKey;
    onSelect: (key: BrandVariantKey) => void;
  }

  let { variants, current, onSelect }: Props = $props();

  const currentIndex = $derived(
    Math.max(
      0,
      variants.findIndex((item) => item.key === current),
    ),
  );
  const currentMeta = $derived(variants[currentIndex] ?? variants[0]);

  function step(delta: -1 | 1) {
    if (!variants.length) return;
    const nextIndex = (currentIndex + delta + variants.length) % variants.length;
    onSelect(variants[nextIndex].key);
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target = event.target;
    if (target instanceof HTMLElement) {
      const tag = target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) {
        return;
      }
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<aside data-ui class="proto-switcher" role="region" aria-label="Seletor de variantes do protótipo">
  <button
    type="button"
    class="proto-btn"
    aria-label="Variante anterior (seta esquerda)"
    onclick={() => step(-1)}
  >
    ←
  </button>

  <div class="proto-status" aria-live="polite">
    <span class="proto-name">{currentMeta.key} · {currentMeta.name}</span>
    <span class="proto-count">{currentIndex + 1} de {variants.length}</span>
  </div>

  <button
    type="button"
    class="proto-btn"
    aria-label="Próxima variante (seta direita)"
    onclick={() => step(1)}
  >
    →
  </button>
</aside>

<style>
  .proto-switcher[data-ui] {
    position: fixed;
    left: 50%;
    bottom: 1rem;
    z-index: 60;
    transform: translateX(-50%);
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    max-width: calc(100vw - 1.5rem);
    padding: 0.25rem;
    background-color: #141210;
    color: #f8f6f2;
    border: 1px solid #3c362e;
    border-radius: 2px;
    font-family: 'Jost', ui-sans-serif, system-ui, sans-serif;
  }

  .proto-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 2.75rem;
    min-height: 2.75rem;
    padding: 0 0.75rem;
    background-color: #221e1a;
    color: #f8f6f2;
    border: 0;
    border-radius: 2px;
    font-size: 1rem;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
    transition: background-color 150ms ease-out;
  }

  .proto-btn:hover {
    background-color: #363029;
  }

  .proto-btn:focus-visible {
    outline: 2px solid #ffd166;
    outline-offset: 2px;
  }

  .proto-status {
    display: flex;
    align-items: baseline;
    gap: 0.65rem;
    padding-inline: 0.65rem;
    white-space: nowrap;
    overflow: hidden;
  }

  .proto-name {
    font-size: 0.875rem;
    font-weight: 500;
    color: #f8f6f2;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .proto-count {
    font-size: 0.75rem;
    color: #c9c1b4;
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 30rem) {
    .proto-count {
      display: none;
    }
  }
</style>
