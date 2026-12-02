<script lang="ts">
  import { Dialog as DialogPrimitive } from 'bits-ui';
  import type { Snippet } from 'svelte';
  import { cn } from '../../lib/utils';

  /**
   * bits-ui supplies the hard parts: focus trap, Escape dismissal, scroll lock,
   * `aria-modal`, and returning focus to the trigger on close.
   */
  type Props = {
    open?: boolean;
    title: string;
    description?: string;
    /** Optional element that opens the dialog. Omit to drive `open` yourself. */
    trigger?: Snippet;
    /** Body content. */
    children: Snippet;
    /** Extra classes for the content panel. */
    class?: string;
    /** Accessible name for the close control. */
    closeLabel?: string;
  };

  let {
    open = $bindable(false),
    title,
    description,
    trigger,
    children,
    class: className = '',
    closeLabel = 'Close dialog',
  }: Props = $props();
</script>

<DialogPrimitive.Root bind:open>
  {#if trigger}
    <DialogPrimitive.Trigger>
      {@render trigger()}
    </DialogPrimitive.Trigger>
  {/if}

  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay
      class="fixed inset-0 z-50 bg-[color-mix(in_oklab,var(--ink)_55%,transparent)] backdrop-blur-[1px]"
    />

    <DialogPrimitive.Content
      class={cn(
        'fixed left-1/2 top-1/2 z-50 w-[min(calc(100vw-2rem),32rem)] -translate-x-1/2 -translate-y-1/2',
        'rounded-panel border border-border-strong bg-surface p-6',
        'shadow-[0_1px_2px_rgba(15,23,42,0.08)]',
        'focus-visible:outline-none',
        className,
      )}
    >
      <DialogPrimitive.Title class="text-base font-semibold tracking-[-0.01em] text-ink">
        {title}
      </DialogPrimitive.Title>

      {#if description}
        <DialogPrimitive.Description class="mt-1.5 text-sm leading-6 text-ink-secondary">
          {description}
        </DialogPrimitive.Description>
      {/if}

      <div class="mt-4 text-sm leading-6 text-ink-secondary">
        {@render children()}
      </div>

      <DialogPrimitive.Close
        aria-label={closeLabel}
        class={cn(
          'absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-control',
          'text-ink-muted hover:bg-surface-muted hover:text-ink',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          'coarse:size-11',
        )}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="size-4"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
</DialogPrimitive.Root>
