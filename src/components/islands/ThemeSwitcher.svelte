<script lang="ts">
  /**
   * Theme switcher. The inline script in `BaseLayout` already painted the
   * stored theme, so this island only mirrors that decision into UI state and
   * writes the next one. Four explicit choices — never a silent system flip.
   */
  import { Check, Coffee, Moon, Snowflake, Sun } from '@lucide/svelte';
  import { untrack } from 'svelte';

  import { t, type Locale, type TranslationKey } from '@/lib/i18n';
  import { cn } from '@/lib/utils';

  type ThemeName = 'light' | 'dark' | 'sepia' | 'nord';

  interface ThemeOption {
    value: ThemeName;
    labelKey: TranslationKey;
    icon: typeof Sun;
  }

  const STORAGE_KEY = 'dcg:theme';

  const THEMES: readonly ThemeOption[] = [
    { value: 'light', labelKey: 'theme.light', icon: Sun },
    { value: 'dark', labelKey: 'theme.dark', icon: Moon },
    { value: 'sepia', labelKey: 'theme.sepia', icon: Coffee },
    { value: 'nord', labelKey: 'theme.nord', icon: Snowflake },
  ];

  let { locale, initialExpanded = false }: { locale: Locale; /** Storybook/tests: open the mobile palette list on mount. */ initialExpanded?: boolean } = $props();

  let current = $state<ThemeName>('light');
  let expanded = $state(untrack(() => initialExpanded));
  let panelEl: HTMLDivElement | undefined = $state();
  let triggerEl: HTMLButtonElement | undefined = $state();

  const activeTheme = $derived(THEMES.find((theme) => theme.value === current) ?? THEMES[0]);

  function isTheme(value: string | null | undefined): value is ThemeName {
    return value === 'light' || value === 'dark' || value === 'sepia' || value === 'nord';
  }

  function readTheme(): ThemeName {
    if (typeof document === 'undefined') return 'light';
    const fromDataset = document.documentElement.dataset.theme;
    if (isTheme(fromDataset)) return fromDataset;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (isTheme(stored)) return stored;
    } catch {
      // Private mode: the in-memory choice is still honoured for this page.
    }
    return 'light';
  }

  // Runs once after hydration, so the server always renders the light default
  // and nothing mismatches.
  $effect(() => {
    current = readTheme();
  });

  function select(theme: ThemeName): void {
    current = theme;
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Storage unavailable: the theme still applies to this page view.
    }
    expanded = false;
  }

  function handleWindowClick(event: MouseEvent): void {
    if (!expanded) return;
    const path = event.composedPath();
    if (panelEl !== undefined && path.includes(panelEl)) return;
    if (triggerEl !== undefined && path.includes(triggerEl)) return;
    expanded = false;
  }

  function handleWindowKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !expanded) return;
    expanded = false;
    triggerEl?.focus();
  }
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleWindowKeydown} />

{#snippet themeButton(theme: ThemeOption)}
  <button
    type="button"
    aria-pressed={current === theme.value}
    aria-label={t(locale, theme.labelKey)}
    title={t(locale, theme.labelKey)}
    onclick={() => select(theme.value)}
    class={cn(
      'relative inline-flex size-10 items-center justify-center rounded-control coarse:size-11',
      current === theme.value
        ? 'bg-accent-soft text-accent'
        : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
    )}
  >
    <theme.icon class="size-4" aria-hidden="true" focusable="false" />
    <span
      aria-hidden="true"
      class={cn(
        'absolute bottom-1 left-1/2 h-0.5 w-3.5 -translate-x-1/2 rounded-chip bg-accent',
        current === theme.value ? 'opacity-100' : 'opacity-0',
      )}
    ></span>
  </button>
{/snippet}

{#snippet themeRow(theme: ThemeOption)}
  <button
    type="button"
    aria-pressed={current === theme.value}
    onclick={() => select(theme.value)}
    class={cn(
      'flex min-h-10 w-full items-center gap-2 rounded-control px-2 text-left text-sm coarse:min-h-11',
      current === theme.value
        ? 'bg-accent-soft text-accent'
        : 'text-ink-secondary hover:bg-surface-muted hover:text-ink',
    )}
  >
    <theme.icon class="size-4 shrink-0" aria-hidden="true" focusable="false" />
    <span class="truncate">{t(locale, theme.labelKey)}</span>
    {#if current === theme.value}
      <Check class="ml-auto size-3.5 shrink-0" aria-hidden="true" focusable="false" />
    {/if}
  </button>
{/snippet}

<div
  class="hidden items-center gap-0.5 rounded-control border border-border bg-bg p-0.5 sm:flex"
  role="group"
  aria-label={t(locale, 'theme.label')}
>
  {#each THEMES as theme (theme.value)}
    {@render themeButton(theme)}
  {/each}
</div>

<div class="relative sm:hidden">
  <button
    type="button"
    bind:this={triggerEl}
    aria-expanded={expanded}
    aria-controls="dcg-theme-panel"
    aria-label={t(locale, 'theme.label')}
    onclick={() => (expanded = !expanded)}
    class="inline-flex size-10 items-center justify-center rounded-control border border-border bg-bg text-ink-secondary coarse:size-11 hover:text-ink"
  >
    <activeTheme.icon class="size-4" aria-hidden="true" focusable="false" />
  </button>

  {#if expanded}
    <div
      bind:this={panelEl}
      id="dcg-theme-panel"
      role="group"
      aria-label={t(locale, 'theme.label')}
      class="absolute right-0 top-full z-50 mt-1 w-44 rounded-panel border border-border-strong bg-surface p-1 shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
    >
      {#each THEMES as theme (theme.value)}
        {@render themeRow(theme)}
      {/each}
    </div>
  {/if}
</div>
