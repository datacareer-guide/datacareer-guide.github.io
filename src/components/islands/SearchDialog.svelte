<script lang="ts">
  /**
   * Pagefind search dialog. The index does not exist during `astro dev`, so it
   * is imported lazily on first open and the failure path says so plainly
   * instead of pretending there are no results.
   */
  import SearchTrigger from '@/components/ds/SearchTrigger.svelte';
  import Dialog from '@/components/ui/Dialog.svelte';
  import { untrack } from 'svelte';
  import { t, type Locale } from '@/lib/i18n';

  interface PagefindRecord {
    url: string;
    excerpt: string;
    meta?: { title?: string };
  }

  interface PagefindResult {
    data: () => Promise<PagefindRecord>;
  }

  interface PagefindModule {
    options?: (options: Record<string, unknown>) => Promise<void> | void;
    search: (query: string) => Promise<{ results: PagefindResult[] }>;
  }

  interface SearchHit {
    url: string;
    title: string;
    excerpt: string;
  }

  type LoadState = 'idle' | 'loading' | 'ready' | 'unavailable';

  const MAX_RESULTS = 8;
  const MAX_CANDIDATES = 40;
  const DEBOUNCE_MS = 160;

  let { locale, initialOpen = false }: { locale: Locale; /** Storybook/tests: open the dialog on mount instead of waiting for the shortcut. */ initialOpen?: boolean } = $props();

  let open = $state(untrack(() => initialOpen));
  let query = $state('');
  let hits = $state<SearchHit[]>([]);
  let searching = $state(false);
  let loadState = $state<LoadState>('idle');
  let inputEl: HTMLInputElement | undefined = $state();
  let engine: PagefindModule | null = null;
  let requestId = 0;

  const placeholder = $derived(t(locale, 'search.placeholder'));
  const devHint = $derived(loadState === 'unavailable');

  async function loadEngine(): Promise<void> {
    if (engine !== null || loadState === 'loading') return;
    loadState = 'loading';
    try {
      // Pagefind ships an ES module that only exists after `pagefind --site dist`.
      const importer = new Function('url', 'return import(url)') as (
        url: string,
      ) => Promise<PagefindModule>;
      const module = await importer('/pagefind/pagefind.js');
      await module.options?.({ excerptLength: 24 });
      engine = module;
      loadState = 'ready';
    } catch {
      engine = null;
      loadState = 'unavailable';
    }
  }

  function isLocaleUrl(url: string): boolean {
    const isEnglish = /^\/en(\/|$)/.test(url);
    return isEnglish === (locale === 'en');
  }

  function toPlainText(html: string): string {
    return html
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function runSearch(term: string): Promise<void> {
    if (engine === null) return;
    const current = ++requestId;
    searching = true;
    try {
      const result = await engine.search(term);
      const candidates = result.results.slice(0, MAX_CANDIDATES);
      const records = await Promise.all(candidates.map((item) => item.data()));
      if (current !== requestId) return;
      hits = records
        .filter((record) => isLocaleUrl(record.url))
        .slice(0, MAX_RESULTS)
        .map((record) => ({
          url: record.url,
          title: record.meta?.title ?? record.url,
          excerpt: toPlainText(record.excerpt),
        }));
    } catch {
      if (current === requestId) hits = [];
    } finally {
      if (current === requestId) searching = false;
    }
  }

  $effect(() => {
    const term = query.trim();
    if (!open || term === '' || loadState !== 'ready') {
      hits = [];
      searching = false;
      return;
    }
    const handle = setTimeout(() => void runSearch(term), DEBOUNCE_MS);
    return () => clearTimeout(handle);
  });

  $effect(() => {
    if (!open) return;
    void loadEngine();
    inputEl?.focus();
  });

  $effect(() => {
    if (!open) {
      query = '';
      hits = [];
      searching = false;
      requestId += 1;
    }
  });

  function openDialog(): void {
    open = true;
    void loadEngine();
  }

  function handleShortcut(event: KeyboardEvent): void {
    if (!(event.metaKey || event.ctrlKey)) return;
    if (event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    openDialog();
  }
</script>

<svelte:window onkeydown={handleShortcut} />

<SearchTrigger
  label={t(locale, 'search.open')}
  shortcut={t(locale, 'search.shortcut')}
  onclick={openDialog}
/>

<Dialog
  bind:open
  title={t(locale, 'search.open')}
  description={placeholder}
  closeLabel={t(locale, 'search.close')}
>
  <div class="flex flex-col gap-3">
    <label class="sr-only" for="dcg-search-input">{placeholder}</label>
    <input
      bind:this={inputEl}
      bind:value={query}
      id="dcg-search-input"
      type="search"
      autocomplete="off"
      spellcheck="false"
      {placeholder}
      class="min-h-11 w-full border-b-2 border-ink bg-transparent px-0 text-[1.0625rem] text-ink placeholder:text-ink-muted focus-visible:outline-none"
    />

    <p class="t-small text-ink-muted" role="status" aria-live="polite">
      {#if devHint}
        {t(locale, 'search.devHint')}
      {:else if loadState === 'loading'}
        {t(locale, 'search.loading')}
      {:else if query.trim() === ''}
        {t(locale, 'search.empty')}
      {:else if searching}
        {t(locale, 'search.loading')}
      {:else if hits.length === 0}
        {t(locale, 'search.noResults')}
      {:else}
        {hits.length} {t(locale, 'search.results')}
      {/if}
    </p>

    {#if hits.length > 0}
      <ul class="flex max-h-[60vh] flex-col gap-1 overflow-y-auto">
        {#each hits as hit (hit.url)}
          <li>
            <a
              href={hit.url}
              class="block px-0 py-2 hover:text-accent"
            >
              <span class="font-serif block text-[1.0625rem] text-ink">{hit.title}</span>
              <span class="t-small mt-0.5 block text-ink-secondary">{hit.excerpt}</span>
            </a>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</Dialog>
