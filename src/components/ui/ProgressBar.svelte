<script lang="ts">
  import { cn } from '../../lib/utils';

  type Props = {
    /** Completed units. Clamped into `0..max`. */
    value: number;
    max?: number;
    /**
     * Accessible name. When omitted the caller must supply one (`aria-label`
     * cannot be spread here, so pass `label` — silence is better than "50%").
     */
    label?: string;
    /** Show the `value / max` readout next to the bar. */
    showValue?: boolean;
    /** Render the bar in the done colour instead of the progress colour. */
    tone?: 'progress' | 'done';
    class?: string;
  };

  let {
    value,
    max = 100,
    label,
    showValue = false,
    tone = 'progress' as const,
    class: className = '',
  }: Props = $props();

  const safeMax = $derived(max > 0 ? max : 1);
  const clamped = $derived(Math.min(Math.max(value, 0), safeMax));
  const percent = $derived((clamped / safeMax) * 100);

  const track = $derived(
    tone === 'done'
      ? 'bg-done-soft border-done-border'
      : 'bg-progress-soft border-progress-border',
  );
  const fill = $derived(tone === 'done' ? 'bg-done' : 'bg-progress');
</script>

<div class={cn('flex min-w-0 flex-col gap-1.5', className)}>
  {#if showValue || label}
    <div class="flex items-baseline justify-between gap-3">
      {#if label}
        <span class="truncate text-xs font-medium text-ink-secondary">{label}</span>
      {/if}
      {#if showValue}
        <span class="tabular-nums shrink-0 text-xs text-ink-muted">
          {clamped}<span class="mx-0.5" aria-hidden="true">/</span>{safeMax}
        </span>
      {/if}
    </div>
  {/if}

  <div
    role="progressbar"
    aria-label={label}
    aria-valuenow={clamped}
    aria-valuemin={0}
    aria-valuemax={safeMax}
    aria-valuetext={label ? `${label}: ${clamped} of ${safeMax}` : `${clamped} of ${safeMax}`}
    class={cn('h-1.5 w-full overflow-hidden rounded-chip border', track)}
  >
    <div class={cn('h-full rounded-chip', fill)} style={`width: ${percent}%`}></div>
  </div>
</div>
