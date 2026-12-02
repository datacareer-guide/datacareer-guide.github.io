<script lang="ts">
  interface Props {
    size?: number;
    ink?: string;
    accent?: string;
    mono?: boolean;
    animated?: boolean;
    label?: string;
  }

  let {
    size = 32,
    ink = 'currentColor',
    accent = 'var(--vc-accent, #256f82)',
    mono = false,
    animated = false,
    label = 'Bitola',
  }: Props = $props();

  let datumFill = $derived(mono ? ink : accent);
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 32 32"
  width={size}
  height={size}
  role="img"
  aria-label={label}
  class:bitola-mark-animated={animated}
  class="bitola-mark"
>
  <rect class="bm-rail bm-rail-top" x="2" y="4" width="28" height="4" fill={ink} />
  <rect class="bm-jaw bm-jaw-left" x="2" y="8" width="6" height="10" fill={ink} />
  <rect class="bm-datum" x="12" y="12" width="8" height="8" fill={datumFill} />
  <rect class="bm-jaw bm-jaw-right" x="24" y="14" width="6" height="10" fill={ink} />
  <rect class="bm-rail bm-rail-bottom" x="2" y="24" width="28" height="4" fill={ink} />
</svg>

<style>
  .bitola-mark {
    display: block;
    flex-shrink: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    .bitola-mark-animated .bm-rail-top {
      animation: bm-settle-top 460ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .bitola-mark-animated .bm-rail-bottom {
      animation: bm-settle-bottom 460ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .bitola-mark-animated .bm-datum {
      transform-origin: center;
      animation: bm-datum-lock 480ms cubic-bezier(0.16, 1, 0.3, 1) 120ms both;
    }

    .bitola-mark-animated:hover .bm-jaw-left {
      transform: translateX(2px);
    }

    .bitola-mark-animated:hover .bm-jaw-right {
      transform: translateX(-2px);
    }

    .bm-jaw {
      transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    }
  }

  @keyframes bm-settle-top {
    from {
      transform: translateY(-3px);
      opacity: 0.72;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }

  @keyframes bm-settle-bottom {
    from {
      transform: translateY(3px);
      opacity: 0.72;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }

  @keyframes bm-datum-lock {
    from {
      transform: scale(0.95);
      opacity: 0.7;
    }
    to {
      transform: none;
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bitola-mark-animated .bm-rail-top,
    .bitola-mark-animated .bm-rail-bottom,
    .bitola-mark-animated .bm-datum {
      animation: none;
    }

    .bm-jaw {
      transition: none;
    }
  }
</style>
