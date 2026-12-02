<script lang="ts">
  /**
   * The prerequisite plate: rails, stops, one stop in focus. Presentational —
   * the page supplies geometry and labels; this component only draws and names
   * them. Used by the landing page and, later, by the track page.
   */
  export interface PlateRail {
    id: string;
    label: string;
    path: string;
    stops: { x: number; y: number }[];
  }

  export interface PlateFocus {
    x: number;
    y: number;
    label: string;
  }

  interface Props {
    rails: PlateRail[];
    focus?: PlateFocus | null;
    caption?: string;
    viewBox?: string;
    label?: string;
  }

  let { rails, focus = null, caption = '', viewBox = '0 0 620 250', label = '' }: Props = $props();
</script>

<figure class="plate">
  <svg {viewBox} role="img" aria-label={label}>
    {#each rails as rail (rail.id)}
      <g class="rail">
        <path d={rail.path} />
        {#each rail.stops as stop, index (index)}
          <circle cx={stop.x} cy={stop.y} r="4" />
        {/each}
      </g>
      <text class="rail-label" x="28" y={rail.stops[0] ? rail.stops[0].y - 18 : 0}>{rail.label}</text>
    {/each}

    {#if focus}
      <circle class="here" cx={focus.x} cy={focus.y} r="7" />
      <text class="focus-label" x={focus.x + 16} y={focus.y - 16}>{focus.label}</text>
    {/if}
  </svg>

  {#if caption}
    <figcaption>{caption}</figcaption>
  {/if}
</figure>

<style>
  .plate {
    margin: 0;
    padding-block-end: clamp(1rem, 3vw, 2.5rem);
  }

  svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .rail path {
    fill: none;
    stroke: var(--border);
    stroke-width: 1.4;
  }

  .rail circle {
    fill: var(--bg);
    stroke: var(--ink-muted);
    stroke-width: 1.4;
  }

  .here {
    fill: var(--accent);
    stroke: none;
  }

  .rail-label {
    fill: var(--ink-secondary);
    font-family: var(--font-sans), sans-serif;
    font-size: 13px;
  }

  .focus-label {
    fill: var(--accent);
    font-family: var(--font-serif), serif;
    font-size: 13.5px;
  }

  figcaption {
    margin-block-start: 0.75rem;
    max-width: 46ch;
    font-family: var(--font-serif), serif;
    font-style: italic;
    font-size: 0.875rem;
    color: var(--ink-muted);
  }
</style>
