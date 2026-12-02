<script lang="ts">
  /**
   * The search affordance: plain text with a magnifier, no box, no keycap chip.
   * The shortcut is announced through `aria-keyshortcuts`, not drawn.
   */
  interface Props {
    label: string;
    shortcut?: string;
    onclick?: () => void;
  }

  let { label, shortcut, onclick }: Props = $props();
</script>

<button
  type="button"
  {onclick}
  aria-haspopup="dialog"
  aria-keyshortcuts={shortcut}
  class="inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] text-ink-muted hover:text-ink"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    class="size-4 shrink-0"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
  <span class="hidden sm:inline">{label}</span>
</button>
