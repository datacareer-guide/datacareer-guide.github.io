<script lang="ts">
  /**
   * Zoom 2: the checklist that rides beside a note. Tiers collapse, each module
   * is a real checkbox bound to the shared study store, and the row keeps the
   * note link as the primary target while the box stays a 16px control inside a
   * 40px row.
   */
  import { ChevronDown, ListChecks, Map as MapIcon } from '@lucide/svelte';

  import ProgressBar from '@/components/ui/ProgressBar.svelte';
  import type { StudyCounts } from '@/lib/content-loader';
  import { noteHref, trackHref, type TrackData, type TrackModule } from '@/lib/graph';
  import { pickLocalized, t, type Locale } from '@/lib/i18n';
  import { studyState } from '@/lib/study-state.svelte';
  import { cn } from '@/lib/utils';

  let {
    track,
    locale,
    activeNoteSlug,
    studyCountsByNote = {},
  }: {
    track: TrackData;
    locale: Locale;
    activeNoteSlug?: string;
    studyCountsByNote?: Record<string, StudyCounts>;
  } = $props();

  let drawerOpen = $state(false);

  const moduleIds = $derived(
    track.tiers.flatMap((tier) => tier.modules.map((module) => module.id)),
  );
  // The store only counts keys that already carry a status; the checklist
  // denominator is every authored module.
  const progress = $derived(studyState.calculateProgress(moduleIds));
  const totalModules = $derived(moduleIds.length);

  function moduleHref(module: TrackModule): string {
    const first = module.notes?.[0];
    return first === undefined
      ? `${trackHref(locale, track.id)}#module-${module.id}`
      : noteHref(locale, first);
  }

  function countsFor(notes: string[] | undefined): StudyCounts {
    const totals: StudyCounts = { flashcards: 0, quiz: 0 };
    for (const slug of notes ?? []) {
      const counts = studyCountsByNote[slug];
      if (counts === undefined) continue;
      totals.flashcards += counts.flashcards;
      totals.quiz += counts.quiz;
    }
    return totals;
  }

  function isActive(notes: string[] | undefined): boolean {
    if (activeNoteSlug === undefined) return false;
    return (notes ?? []).includes(activeNoteSlug);
  }

  function toggle(moduleId: string, done: boolean): void {
    studyState.setStatus(moduleId, done ? 'done' : 'todo');
  }
</script>

<aside class="w-full min-w-0 lg:w-[260px] lg:shrink-0" aria-labelledby="dcg-checklist-title">
  <h2 id="dcg-checklist-title" class="sr-only">{t(locale, 'workspace.title')}</h2>

  <button
    type="button"
    class="flex min-h-10 w-full items-center justify-between gap-2 rounded-control border border-border bg-surface px-3 text-sm text-ink coarse:min-h-11 lg:hidden"
    aria-expanded={drawerOpen}
    aria-controls="dcg-checklist-panel"
    onclick={() => (drawerOpen = !drawerOpen)}
  >
    <span class="inline-flex items-center gap-2">
      <ListChecks class="size-4" aria-hidden="true" focusable="false" />
      {t(locale, 'workspace.title')}
    </span>
    <ChevronDown
      class={cn('size-4 shrink-0 text-ink-muted', drawerOpen && 'rotate-180')}
      aria-hidden="true"
      focusable="false"
    />
  </button>

  <div id="dcg-checklist-panel" class={cn('mt-2 lg:mt-0', drawerOpen ? 'block' : 'hidden', 'lg:block')}>
    <div class="flex items-baseline justify-between gap-2">
      <p class="truncate text-sm font-semibold text-ink">
        {pickLocalized(track.title, locale)}
      </p>
      <a
        href={trackHref(locale, track.id)}
        class="inline-flex min-h-10 shrink-0 items-center gap-1 text-xs font-medium text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
      >
        <MapIcon class="size-3.5" aria-hidden="true" focusable="false" />
        {t(locale, 'workspace.viewMap')}
      </a>
    </div>

    <ProgressBar
      value={progress.done}
      max={totalModules}
      label={t(locale, 'progress.label')}
      showValue
      class="mt-2"
    />

    <div class="mt-3">
      {#each track.tiers as tier (tier.id)}
        <details class="group border-b border-border py-1" open>
          <summary
            class="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-control px-1 marker:hidden coarse:min-h-11 [&::-webkit-details-marker]:hidden"
          >
            <span class="inline-flex min-w-0 items-center gap-2">
              <span class="tabular-nums shrink-0 font-mono text-xs text-ink-muted">{tier.code}</span>
              <span class="truncate text-sm font-medium text-ink">
                {pickLocalized(tier.title, locale)}
              </span>
            </span>
            <ChevronDown
              class="size-4 shrink-0 text-ink-muted transition-transform group-open:rotate-180"
              aria-hidden="true"
              focusable="false"
            />
          </summary>

          <ul class="mt-1 flex flex-col gap-0.5 pb-2">
            {#each tier.modules as module (module.id)}
              {@const status = studyState.getStatus(module.id)}
              {@const done = status === 'done'}
              {@const counts = countsFor(module.notes)}
              {@const active = isActive(module.notes)}
              <li
                class={cn(
                  'flex items-start gap-2 rounded-card border px-2 py-1.5',
                  active
                    ? 'border-accent-border bg-accent-soft'
                    : 'border-transparent hover:bg-surface-muted',
                )}
              >
                <input
                  id={`dcg-check-${module.id}`}
                  type="checkbox"
                  checked={done}
                  aria-label={pickLocalized(module.title, locale)}
                  onchange={(event) => toggle(module.id, event.currentTarget.checked)}
                  class="mt-1 size-4 shrink-0 rounded-chip border border-border-strong accent-accent"
                />
                <div class="min-w-0">
                  <a
                    href={moduleHref(module)}
                    aria-current={active ? 'page' : undefined}
                    class={cn(
                      'block text-sm leading-5 hover:underline',
                      done ? 'text-ink-secondary' : 'text-ink',
                    )}
                  >
                    {pickLocalized(module.title, locale)}
                  </a>

                  {#if counts.flashcards > 0 || counts.quiz > 0}
                    <p class="mt-0.5 flex flex-wrap items-center gap-x-2 font-mono text-[0.6875rem] text-ink-muted">
                      {#if counts.flashcards > 0}
                        <span class="tabular-nums">
                          {t(locale, 'study.flashcards')} {counts.flashcards}
                        </span>
                      {/if}
                      {#if counts.quiz > 0}
                        <span class="tabular-nums">
                          {t(locale, 'study.quiz')} {counts.quiz}
                        </span>
                      {/if}
                    </p>
                  {/if}
                </div>
              </li>
            {/each}
          </ul>
        </details>
      {/each}
    </div>
  </div>
</aside>
