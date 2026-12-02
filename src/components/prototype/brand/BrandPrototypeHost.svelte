<script lang="ts">
  import { onMount } from 'svelte';

  import PrototypeSwitcher from '../PrototypeSwitcher.svelte';
  import { BRAND_VARIANTS, parseBrandVariant, type BrandVariantKey } from './types';
  import VariantA from './VariantA.svelte';
  import VariantB from './VariantB.svelte';
  import VariantC from './VariantC.svelte';
  import VariantD from './VariantD.svelte';
  import VariantE from './VariantE.svelte';

  let current = $state<BrandVariantKey>('A');
  // The switcher is instrumentation for choosing a direction, not part of any variant: ?chrome=off renders the
  // variant alone, which is what the gate measures.
  let showChrome = $state(true);

  const VARIANT_BODY_BG: Record<BrandVariantKey, string> = {
    A: '#f6f1e7',
    B: '#f6f1e7',
    C: '#dedad3',
    D: '#eeecea',
    E: '#ebe9e5',
  };

  function applyBodyBg(key: BrandVariantKey) {
    if (typeof document === 'undefined') return;
    const bg = VARIANT_BODY_BG[key];
    document.documentElement.style.backgroundColor = bg;
    document.body.style.backgroundColor = bg;
  }

  function syncUrl(key: BrandVariantKey) {
    const url = new URL(window.location.href);
    url.searchParams.set('variant', key);
    window.history.replaceState(null, '', url.toString());
  }

  function selectVariant(key: BrandVariantKey) {
    current = key;
    applyBodyBg(key);
    if (typeof window !== 'undefined') {
      syncUrl(key);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  onMount(() => {
    current = parseBrandVariant(window.location.search);
    showChrome = new URLSearchParams(window.location.search).get('chrome') !== 'off';
    applyBodyBg(current);

    const onPopstate = () => {
      current = parseBrandVariant(window.location.search);
      applyBodyBg(current);
    };

    window.addEventListener('popstate', onPopstate);
    return () => {
      window.removeEventListener('popstate', onPopstate);
    };
  });
</script>

<div class="brand-prototype-host" data-active-variant={current}>
  {#if current === 'A'}
    <VariantA />
  {:else if current === 'B'}
    <VariantB />
  {:else if current === 'C'}
    <VariantC />
  {:else if current === 'D'}
    <VariantD />
  {:else}
    <VariantE />
  {/if}

  {#if showChrome}
    <PrototypeSwitcher variants={BRAND_VARIANTS} {current} onSelect={selectVariant} />
  {/if}
</div>

<style>
  .brand-prototype-host {
    min-height: 100dvh;
  }

  .brand-prototype-host:has(> :global(aside)) {
    padding-bottom: 5.5rem;
  }
</style>
