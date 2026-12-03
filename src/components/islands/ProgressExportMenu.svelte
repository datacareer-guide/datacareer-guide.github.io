<script lang="ts">
  /**
   * Local progress: inspect, export, import, reset. Until the GitHub-backed
   * store lands in M3 every byte lives in this browser, and the panel says so
   * rather than implying a sync that does not exist.
   */
  import { Copy, Download, ListChecks, RotateCcw, Upload } from '@lucide/svelte';
  import { untrack } from 'svelte';

  import Button from '@/components/ui/Button.svelte';
  import Dialog from '@/components/ui/Dialog.svelte';
  import { getLocalizedPath, t, type Locale } from '@/lib/i18n';
  import { studyState } from '@/lib/study-state.svelte';

  let { locale, initialOpen = false }: { locale: Locale; /** Storybook/tests: open the panel on mount instead of waiting for a click. */ initialOpen?: boolean } = $props();

  let open = $state(untrack(() => initialOpen));
  let importText = $state('');

const progressHref = $derived(getLocalizedPath('/progresso', locale));
  let confirmingReset = $state(false);
  let feedback = $state<{ kind: 'ok' | 'error'; message: string } | null>(null);

  const summary = $derived(studyState.calculateProgress(Object.keys(studyState.statuses)));

  const copyFailed = $derived(
    locale === 'en'
      ? 'Could not reach the clipboard.'
      : 'Não foi possível acessar a área de transferência.',
  );
  const imported = $derived(locale === 'en' ? 'Progress imported.' : 'Progresso importado.');
  const resetDone = $derived(locale === 'en' ? 'Progress reset.' : 'Progresso zerado.');

  function openDialog(): void {
    feedback = null;
    confirmingReset = false;
    importText = '';
    open = true;
  }

  function download(): void {
    const blob = new Blob([studyState.exportSnapshot()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'datacareer-progress.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function copySnapshot(): Promise<void> {
    try {
      await navigator.clipboard.writeText(studyState.exportSnapshot());
      feedback = { kind: 'ok', message: t(locale, 'progress.exported') };
    } catch {
      feedback = { kind: 'error', message: copyFailed };
    }
  }

  function importSnapshot(): void {
    try {
      studyState.importSnapshot(importText);
      importText = '';
      confirmingReset = false;
      feedback = { kind: 'ok', message: imported };
    } catch {
      feedback = { kind: 'error', message: t(locale, 'progress.importError') };
    }
  }

  function resetProgress(): void {
    if (!confirmingReset) {
      confirmingReset = true;
      return;
    }
    studyState.reset();
    confirmingReset = false;
    feedback = { kind: 'ok', message: resetDone };
  }
</script>

<button
  type="button"
  onclick={openDialog}
  aria-label={t(locale, 'progress.title')}
  aria-haspopup="dialog"
  class="inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] text-ink-muted hover:text-ink"
>
  <ListChecks class="size-4 shrink-0" aria-hidden="true" focusable="false" />
  <span class="hidden sm:inline">{t(locale, 'progress.title')}</span>
</button>

<Dialog
  bind:open
  title={t(locale, 'progress.title')}
  description={t(locale, 'progress.githubSyncNotice')}
>
  <div class="flex flex-col gap-4">
    <dl class="grid grid-cols-3 gap-6">
      <div>
        <dt class="t-small text-ink-muted">{t(locale, 'progress.done')}</dt>
        <dd class="tabular-nums font-serif text-2xl text-done">{summary.done}</dd>
      </div>
      <div>
        <dt class="t-small text-ink-muted">{t(locale, 'progress.inProgress')}</dt>
        <dd class="tabular-nums font-serif text-2xl text-progress">{summary.inProgress}</dd>
      </div>
      <div>
        <dt class="t-small text-ink-muted">{t(locale, 'progress.label')}</dt>
        <dd class="tabular-nums font-serif text-2xl text-ink">{summary.percent}%</dd>
      </div>
    </dl>

    <section class="flex flex-col gap-2">
      <h3 class="text-sm font-medium text-ink">{t(locale, 'progress.export')}</h3>
      <textarea
        readonly
        rows="5"
        aria-label={t(locale, 'progress.export')}
        value={studyState.exportSnapshot()}
        class="w-full border-b border-border bg-transparent p-1 font-mono text-xs leading-5 text-ink-secondary"
      ></textarea>
      <div class="flex flex-wrap gap-2">
        <p class="t-small">
        <a class="underline" href={progressHref}>{locale === 'en' ? 'How progress works' : 'Como o progresso funciona'}</a>
      </p>

      <Button variant="outline" size="sm" onclick={download}>
          <Download class="size-4" aria-hidden="true" focusable="false" />
          JSON
        </Button>
        <Button variant="ghost" size="sm" onclick={() => void copySnapshot()}>
          <Copy class="size-4" aria-hidden="true" focusable="false" />
          {locale === 'en' ? 'Copy' : 'Copiar'}
        </Button>
      </div>
    </section>

    <section class="flex flex-col gap-2">
      <label for="dcg-progress-import" class="text-sm font-medium text-ink">
        {t(locale, 'progress.import')}
      </label>
      <textarea
        id="dcg-progress-import"
        rows="3"
        bind:value={importText}
        class="w-full rounded-control border border-border-strong bg-bg p-2 font-mono text-xs leading-5 text-ink"
      ></textarea>
      <div class="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" disabled={importText.trim() === ''} onclick={importSnapshot}>
          <Upload class="size-4" aria-hidden="true" focusable="false" />
          {t(locale, 'progress.import')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onclick={resetProgress}
          class={confirmingReset ? 'text-progress' : undefined}
        >
          <RotateCcw class="size-4" aria-hidden="true" focusable="false" />
          {confirmingReset ? t(locale, 'progress.resetConfirm') : t(locale, 'progress.reset')}
        </Button>
      </div>
      {#if feedback}
        <p
          role="status"
          class="text-xs"
          class:text-done={feedback.kind === 'ok'}
          class:text-progress={feedback.kind === 'error'}
        >
          {feedback.message}
        </p>
      {/if}
    </section>

    <p class="text-xs leading-5 text-ink-muted">{t(locale, 'progress.githubSyncNotice')}</p>
  </div>
</Dialog>
