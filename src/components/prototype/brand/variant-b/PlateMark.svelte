<script lang="ts">
  export type MarkVariant = 'paper' | 'ink' | 'mono-dark' | 'mono-light';

  interface Props {
    size?: number;
    variant?: MarkVariant;
    framed?: boolean;
    rounded?: 'square' | 'avatar' | 'circle';
    showClearspace?: boolean;
    label?: string;
  }

  let {
    size = 32,
    variant = 'paper',
    framed = false,
    rounded = 'square',
    showClearspace = false,
    label = 'Símbolo esquemático Data Career Guide',
  }: Props = $props();

  const colors = $derived.by(() => {
    switch (variant) {
      case 'ink':
        return {
          bg: '#17130f',
          rail: '#f6f1e7',
          stopFill: '#17130f',
          accent: '#a51c30',
        };
      case 'mono-dark':
        return {
          bg: '#f6f1e7',
          rail: '#17130f',
          stopFill: '#f6f1e7',
          accent: '#17130f',
        };
      case 'mono-light':
        return {
          bg: '#17130f',
          rail: '#f6f1e7',
          stopFill: '#17130f',
          accent: '#f6f1e7',
        };
      case 'paper':
      default:
        return {
          bg: '#f6f1e7',
          rail: '#17130f',
          stopFill: '#f6f1e7',
          accent: '#a51c30',
        };
    }
  });

  const frameRadius = $derived(rounded === 'circle' ? 16 : rounded === 'avatar' ? 4 : 0);
  const viewBox = $derived(showClearspace ? '-8 -8 48 48' : '0 0 32 32');
</script>

<svg
  {viewBox}
  width={size}
  height={size}
  role="img"
  aria-label={label}
  class="plate-mark"
>
  {#if showClearspace}
    <rect x="-8" y="-8" width="48" height="48" fill={colors.bg} />
    <rect
      x="-7.5"
      y="-7.5"
      width="47"
      height="47"
      fill="none"
      stroke="#cfc0a8"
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
  {:else if framed}
    <rect x="0" y="0" width="32" height="32" rx={frameRadius} fill={colors.bg} />
  {/if}

  <g fill="none" stroke={colors.rail} stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 9 H28" />
    <path d="M4 23 H28" />
    <path d="M9 23 L23 9" />
  </g>

  <circle cx="9" cy="23" r="3" fill={colors.stopFill} stroke={colors.rail} stroke-width="2.4" />
  <circle cx="23" cy="9" r="4.5" fill={colors.accent} />
</svg>

<style>
  .plate-mark {
    display: block;
    flex-shrink: 0;
  }
</style>
