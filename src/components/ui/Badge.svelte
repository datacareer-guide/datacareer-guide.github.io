<script lang="ts">
  import type { Snippet } from 'svelte';
  import { tv, type VariantProps } from 'tailwind-variants';
  import { cn } from '../../lib/utils';

  /**
   * A badge is a label, not a control. It never carries state on colour alone:
   * every variant is paired with text (and, for status, a glyph the caller
   * supplies inside the default snippet).
   */
  export const badgeVariants = tv({
    base: [
      'inline-flex max-w-full items-center gap-1.5 align-middle',
      'rounded-chip border px-2 py-0.5',
      'text-xs font-medium leading-5 tracking-[0.01em]',
      'whitespace-nowrap',
    ],
    variants: {
      variant: {
        default: 'border-border bg-surface-muted text-ink-secondary',
        accent: 'border-accent-border bg-accent-soft text-accent',
        done: 'border-done-border bg-done-soft text-done',
        progress: 'border-progress-border bg-progress-soft text-progress',
        branch: 'border-branch-border bg-branch-soft text-branch',
        cert: 'border-cert-border bg-cert-soft text-cert',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  });

  type Variants = VariantProps<typeof badgeVariants>;

  type Props = {
    variant?: Variants['variant'];
    /** Renders the badge as a link when set. */
    href?: string;
    /** Machine-readable value behind the label (e.g. a 101/201/301 code). */
    title?: string;
    class?: string;
    children: Snippet;
  };

  let {
    variant = 'default' as const,
    href,
    title,
    class: className = '',
    children,
  }: Props = $props();

  const classes = $derived(cn(badgeVariants({ variant }), className));
</script>

{#if href}
  <a {href} {title} class={classes}>{@render children()}</a>
{:else}
  <span {title} class={classes}>{@render children()}</span>
{/if}
