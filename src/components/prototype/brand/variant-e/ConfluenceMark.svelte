<script lang="ts">
  export type MarkVariant = 'paper' | 'ink' | 'mono-dark' | 'mono-light';

  interface Props {
    size?: number;
    fg?: string;
    accent?: string;
    bg?: string;
    radius?: string;
    animate?: boolean;
    label?: string;
    // Direction B specimen API, carried over so every size, frame, clearspace and lockup
    // position of the manual survives the re-skin unchanged.
    variant?: MarkVariant;
    framed?: boolean;
    rounded?: 'square' | 'avatar' | 'circle';
    showClearspace?: boolean;
  }

  let {
    size = 32,
    fg = 'currentColor',
    accent = '#a51c30',
    bg = 'transparent',
    radius = '0',
    animate = false,
    label = '',
    variant,
    framed = false,
    rounded = 'square',
    showClearspace = false,
  }: Props = $props();

  const palette = $derived.by(() => {
    switch (variant) {
      case 'ink':
        return { plate: '#17150f', fg: '#ebe9e5', accent: '#c8465a' };
      case 'mono-dark':
        return { plate: '#ebe9e5', fg: '#17150f', accent: '#17150f' };
      case 'mono-light':
        return { plate: '#17150f', fg: '#ebe9e5', accent: '#ebe9e5' };
      case 'paper':
        return { plate: '#ebe9e5', fg: '#17150f', accent: '#a51c30' };
      default:
        return undefined;
    }
  });

  const markFg = $derived(palette ? palette.fg : fg);
  const markAccent = $derived(palette ? palette.accent : accent);
  const plateFill = $derived(palette ? palette.plate : bg);
  const frameRadius = $derived(rounded === 'circle' ? 16 : rounded === 'avatar' ? 4 : 0);
  const rectRx = $derived(palette && framed ? frameRadius : radius === '50%' ? 16 : 4);
  const viewBox = $derived(showClearspace ? '-8 -8 48 48' : '0 0 32 32');
  // At 16 px the 2.75u stroke lands under 1.5 device px: the two tributaries merge into a single arrow and the
  // wine node disappears. Small sizes get drawn heavier so the mark still reads as a mark in a tab.
  const small = $derived(size <= 20);
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  {viewBox}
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
  {#if showClearspace}
    <rect x="-8" y="-8" width="48" height="48" fill={plateFill} />
    <rect
      x="-7.5"
      y="-7.5"
      width="47"
      height="47"
      fill="none"
      stroke="#cdc7ba"
      stroke-width="1"
    />
    <rect
      x="0"
      y="0"
      width="32"
      height="32"
      fill="none"
      stroke="#a51c30"
      stroke-width="0.9"
      stroke-dasharray="2 2"
    />
  {:else if framed || bg !== 'transparent'}
    <rect width="32" height="32" rx={rectRx} fill={plateFill} />
  {/if}

  <!-- Upper tributary: structured career tracks (a linhagem herdada) -->
  <path
    class="stream stream--upper"
    pathLength="100"
    d="M 5.5 8.5 H 12.5 L 20 16"
    fill="none"
    stroke={markFg}
    stroke-width={small ? 3.5 : 2.75}
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <!-- Lower tributary: atomic reference notes -->
  <path
    class="stream stream--lower"
    pathLength="100"
    d="M 5.5 23.5 H 12.5 L 20 16"
    fill="none"
    stroke={markFg}
    stroke-width={small ? 3.5 : 2.75}
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <!-- Shared lineage stem -->
  <path
    class="stream stream--stem"
    pathLength="100"
    d="M 19.5 16 H 24.5"
    fill="none"
    stroke={markFg}
    stroke-width={small ? 3.5 : 2.75}
    stroke-linecap="round"
  />

  <!-- Origin anchors -->
  <circle class="node-origin" cx="5.5" cy="8.5" r={small ? 1.95 : 1.75} fill={markFg} />
  <circle class="node-origin" cx="5.5" cy="23.5" r={small ? 1.95 : 1.75} fill={markFg} />

  <!-- Terminal verified capability node: the one wine accent -->
  <circle class="node-target" cx={small ? 25.2 : 25.5} cy="16" r={small ? 3.7 : 3.4} fill={markAccent} />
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
