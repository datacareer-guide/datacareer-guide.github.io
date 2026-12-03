<script lang="ts">
  /**
   * Consent Mode v2 surface. Nothing loads before the visitor decides: the
   * inline `<head>` script sets every category to denied, this island stores
   * the choice, pushes the consent update, and only then injects GTM.
   */
  import Button from '@/components/ui/Button.svelte';
  import Dialog from '@/components/ui/Dialog.svelte';
  import { untrack } from 'svelte';
  import {
    applyConsent,
    loadGtmOnce,
    readStoredConsent,
    writeStoredConsent,
    type ConsentPreferences,
  } from '@/lib/analytics';
  import { getLocalizedPath, t, type Locale } from '@/lib/i18n';

  let { locale, initialUndecided = null }: { locale: Locale; /** Storybook/tests: force the banner's first-appearance state, skipping the stored choice. */ initialUndecided?: boolean | null } = $props();

  /** Server renders the banner hidden; the stored choice decides after mount. */
  let undecided = $state(untrack(() => initialUndecided) ?? false);
  let settingsOpen = $state(false);
  let analytics = $state(false);
  let targeting = $state(false);
  let bannerEl: HTMLElement | undefined = $state();

  const privacyHref = $derived(getLocalizedPath('/privacy', locale));

  function persist(next: { analytics: boolean; targeting: boolean }): void {
    const preferences: ConsentPreferences = {
      necessary: true,
      analytics: next.analytics,
      targeting: next.targeting,
      updatedAt: new Date().toISOString(),
    };
    writeStoredConsent(preferences);
    applyConsent(preferences);
    if (preferences.analytics || preferences.targeting) loadGtmOnce();
    analytics = preferences.analytics;
    targeting = preferences.targeting;
    undecided = false;
    settingsOpen = false;
  }

  $effect(() => {
    if (initialUndecided !== null) {
      analytics = false;
      targeting = false;
      undecided = initialUndecided;
      return;
    }
    const stored = readStoredConsent();
    if (stored === null) {
      analytics = false;
      targeting = false;
      undecided = true;
      return;
    }
    analytics = stored.analytics;
    targeting = stored.targeting;
    undecided = false;
    if (stored.analytics || stored.targeting) loadGtmOnce();
  });

  // The footer button and any future caller reopen the same preferences panel.
  $effect(() => {
    const handler = (): void => {
      settingsOpen = true;
    };
    window.addEventListener('dcg:open-consent-settings', handler);
    return () => window.removeEventListener('dcg:open-consent-settings', handler);
  });

  /**
   * DESIGN.md: the bar reserves its own space instead of covering the page, so
   * the body gets bottom padding equal to the bar's measured height.
   */
  $effect(() => {
    if (typeof document === 'undefined') return;
    const el = bannerEl;
    const body = document.body;
    if (!undecided || el === undefined) {
      body.style.paddingBottom = '';
      return;
    }

    const apply = (): void => {
      body.style.paddingBottom = `${el.offsetHeight}px`;
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => {
      observer.disconnect();
      body.style.paddingBottom = '';
    };
  });
</script>

{#if undecided}
  <div
    bind:this={bannerEl}
    class="fixed inset-x-0 bottom-0 z-40 border-t border-border-strong bg-surface"
    role="region"
    aria-label={t(locale, 'consent.title')}
  >
    <div
      class="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 py-3 text-sm text-ink-secondary sm:px-6 md:flex-row md:items-center md:justify-between"
    >
      <div class="min-w-0">
        <p class="font-medium text-ink">{t(locale, 'consent.title')}</p>
        <p class="mt-0.5 max-w-[68ch] text-xs leading-5 text-ink-secondary">
          {t(locale, 'consent.description')}
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-end gap-2">
        <Button variant="ghost" size="sm" onclick={() => (settingsOpen = true)}>
          {t(locale, 'consent.settings')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onclick={() => persist({ analytics: false, targeting: false })}
        >
          {t(locale, 'consent.rejectNonEssential')}
        </Button>
        <Button
          variant="primary"
          size="sm"
          onclick={() => persist({ analytics: true, targeting: true })}
        >
          {t(locale, 'consent.acceptAll')}
        </Button>
      </div>
    </div>
  </div>
{/if}

<Dialog
  bind:open={settingsOpen}
  title={t(locale, 'consent.title')}
  description={t(locale, 'consent.description')}
>
  <div class="flex flex-col gap-3">
    <div class="flex items-start justify-between gap-3 rounded-card border border-border bg-surface p-3">
      <div class="min-w-0">
        <p class="text-sm font-medium text-ink">{t(locale, 'consent.necessary')}</p>
        <p class="mt-0.5 text-xs leading-5 text-ink-muted">
          {t(locale, 'consent.necessaryAlways')}
        </p>
      </div>
      <span
        class="inline-flex min-h-6 shrink-0 items-center rounded-chip border border-border bg-surface-muted px-2 text-xs text-ink-secondary"
      >
        {t(locale, 'consent.necessaryAlways')}
      </span>
    </div>

    <div class="flex items-start justify-between gap-3 rounded-card border border-border p-3">
      <div class="min-w-0">
        <label for="dcg-consent-analytics" class="text-sm font-medium text-ink">
          {t(locale, 'consent.analytics')}
        </label>
        <p class="mt-0.5 text-xs leading-5 text-ink-muted">
          {locale === 'en'
            ? 'Anonymous page views and which notes get read.'
            : 'Visitas anônimas e quais notas são lidas.'}
        </p>
      </div>
      <input
        id="dcg-consent-analytics"
        type="checkbox"
        bind:checked={analytics}
        class="mt-0.5 size-4 shrink-0 rounded-chip border border-border-strong accent-accent"
      />
    </div>

    <div class="flex items-start justify-between gap-3 rounded-card border border-border p-3">
      <div class="min-w-0">
        <label for="dcg-consent-targeting" class="text-sm font-medium text-ink">
          {t(locale, 'consent.targeting')}
        </label>
        <p class="mt-0.5 text-xs leading-5 text-ink-muted">
          {locale === 'en'
            ? 'Measurement used to tailor what we recommend next.'
            : 'Medição usada para ajustar o que recomendamos em seguida.'}
        </p>
      </div>
      <input
        id="dcg-consent-targeting"
        type="checkbox"
        bind:checked={targeting}
        class="mt-0.5 size-4 shrink-0 rounded-chip border border-border-strong accent-accent"
      />
    </div>

    <a
      href={privacyHref}
      class="text-sm text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
    >
      {t(locale, 'consent.privacyLink')}
    </a>

    <div class="mt-2 flex flex-wrap items-center justify-end gap-2">
      <Button variant="ghost" size="sm" onclick={() => persist({ analytics: false, targeting: false })}>
        {t(locale, 'consent.rejectNonEssential')}
      </Button>
      <Button variant="outline" size="sm" onclick={() => persist({ analytics, targeting })}>
        {t(locale, 'consent.save')}
      </Button>
      <Button variant="primary" size="sm" onclick={() => persist({ analytics: true, targeting: true })}>
        {t(locale, 'consent.acceptAll')}
      </Button>
    </div>
  </div>
</Dialog>
