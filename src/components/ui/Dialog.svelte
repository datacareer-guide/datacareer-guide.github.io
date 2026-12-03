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
      class="fixed inset-0 z-50 bg-[color-mix(in_oklab,var(--ink)_45%,transparent)]"
    />

    <DialogPrimitive.Content
      class={cn(
        'fixed left-1/2 top-1/2 z-50 w-[min(calc(100vw-2rem),32rem)] -translate-x-1/2 -translate-y-1/2',
        'bg-bg p-8',
        'shadow-[0_30px_80px_-40px_rgba(23,19,15,0.55)]',
        'focus-visible:outline-none',
        className,
      )}
    >
      <DialogPrimitive.Title class="font-serif text-xl text-ink">
        {title}
      </DialogPrimitive.Title>

      {#if description}
        <DialogPrimitive.Description class="t-small mt-1.5 text-ink-secondary">
          {description}
        </DialogPrimitive.Description>
      {/if}

      <div class="mt-6 text-ink-secondary">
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
