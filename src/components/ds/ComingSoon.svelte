<script lang="ts">
  /**
   * The skeleton's honest marker: this slot exists, the content does not yet.
   * One component so every gap in the site reads the same way.
   */
  interface Props {
    /** What is missing, in the page's language: "Lição", "Resultado", "Baralho". */
    label: string;
    /** Optional second line with the practical detail. */
    note?: string;
    tone?: 'quiet' | 'accent';
  }

  let { label, note, tone = 'quiet' }: Props = $props();
</script>

<p class="coming" class:accent={tone === 'accent'}>
  <span class="dot" aria-hidden="true"></span>
  <span class="label">{label} <strong>em breve</strong></span>
  {#if note}
    <span class="note">{note}</span>
  {/if}
</p>

<style>
  .coming {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.15rem 0.5rem;
    margin: 0;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }

  .dot {
    inline-size: 6px;
    block-size: 6px;
    border-radius: 50%;
    background-color: var(--ink-muted);
    flex: none;
    translate: 0 -0.15em;
  }

  .label strong {
    font-weight: 500;
    color: var(--ink-secondary);
  }

  .accent .dot {
    background-color: var(--accent);
  }

  .accent .label strong {
    color: var(--accent);
  }

  .note {
    flex-basis: 100%;
    padding-inline-start: 0.85rem;
  }
</style>
