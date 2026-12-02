<script lang="ts">
  interface Props {
    size?: number;
    fg?: string;
    accent?: string;
    bg?: string;
    radius?: string;
    animate?: boolean;
    label?: string;
  }

  let {
    size = 32,
    fg = 'currentColor',
    accent = '#1d5c3b',
    bg = 'transparent',
    radius = '0',
    animate = false,
    label = '',
  }: Props = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 32 32"
  width={size}
  height={size}
  class="confluence-mark"
  class:is-animated={animate}
  role={label ? 'img' : undefined}
  aria-label={label || undefined}
  aria-hidden={label ? undefined : 'true'}
  focusable="false"
  style:--mark-radius={radius}
>
  {#if bg !== 'transparent'}
    <rect width="32" height="32" rx={radius === '50%' ? 16 : 4} fill={bg} />
  {/if}

  <!-- Upper tributary: structured career tracks -->
  <path
    class="stream stream--upper"
    pathLength="100"
    d="M 5.5 8.5 H 12.5 L 20 16"
    fill="none"
    stroke={fg}
    stroke-width="2.75"
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <!-- Lower tributary: atomic reference notes -->
  <path
    class="stream stream--lower"
    pathLength="100"
    d="M 5.5 23.5 H 12.5 L 20 16"
    fill="none"
    stroke={fg}
    stroke-width="2.75"
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <!-- Shared lineage stem -->
  <path
    class="stream stream--stem"
    pathLength="100"
    d="M 19.5 16 H 24.5"
    fill="none"
    stroke={fg}
    stroke-width="2.75"
    stroke-linecap="round"
  />

  <!-- Origin anchors -->
  <circle class="node-origin" cx="5.5" cy="8.5" r="1.75" fill={fg} />
  <circle class="node-origin" cx="5.5" cy="23.5" r="1.75" fill={fg} />

  <!-- Terminal verified capability node -->
  <circle class="node-target" cx="25.5" cy="16" r="3.4" fill={accent} />
</svg>

<style>
  .confluence-mark {
    display: inline-block;
    flex-shrink: 0;
    vertical-align: middle;
    border-radius: var(--mark-radius, 0);
  }

  @media (prefers-reduced-motion: no-preference) {
    .confluence-mark.is-animated .stream {
      stroke-dasharray: 100;
      stroke-dashoffset: 100;
      animation: confluence-draw 720ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .confluence-mark.is-animated .stream--lower {
      animation-delay: 90ms;
    }

    .confluence-mark.is-animated .stream--stem {
      animation-delay: 190ms;
    }

    .confluence-mark.is-animated .node-target {
      transform-origin: 25.5px 16px;
      animation: node-settle 540ms cubic-bezier(0.16, 1, 0.3, 1) 200ms both;
    }
  }

  @keyframes confluence-draw {
    to {
      stroke-dashoffset: 0;
    }
  }

  @keyframes node-settle {
    from {
      opacity: 0.72;
      transform: scale(0.84);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .confluence-mark.is-animated .stream,
    .confluence-mark.is-animated .node-target {
      animation: none;
      stroke-dasharray: none;
      stroke-dashoffset: 0;
      opacity: 1;
      transform: none;
    }
  }
</style>
