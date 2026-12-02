<script lang="ts">
  import type { Snippet } from 'svelte';
  import { tv, type VariantProps } from 'tailwind-variants';
  import { cn } from '../../lib/utils';

  /**
   * `min-h-10` = 40px on pointer devices, `min-h-11` = 44px where the pointer
   * is coarse. Never smaller: a hit target is a promise, not a decoration.
   */
  export const buttonVariants = tv({
    base: [
      'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap',
      'rounded-control border text-sm font-medium',
      'transition-[background-color,border-color,color,box-shadow] duration-150',
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
      'disabled:pointer-events-none disabled:opacity-55',
      'coarse:min-h-11 min-h-10',
    ],
    variants: {
      variant: {
        primary: 'border-transparent bg-accent text-accent-fg hover:opacity-90 active:opacity-80',
        secondary: 'border-border bg-surface-muted text-ink hover:border-border-strong',
        outline: 'border-border-strong bg-bg text-ink hover:bg-surface-muted',
        ghost: 'border-transparent bg-transparent text-ink-secondary hover:bg-surface-muted hover:text-ink',
      },
      size: {
        sm: 'px-2.5 py-1 text-[0.8125rem] leading-5',
        md: 'px-3.5 py-1.5',
        icon: 'size-10 shrink-0 p-0 coarse:size-11',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  });

  type Variants = VariantProps<typeof buttonVariants>;

  type Props = {
    /** Visual weight. */
    variant?: Variants['variant'];
    /** Hit-target preset. */
    size?: Variants['size'];
    /** Renders an `<a>` when present, a `<button>` otherwise. */
    href?: string;
    /** `type` for the `<button>` form. Defaults to `button`, never submits by accident. */
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    /** Accessible name when the visible label is an icon only. */
    label?: string;
    title?: string;
    target?: string;
    rel?: string;
    class?: string;
    children: Snippet;
    onclick?: (event: MouseEvent) => void;
  };

  let {
    variant = 'primary' as const,
    size = 'md' as const,
    href,
    type = 'button',
    disabled = false,
    label,
    title,
    target,
    rel,
    class: className = '',
    children,
    onclick,
  }: Props = $props();

  const classes = $derived(cn(buttonVariants({ variant, size }), className));
</script>

{#if href}
  <a
    {href}
    {title}
    {target}
    rel={rel ?? (target === '_blank' ? 'noreferrer noopener' : undefined)}
    aria-label={label}
    aria-disabled={disabled || undefined}
    tabindex={disabled ? -1 : undefined}
    class={classes}
    {onclick}
  >
    {@render children()}
  </a>
{:else}
  <button
    {type}
    {disabled}
    {title}
    aria-label={label}
    class={classes}
    {onclick}
  >
    {@render children()}
  </button>
{/if}
