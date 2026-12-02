<script lang="ts">
  /**
   * Pagefind search dialog. The index does not exist during `astro dev`, so it
   * is imported lazily on first open and the failure path says so plainly
   * instead of pretending there are no results.
   */
  import { Search } from '@lucide/svelte';

  import Dialog from '@/components/ui/Dialog.svelte';
  import { t, type Locale } from '@/lib/i18n';
  import { cn } from '@/lib/utils';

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

  let { locale }: { locale: Locale } = $props();

  let open = $state(false);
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

<button
  type="button"
  onclick={openDialog}
  aria-label={t(locale, 'search.open')}
  aria-haspopup="dialog"
  class="inline-flex size-10 items-center justify-center gap-2 rounded-control border border-border bg-bg text-ink-secondary coarse:size-11 hover:border-border-strong hover:text-ink xl:h-10 xl:w-auto xl:justify-start xl:px-2.5"
>
  <Search class="size-4 shrink-0" aria-hidden="true" focusable="false" />
  <span class="hidden text-sm xl:inline">{t(locale, 'search.open')}…</span>
  <kbd
    class="hidden items-center rounded-chip border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[0.6875rem] leading-4 text-ink-muted xl:inline-flex"
  >
    {t(locale, 'search.shortcut')}
  </kbd>
</button>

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
      class="min-h-10 w-full rounded-control border border-border-strong bg-bg px-3 text-sm text-ink placeholder:text-ink-muted coarse:min-h-11"
    />

    <p class="text-xs text-ink-muted" role="status" aria-live="polite">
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
              class={cn(
                'block rounded-card border border-transparent px-2 py-1.5',
                'hover:border-border-strong hover:bg-surface-muted',
              )}
            >
              <span class="block text-sm font-medium text-ink">{hit.title}</span>
              <span class="mt-0.5 block text-xs leading-5 text-ink-secondary">{hit.excerpt}</span>
            </a>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</Dialog>
