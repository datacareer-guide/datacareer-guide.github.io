<script lang="ts">
  /**
   * The reader's own record of the project. The site cannot verify a delivery,
   * so the control says what it is: you mark it, it lives in this browser, and
   * it travels in the exported snapshot like every other study mark.
   */
  import { studyState } from '@/lib/study-state.svelte';
  import type { Locale } from '@/lib/i18n';

  interface Props {
    courseId: string;
    locale: Locale;
  }

  let { courseId, locale }: Props = $props();

  const key = $derived(`project:${courseId}`);
  const done = $derived(studyState.getStatus(key) === 'done');

  const copy = $derived(
    locale === 'en'
      ? {
          label: 'I delivered this project',
          hint: 'Your record only. The site cannot check a delivery.',
          done: 'Marked as delivered',
        }
      : {
          label: 'Entreguei este projeto',
          hint: 'Registro seu. O site não confere entrega.',
          done: 'Marcado como entregue',
        },
  );

  function toggle(next: boolean): void {
    studyState.setStatus(key, next ? 'done' : 'todo');
  }
</script>

<div class="project-check" class:done>
  <label>
    <input
      type="checkbox"
      checked={done}
      onchange={(event) => toggle(event.currentTarget.checked)}
    />
    <span class="label">{copy.label}</span>
  </label>
  <p class="hint">{done ? copy.done : copy.hint}</p>
</div>

<style>
  .project-check {
    margin-block-start: 1.5rem;
  }

  label {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    cursor: pointer;
  }

  input {
    inline-size: 1.05rem;
    block-size: 1.05rem;
    accent-color: var(--accent);
  }

  .label {
    font-size: var(--step-body);
  }

  .done .label {
    color: var(--ink-muted);
  }

  .hint {
    margin: 0.35rem 0 0 1.65rem;
    font-size: var(--step-small);
    color: var(--ink-muted);
  }
</style>
