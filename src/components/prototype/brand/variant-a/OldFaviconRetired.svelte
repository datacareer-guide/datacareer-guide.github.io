<script lang="ts">
  interface Props {
    size?: number;
    label?: string;
  }

  let { size = 16, label = 'Ícone antigo aposentado DC' }: Props = $props();
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 32 32"
  width={size}
  height={size}
  role="img"
  aria-label={label}
  class="old-dc-mark"
>
  <rect width="32" height="32" rx="7" ry="7" fill="#0f172a" />
  <g fill="#ffffff">
    <!-- Vector approximation of retired rounded navy DC glyph -->
    <path
      fill-rule="evenodd"
      d="M6.4 10.2 H10.2 C12.9 10.2 14.3 12 14.3 16 C14.3 20 12.9 21.8 10.2 21.8 H6.4 Z M8.2 11.8 V20.2 H10 C11.7 20.2 12.4 19 12.4 16 C12.4 13 11.7 11.8 10 11.8 Z"
    />
    <path
      d="M25 13.4 H23.1 C22.8 12.3 22.1 11.7 21 11.7 C19.4 11.7 18.6 13.1 18.6 16 C18.6 18.9 19.4 20.3 21 20.3 C22.1 20.3 22.8 19.7 23.1 18.6 H25 C24.6 20.8 23.2 22 21 22 C18.2 22 16.7 19.9 16.7 16 C16.7 12.1 18.2 10 21 10 C23.2 10 24.6 11.2 25 13.4 Z"
    />
  </g>
</svg>

<style>
  .old-dc-mark {
    display: block;
    flex-shrink: 0;
  }
</style>
