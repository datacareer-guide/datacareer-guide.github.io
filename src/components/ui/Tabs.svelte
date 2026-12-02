<script lang="ts">
  import { Tabs as TabsPrimitive } from 'bits-ui';
  import type { Snippet } from 'svelte';
  import { cn } from '../../lib/utils';

  export type TabItem = {
    value: string;
    label: string;
    /** Optional right-aligned counter, rendered tabular so columns line up. */
    count?: number | string;
  };

  type Props = {
    /** Tab order and labels. The value of the first item is the default. */
    items: TabItem[];
    value?: string;
    /** Rendered inside the active panel. */
    children: Snippet;
    class?: string;
    listClass?: string;
  };

  let {
    items,
    value = $bindable(items[0]?.value ?? ''),
    children,
    class: className = '',
    listClass = '',
  }: Props = $props();
</script>

<TabsPrimitive.Root bind:value class={cn('flex min-w-0 flex-col gap-4', className)}>
  <TabsPrimitive.List
    class={cn(
      'flex min-w-0 flex-wrap items-center gap-1 border-b border-border',
      listClass,
    )}
  >
    {#each items as item (item.value)}
      <TabsPrimitive.Trigger
        value={item.value}
        class={cn(
          'relative inline-flex items-center gap-2 rounded-t-control px-3 py-2',
          'text-sm font-medium text-ink-secondary',
          '-mb-px min-h-10 border-b-2 border-transparent coarse:min-h-11',
          'hover:text-ink',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          'data-[state=active]:border-accent data-[state=active]:text-ink',
          'disabled:pointer-events-none disabled:opacity-55',
        )}
      >
        {item.label}
        {#if item.count !== undefined}
          <span class="tabular-nums text-xs text-ink-muted">{item.count}</span>
        {/if}
      </TabsPrimitive.Trigger>
    {/each}
  </TabsPrimitive.List>

  <!--
    One panel keyed to the bound value: `bind:value` guarantees it is always the
    active tab, so the same snippet renders whichever panel is selected while
    `role="tabpanel"` and `aria-labelledby` stay correct.
  -->
  <TabsPrimitive.Content
    value={value}
    class="min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
  >
    {@render children()}
  </TabsPrimitive.Content>
</TabsPrimitive.Root>
