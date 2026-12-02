<script lang="ts">
  export type SealPolarity = 'paper' | 'ink' | 'wine' | 'mono';

  interface Props {
    polarity?: SealPolarity;
    size?: number;
    animateStroke?: boolean;
    label?: string;
  }

  let {
    polarity = 'paper',
    size = 64,
    animateStroke = false,
    label = 'Selo tipográfico DCG — Data Career Guide',
  }: Props = $props();

  const palette = $derived.by(() => {
    switch (polarity) {
      case 'ink':
        return {
          block: '#f6f1e7',
          glyphs: '#17130f',
          foot: '#a51c30',
          gap: '#17130f',
          keyline: '#cfc0a8',
        };
      case 'wine':
        return {
          block: '#f6f1e7',
          glyphs: '#17130f',
          foot: '#17130f',
          gap: '#a51c30',
          keyline: '#f6f1e7',
        };
      case 'mono':
        return {
          block: '#17130f',
          glyphs: '#ffffff',
          foot: '#17130f',
          gap: '#ffffff',
          keyline: '#17130f',
        };
      case 'paper':
      default:
        return {
          block: '#17130f',
          glyphs: '#f6f1e7',
          foot: '#a51c30',
          gap: '#f6f1e7',
          keyline: '#a51c30',
        };
    }
  });
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 64 64"
  width={size}
  height={size}
  role="img"
  aria-label={label}
  class="dcg-seal"
  class:is-animated={animateStroke}
>
  <rect x="0" y="0" width="64" height="48" fill={palette.block} />
  <rect x="0" y="48" width="64" height="4" fill={palette.gap} />
  <rect x="0" y="52" width="64" height="12" fill={palette.foot} />

  <g fill={palette.glyphs}>
    <!-- D: crisp geometric-editorial stem & bowl (x=6..21, y=10..38) -->
    <path
      fill-rule="evenodd"
      d="M6 10 H15 C19 10 21 12.8 21 17.5 V30.5 C21 35.2 19 38 15 38 H6 Z M10 13.5 V34.5 H14.4 C16.4 34.5 17 33 17 30.2 V17.8 C17 15 16.4 13.5 14.4 13.5 Z"
    />
    <!-- C: wide-aperture geometric-editorial C (x=25..39, y=10..38) -->
    <path
      d="M39 17 H35.2 V13.5 H29 V34.5 H35.2 V31 H39 V34.5 C39 36.8 37.5 38 35 38 H28.8 C26.2 38 25 36.4 25 33.8 V14.2 C25 11.6 26.2 10 28.8 10 H35 C37.5 10 39 11.2 39 13.5 Z"
    />
    <!-- G: geometric-editorial G with clear crossbar (x=43..58, y=10..38) -->
    <path
      d="M58 16.5 H54.2 V13.5 H47 V34.5 H54.2 V26.5 H50 V23 H58 V38 H46.8 C44.2 38 43 36.4 43 33.8 V14.2 C43 11.6 44.2 10 46.8 10 H54.4 C56.8 10 58 11.2 58 13.5 Z"
    />
  </g>

  {#if animateStroke}
    <rect
      class="seal-register-stroke"
      x="1"
      y="1"
      width="62"
      height="62"
      fill="none"
      stroke={palette.keyline}
      stroke-width="1.5"
    />
  {/if}
</svg>

<style>
  .dcg-seal {
    display: block;
    flex-shrink: 0;
  }

  .seal-register-stroke {
    stroke-dasharray: 248;
    stroke-dashoffset: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    .dcg-seal.is-animated .seal-register-stroke {
      stroke-dashoffset: 248;
      animation: seal-trace 900ms cubic-bezier(0.16, 1, 0.3, 1) 120ms forwards;
    }
  }

  @keyframes seal-trace {
    to {
      stroke-dashoffset: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .dcg-seal.is-animated .seal-register-stroke {
      animation: none;
      stroke-dashoffset: 0;
    }
  }
</style>
