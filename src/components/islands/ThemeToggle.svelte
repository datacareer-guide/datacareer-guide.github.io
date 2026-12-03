<script lang="ts">
  /**
   * The light/dark control. The inline script in `BaseLayout` already painted
   * the resolved theme, so this island only mirrors that decision into UI state
   * and writes the next one. A single button — `aria-pressed` carries the dark
   * state, the label is the same in both locales, and the icon shows the current
   * palette (sun on paper, moon on ink).
   */
  import { Moon, Sun } from '@lucide/svelte';

  import { t, type Locale } from '@/lib/i18n';
  import {
    applyTheme,
    nextTheme,
    readStoredTheme,
    resolveTheme,
    systemPrefersDark,
    writeStoredTheme,
    type ThemeName,
  } from '@/lib/theme';

  let { locale, initialTheme }: {
    locale: Locale;
    /** Storybook/tests: render a fixed state instead of reading the document. */
    initialTheme?: ThemeName;
  } = $props();

  let current = $state<ThemeName>('light');

  const isDark = $derived(current === 'dark');
  const label = $derived(t(locale, 'theme.toggle'));

  $effect(() => {
    if (initialTheme !== undefined) {
      current = initialTheme;
      applyTheme(initialTheme, document.documentElement);
      return;
    }
    // The `<head>` script already resolved and painted the theme, so the dataset
    // is authoritative; fall back to the same rule only if it is somehow empty.
    const painted = document.documentElement.dataset.theme;
    current = resolveTheme(
      painted === 'light' || painted === 'dark' ? painted : readStoredTheme(),
      systemPrefersDark(),
    );
  });

  function toggle(): void {
    const next = nextTheme(current);
    applyTheme(next, document.documentElement);
    writeStoredTheme(next);
    current = next;
  }
</script>

<button
  type="button"
  aria-pressed={isDark}
  aria-label={label}
  title={label}
  onclick={toggle}
  class="inline-flex size-11 items-center justify-center rounded-control text-ink-muted hover:bg-surface-muted hover:text-ink"
>
  <span class="icon icon-dark"><Moon class="size-5" aria-hidden="true" focusable="false" /></span>
  <span class="icon icon-light"><Sun class="size-5" aria-hidden="true" focusable="false" /></span>
</button>

<style>
  /* Both icons ship; the ground decides, so the first paint is already right. */
  .icon-dark {
    display: none;
  }

  :global([data-theme='dark']) .icon-light {
    display: none;
  }

  :global([data-theme='dark']) .icon-dark {
    display: inline-flex;
  }
</style>
