<script lang="ts">
  /**
   * Radius-1 ego network for one note, drawn in the manual's diagram language:
   * a dot per node, a curve per edge, the label beside the dot. Edges are SVG;
   * nodes are real anchors layered on top, so keyboard users and screen readers
   * get normal links instead of SVG hit-testing. Shape, not only colour, tells
   * the kinds apart.
   */
  import { t, type Locale } from '@/lib/i18n';
  import type { LocalGraphData, LocalGraphEdge, LocalGraphNode, LocalGraphNodeKind } from '@/lib/graph';

  let { data, locale }: { data: LocalGraphData; locale: Locale } = $props();

  const PAD = 96;

  /**
   * The stage is the bounding box of the real node positions, not a fixed
   * canvas: the graph then fills the space instead of floating in a hole.
   */
  const bounds = $derived.by(() => {
    const nodes = [data.center, ...data.nodes];
    const xs = nodes.map((node) => node.x);
    const ys = nodes.map((node) => node.y);
    const minX = Math.min(...xs, 0) - PAD;
    const maxX = Math.max(...xs, 0) + PAD;
    const minY = Math.min(...ys, 0) - PAD;
    const maxY = Math.max(...ys, 0) + PAD;
    return { minX, minY, width: maxX - minX, height: maxY - minY };
  });

  const allNodes: LocalGraphNode[] = $derived([data.center, ...data.nodes]);
  const positionById: Map<string, LocalGraphNode> = $derived(
    new Map(allNodes.map((node) => [node.id, node] as const)),
  );

  function leftPercent(x: number): string {
    return `${(((x - bounds.minX) / bounds.width) * 100).toFixed(2)}%`;
  }

  function topPercent(y: number): string {
    return `${(((y - bounds.minY) / bounds.height) * 100).toFixed(2)}%`;
  }

  /** A gentle curve, bent a quarter of the way across, never a straight rule. */
  function edgePath(edge: LocalGraphEdge): string {
    const source = positionById.get(edge.source);
    const target = positionById.get(edge.target);
    if (source === undefined || target === undefined) return '';

    const x1 = source.x - bounds.minX;
    const y1 = source.y - bounds.minY;
    const x2 = target.x - bounds.minX;
    const y2 = target.y - bounds.minY;

    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy) || 1;
    const bend = Math.min(length * 0.14, 26);

    const controlX = midX + (-dy / length) * bend;
    const controlY = midY + (dx / length) * bend;

    return `M${x1.toFixed(1)},${y1.toFixed(1)} Q${controlX.toFixed(1)},${controlY.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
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
</script>

<figure class="graph">
  <figcaption class="legend t-small">
    <span><span class="mark mark-out" aria-hidden="true"></span>{t(locale, 'workspace.outgoingLinks')}</span>
    <span><span class="mark mark-in" aria-hidden="true"></span>{t(locale, 'workspace.backlinks')}</span>
    <span><span class="mark mark-square" aria-hidden="true"></span>{t(locale, 'workspace.usedIn')}</span>
  </figcaption>

  {#if data.isEmpty}
    <p class="t-small empty">{t(locale, 'workspace.noneYet')}</p>
  {:else}
    <div class="stage" style={`aspect-ratio: ${bounds.width} / ${bounds.height};`}>
      <svg
        class="edges"
        viewBox={`0 0 ${bounds.width} ${bounds.height}`}
        aria-hidden="true"
        focusable="false"
      >
        {#each data.edges as edge (edge.id)}
          <path
            d={edgePath(edge)}
            fill="none"
            stroke-dasharray={edge.direction === 'reference' ? '3 4' : undefined}
          ></path>
        {/each}
      </svg>

      {#each allNodes as node (node.id)}
        <a
          href={node.href}
          aria-label={`${kindLabel(node.kind)}: ${node.title}`}
          style={`left: ${leftPercent(node.x)}; top: ${topPercent(node.y)};`}
          class="node"
          class:center={node.kind === 'center'}
          class:out={node.kind === 'outgoing'}
          class:inbound={node.kind === 'incoming'}
          class:square={node.kind === 'track' || node.kind === 'cert'}
        >
          <span class="dot" aria-hidden="true"></span>
          <span class="label">{node.title}</span>
        </a>
      {/each}
    </div>
  {/if}
</figure>

<style>
  .graph {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 0.9rem;
    color: var(--ink-muted);
  }

  .legend span {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }

  .mark {
    display: inline-block;
    inline-size: 7px;
    block-size: 7px;
  }

  .mark-out {
    border: 1.4px solid var(--ink-muted);
    border-radius: 50%;
  }

  .mark-in {
    background-color: var(--ink-muted);
    border-radius: 50%;
  }

  .mark-square {
    background-color: var(--ink-muted);
  }

  .stage {
    position: relative;
    inline-size: 100%;
    background-color: var(--surface);
  }

  .edges {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
  }

  .edges path {
    stroke: var(--border-strong);
    stroke-width: 1.1;
  }

  .node {
    position: absolute;
    display: inline-flex;
    align-items: flex-start;
    gap: 0.4rem;
    max-inline-size: 9.5rem;
    transform: translate(-2px, -50%);
    color: var(--ink-secondary);
  }

  .node .dot {
    margin-block-start: 0.35rem;
    flex: none;
    inline-size: 7px;
    block-size: 7px;
  }

  .node.out .dot {
    border: 1.4px solid var(--ink-muted);
    border-radius: 50%;
  }

  .node.inbound .dot {
    background-color: var(--ink-muted);
    border-radius: 50%;
  }

  .node.square .dot {
    background-color: var(--ink-muted);
  }

  .node.center {
    color: var(--ink);
    max-inline-size: 11rem;
    transform: translate(-2px, -50%);
  }

  .node.center .dot {
    inline-size: 9px;
    block-size: 9px;
    background-color: var(--accent);
    border-radius: 50%;
  }

  .node .label {
    font-size: 0.8125rem;
    line-height: 1.25;
  }

  .node.center .label {
    font-family: var(--font-serif), serif;
    font-size: 0.9375rem;
    font-weight: 600;
  }

  .node:hover .label {
    color: var(--accent);
  }

  .empty {
    margin: 0;
    color: var(--ink-muted);
  }
</style>
