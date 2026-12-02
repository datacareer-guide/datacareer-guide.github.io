<script lang="ts">
  /**
   * Zoom 1 of the track atlas: tier columns, module nodes, prerequisite curves
   * and branch callouts. Every state is carried by a glyph plus a word, never
   * by colour alone, so the roadmap survives grayscale and colour blindness.
   */
  import { ArrowRight, Award, CircleCheck, CircleDashed, CircleDot } from '@lucide/svelte';
  import { tick } from 'svelte';

  import Badge from '@/components/ui/Badge.svelte';
  import ProgressBar from '@/components/ui/ProgressBar.svelte';
  import type { RelatedCertMeta } from '@/lib/content-loader';
  import { certHref, noteHref, trackHref, type TrackData, type TrackModule } from '@/lib/graph';
  import { pickLocalized, t, type Locale, type TranslationKey } from '@/lib/i18n';
  import { studyState } from '@/lib/study-state.svelte';
  import type { NodeStatus } from '@/lib/study-store';
  import { cn } from '@/lib/utils';

  let {
    track,
    locale,
    noteTitles = {},
    relatedCertsMeta = [],
  }: {
    track: TrackData;
    locale: Locale;
    noteTitles?: Record<string, string>;
    relatedCertsMeta?: RelatedCertMeta[];
  } = $props();

  interface StatusMeta {
    labelKey: TranslationKey;
    icon: typeof CircleDashed;
    variant: 'default' | 'progress' | 'done';
    glyph: string;
  }

  const STATUS: Record<NodeStatus, StatusMeta> = {
    todo: { labelKey: 'progress.todo', icon: CircleDashed, variant: 'default', glyph: '○' },
    in_progress: {
      labelKey: 'progress.inProgress',
      icon: CircleDot,
      variant: 'progress',
      glyph: '▸',
    },
    done: { labelKey: 'progress.done', icon: CircleCheck, variant: 'done', glyph: '✓' },
  };

  const STATUS_ORDER: readonly NodeStatus[] = ['todo', 'in_progress', 'done'];

  const trackTitle = $derived(pickLocalized(track.title, locale));
  const trackSubtitle = $derived(
    track.subtitle === undefined ? '' : pickLocalized(track.subtitle, locale),
  );

  const moduleIds = $derived(
    track.tiers.flatMap((tier) => tier.modules.map((module) => module.id)),
  );
  // `calculateProgress` only counts keys that already have a status, so the bar
  // takes its maximum from the authored module list instead of from the store.
  const progress = $derived(studyState.calculateProgress(moduleIds));
  const totalModules = $derived(moduleIds.length);

  let containerEl: HTMLElement | undefined = $state();
  const cardNodes = new Map<string, HTMLElement>();
  let edges = $state<{ id: string; d: string }[]>([]);
  let measureFrame = 0;

  function prettifySlug(slug: string): string {
    return slug
      .replace(/[-_/]+/g, ' ')
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  function noteTitle(slug: string): string {
    const known = noteTitles[slug];
    return known !== undefined && known !== '' ? known : prettifySlug(slug);
  }

  function moduleHref(module: TrackModule): string {
    const first = module.notes?.[0];
    return first === undefined
      ? `${trackHref(locale, track.id)}#module-${module.id}`
      : noteHref(locale, first);
  }

  function cycleModule(moduleId: string): void {
    studyState.cycleStatus(moduleId);
  }

  function statusLabel(status: NodeStatus): string {
    return t(locale, STATUS[status].labelKey);
  }

  function scheduleMeasure(): void {
    if (typeof window === 'undefined') return;
    cancelAnimationFrame(measureFrame);
    measureFrame = requestAnimationFrame(() => {
      void measureEdges();
    });
  }

  function measureEdges(): void {
    const container = containerEl;
    if (container === undefined || typeof window === 'undefined') return;

    const base = container.getBoundingClientRect();
    const next: { id: string; d: string }[] = [];

    for (const tier of track.tiers) {
      for (const module of tier.modules) {
        for (const requiredId of module.requires ?? []) {
          const from = cardNodes.get(requiredId);
          const to = cardNodes.get(module.id);
          if (from === undefined || to === undefined) continue;

          const start = from.getBoundingClientRect();
          const end = to.getBoundingClientRect();
          if (start.width === 0 || end.width === 0) continue;

          const x1 = start.right - base.left;
          const y1 = start.top + start.height / 2 - base.top;
          const x2 = end.left - base.left;
          const y2 = end.top + end.height / 2 - base.top;
          const bend = Math.max(18, Math.min(64, Math.abs(x2 - x1) / 2));

          next.push({
            id: `${requiredId}->${module.id}`,
            d: `M${x1.toFixed(1)},${y1.toFixed(1)} C${(x1 + bend).toFixed(1)},${y1.toFixed(1)} ${(x2 - bend).toFixed(1)},${y2.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
          });
        }
      }
    }

    edges = next;
  }

  function registerCard(node: HTMLElement, moduleId: string) {
    cardNodes.set(moduleId, node);
    scheduleMeasure();
    return {
      destroy(): void {
        cardNodes.delete(moduleId);
        scheduleMeasure();
      },
    };
  }

  $effect(() => {
    const container = containerEl;
    if (container === undefined || typeof window === 'undefined') return;

    void tick().then(() => {
      scheduleMeasure();
    });

    const observer = new ResizeObserver(() => {
      scheduleMeasure();
    });
    observer.observe(container);

    const onResize = (): void => {
      scheduleMeasure();
    };
    window.addEventListener('resize', onResize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(measureFrame);
    };
  });
</script>

<section class="mx-auto w-full max-w-[1200px] px-4 py-8 sm:px-6" aria-labelledby="dcg-atlas-title">
  <header class="flex flex-col gap-3">
    <div class="flex flex-col gap-1">
      <p class="font-mono text-xs uppercase tracking-[0.08em] text-ink-muted">
        {t(locale, 'workspace.title')}
      </p>
      <h1 id="dcg-atlas-title" class="text-2xl font-semibold tracking-[-0.01em] text-ink">
        {trackTitle}
      </h1>
      {#if trackSubtitle !== ''}
        <p class="max-w-[68ch] text-sm leading-6 text-ink-secondary">{trackSubtitle}</p>
      {/if}
    </div>

    <ProgressBar
      value={progress.done}
      max={totalModules}
      label={t(locale, 'progress.label')}
      showValue
      class="max-w-sm"
    />

    <ul class="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
      {#each STATUS_ORDER as status (status)}
        <li class="inline-flex items-center gap-1.5">
          <span aria-hidden="true" class="font-mono">{STATUS[status].glyph}</span>
          {statusLabel(status)}
        </li>
      {/each}
    </ul>
  </header>

  <div bind:this={containerEl} class="relative mt-6">
    <svg
      class="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
      aria-hidden="true"
      focusable="false"
    >
      {#each edges as edge (edge.id)}
        <path d={edge.d} fill="none" stroke-width="1" class="stroke-border-strong"></path>
      {/each}
    </svg>

    <ol class="relative grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
      {#each track.tiers as tier (tier.id)}
        <li class="min-w-0">
          <div class="flex items-center gap-2 border-b border-border pb-2">
            <span
              class="tabular-nums inline-flex items-center rounded-chip border border-branch-border bg-branch-soft px-1.5 py-0.5 font-mono text-xs text-branch"
            >
              {tier.code}
            </span>
            <h2 class="truncate text-sm font-semibold text-ink">
              {pickLocalized(tier.title, locale)}
            </h2>
          </div>

          <ol class="mt-3 flex flex-col gap-3">
            {#each tier.modules as module (module.id)}
              {@const status = studyState.getStatus(module.id)}
              {@const meta = STATUS[status]}
              <li>
                <article
                  id={`module-${module.id}`}
                  use:registerCard={module.id}
                  class={cn(
                    'rounded-card border bg-surface p-3',
                    status === 'done' ? 'border-done-border' : 'border-branch-border',
                  )}
                >
                  <div class="flex items-start justify-between gap-2">
                    <span
                      class="tabular-nums inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted"
                    >
                      <span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-branch"
                      ></span>
                      {tier.code}
                    </span>

                    <button
                      type="button"
                      onclick={() => cycleModule(module.id)}
                      aria-label={`${pickLocalized(module.title, locale)} — ${statusLabel(status)}`}
                      class={cn(
                        'inline-flex min-h-10 items-center gap-1.5 rounded-control border px-2 text-xs font-medium coarse:min-h-11',
                        meta.variant === 'done'
                          ? 'border-done-border bg-done-soft text-done'
                          : meta.variant === 'progress'
                            ? 'border-progress-border bg-progress-soft text-progress'
                            : 'border-border bg-surface-muted text-ink-secondary hover:text-ink',
                      )}
                    >
                      <meta.icon class="size-3.5 shrink-0" aria-hidden="true" focusable="false" />
                      {statusLabel(status)}
                    </button>
                  </div>

                  <h3 class="mt-2 text-sm font-medium text-ink">
                    {pickLocalized(module.title, locale)}
                  </h3>
                  <p class="mt-1 text-xs leading-5 text-ink-secondary">
                    {pickLocalized(module.summary, locale)}
                  </p>

                  {#if module.project}
                    <div class="mt-2 rounded-chip border border-border bg-surface-muted p-2">
                      <p class="text-xs font-medium text-ink">
                        {pickLocalized(module.project.title, locale)}
                      </p>
                      <p class="mt-0.5 text-xs leading-5 text-ink-secondary">
                        {pickLocalized(module.project.summary, locale)}
                      </p>
                    </div>
                  {/if}

                  {#if (module.notes ?? []).length > 0}
                    <a
                      href={moduleHref(module)}
                      class="mt-2 inline-flex min-h-10 items-center gap-1 text-xs font-medium text-accent underline decoration-1 underline-offset-4 coarse:min-h-11 hover:decoration-2"
                    >
                      {noteTitle(module.notes?.[0] ?? '')}
                      <ArrowRight class="size-3.5 shrink-0" aria-hidden="true" focusable="false" />
                    </a>
                  {/if}

                  {#if module.branchTag}
                    <p class="mt-1">
                      <Badge variant="branch">
                        <span aria-hidden="true">⑂</span>
                        {pickLocalized(module.branchTag, locale)}
                      </Badge>
                    </p>
                  {/if}
                </article>
              </li>
            {/each}
          </ol>
        </li>
      {/each}
    </ol>
  </div>

  {#if (track.branches ?? []).length > 0}
    <section class="mt-10" aria-labelledby="dcg-atlas-branches">
      <h2 id="dcg-atlas-branches" class="text-sm font-semibold text-ink">
        {locale === 'en' ? 'Branches' : 'Ramificações'}
      </h2>
      <ul class="mt-3 grid gap-3 sm:grid-cols-2">
        {#each track.branches ?? [] as branch (branch.toTrack)}
          <li>
            <a
              href={trackHref(locale, branch.toTrack)}
              class="flex flex-col gap-1 rounded-card border border-branch-border bg-branch-soft p-3 hover:border-branch"
            >
              <span class="inline-flex items-center gap-1.5 text-xs font-medium text-branch">
                <span aria-hidden="true">⑂</span>
                {pickLocalized(branch.label, locale)}
              </span>
              <span class="text-xs leading-5 text-ink-secondary">
                {pickLocalized(branch.description, locale)}
              </span>
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if relatedCertsMeta.length > 0}
    <section class="mt-10" aria-labelledby="dcg-atlas-certs">
      <h2 id="dcg-atlas-certs" class="text-sm font-semibold text-ink">
        {t(locale, 'workspace.inCertifications')}
      </h2>
      <ul class="mt-3 grid gap-3 sm:grid-cols-2">
        {#each relatedCertsMeta as cert (cert.id)}
          <li>
            <a
              href={certHref(locale, cert.id)}
              class="flex items-start gap-2 rounded-card border border-cert-border bg-cert-soft p-3 hover:border-cert"
            >
              <Award class="mt-0.5 size-4 shrink-0 text-cert" aria-hidden="true" focusable="false" />
              <span class="min-w-0">
                <span class="block font-mono text-xs text-cert">{cert.code}</span>
                <span class="block text-sm text-ink">{cert.title}</span>
              </span>
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/if}
</section>
