<script lang="ts">
  /**
   * Radius-1 ego network for one note. Edges are drawn in SVG; the nodes are
   * real anchors layered on top, so keyboard users and screen readers get
   * normal links instead of SVG hit-testing.
   */
  import { t, type Locale } from '@/lib/i18n';
  import type { LocalGraphData, LocalGraphEdge, LocalGraphNode, LocalGraphNodeKind } from '@/lib/graph';
  import { cn } from '@/lib/utils';

  let { data, locale }: { data: LocalGraphData; locale: Locale } = $props();

  const VIEW_WIDTH = 600;
  const VIEW_HEIGHT = 500;
  const OFFSET_X = VIEW_WIDTH / 2;
  const OFFSET_Y = VIEW_HEIGHT / 2;

  const allNodes: LocalGraphNode[] = $derived([data.center, ...data.nodes]);
  const positionById: Map<string, LocalGraphNode> = $derived(
    new Map(allNodes.map((node) => [node.id, node] as const)),
  );

  function leftPercent(x: number): string {
    return `${(((x + OFFSET_X) / VIEW_WIDTH) * 100).toFixed(2)}%`;
  }

  function topPercent(y: number): string {
    return `${(((y + OFFSET_Y) / VIEW_HEIGHT) * 100).toFixed(2)}%`;
  }

  function edgePath(edge: LocalGraphEdge): string {
    const source = positionById.get(edge.source);
    const target = positionById.get(edge.target);
    if (source === undefined || target === undefined) return '';

    const x1 = source.x + OFFSET_X;
    const y1 = source.y + OFFSET_Y;
    const x2 = target.x + OFFSET_X;
    const y2 = target.y + OFFSET_Y;
    return `M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`;
  }

  function kindLabel(kind: LocalGraphNodeKind): string {
    switch (kind) {
      case 'center':
        return locale === 'en' ? 'This note' : 'Esta nota';
      case 'outgoing':
        return t(locale, 'workspace.outgoingLinks');
      case 'incoming':
        return t(locale, 'workspace.backlinks');
      case 'track':
        return t(locale, 'workspace.inTracks');
      case 'cert':
        return t(locale, 'workspace.inCertifications');
    }
  }

  function nodeClass(kind: LocalGraphNodeKind): string {
    switch (kind) {
      case 'center':
        return 'border-accent bg-accent-soft text-ink font-medium';
      case 'outgoing':
        return 'border-border bg-bg text-ink-secondary';
      case 'incoming':
        return 'border-branch-border bg-branch-soft text-branch';
      case 'track':
        return 'border-branch-border bg-surface text-ink-secondary';
      case 'cert':
        return 'border-cert-border bg-cert-soft text-cert';
    }
  }
</script>

<figure class="m-0 flex flex-col gap-3">
  <figcaption class="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
    <span class="inline-flex items-center gap-1.5">
      <span aria-hidden="true">→</span>
      {t(locale, 'workspace.outgoingLinks')}
    </span>
    <span class="inline-flex items-center gap-1.5">
      <span aria-hidden="true">←</span>
      {t(locale, 'workspace.backlinks')}
    </span>
    <span class="inline-flex items-center gap-1.5">
      <span aria-hidden="true">◇</span>
      {t(locale, 'workspace.usedIn')}
    </span>
  </figcaption>

  {#if data.isEmpty}
    <p class="text-sm text-ink-muted">{t(locale, 'workspace.noneYet')}</p>
  {:else}
    <div
      class="relative w-full overflow-hidden rounded-panel border border-border bg-surface"
      style={`aspect-ratio: ${VIEW_WIDTH} / ${VIEW_HEIGHT};`}
    >
      <svg
        class="absolute inset-0 h-full w-full"
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        aria-hidden="true"
        focusable="false"
      >
        {#each data.edges as edge (edge.id)}
          <path
            d={edgePath(edge)}
            fill="none"
            stroke-width="1"
            stroke-dasharray={edge.direction === 'reference' ? '3 3' : undefined}
            class="stroke-border-strong"
          ></path>
        {/each}
      </svg>

      {#each allNodes as node (node.id)}
        <a
          href={node.href}
          aria-label={`${kindLabel(node.kind)}: ${node.title}`}
          style={`left: ${leftPercent(node.x)}; top: ${topPercent(node.y)};`}
          class={cn(
            'absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center',
            'max-w-[9rem] rounded-chip border px-2 py-1 text-center text-xs leading-5',
            'hover:border-accent hover:text-ink',
            node.kind === 'center' ? 'max-w-[11rem]' : undefined,
            nodeClass(node.kind),
          )}
        >
          <span class="truncate">{node.title}</span>
        </a>
      {/each}
    </div>
  {/if}
</figure>
