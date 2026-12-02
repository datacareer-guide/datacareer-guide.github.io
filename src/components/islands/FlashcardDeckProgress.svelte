<script lang="ts">
  import { storageKey } from '@/lib/flashcard-session';
  import { studyState } from '@/lib/study-state.svelte';

  let {
    studyId,
    cardIds,
    href,
    sabidasNoun,
    ofWord,
    estudarLabel,
  }: {
    studyId: string;
    cardIds: string[];
    href: string;
    sabidasNoun: string;
    ofWord: string;
    estudarLabel: string;
  } = $props();

  const sabidas = $derived(
    cardIds.filter((id) => studyState.getStatus(storageKey(studyId, id)) === 'done').length,
  );
</script>

<span class="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
  <span class="tabular-nums">
    {sabidas} {ofWord} {cardIds.length} {sabidasNoun}
  </span>
  <a href={href}>{estudarLabel}</a>
</span>
