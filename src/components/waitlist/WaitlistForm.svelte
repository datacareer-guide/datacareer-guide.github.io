<script lang="ts">
  /**
   * The waitlist form: one e-mail field and one submit, five states (idle,
   * submitting, success, error, not-configured). The endpoint is read from
   * exactly one place (`@/lib/waitlist`); when it is empty the component shows
   * the "not configured" state and never posts. Submission is a JSON POST with
   * a 10s timeout and a honeypot that must stay empty. No address is logged.
   */
  import { getLocalizedPath, t, type Locale } from '@/lib/i18n';
  import { REPO_URL } from '@/lib/site';
  import { untrack } from 'svelte';
  import {
    isWaitlistConfigured,
    WAITLIST_OPEN,
    normalizeEmail,
    validateEmail,
    waitlistEndpoint,
  } from '@/lib/waitlist';

  type FormState = 'idle' | 'submitting' | 'success' | 'error' | 'not-configured';

  type ErrorKind = 'invalid' | 'request';

  const repo = REPO_URL;

  let {
    layout = 'stacked',
    locale,
    initialState,
  }: {
    /** `inline` sits in a band on the home page: one row, label hidden visually. */
    layout?: 'stacked' | 'inline';
    locale: Locale;
    /** Storybook/tests: render a fixed state instead of reading the env and the form. */
    initialState?: FormState;
  } = $props();

  const tracksHref = $derived(getLocalizedPath('/tracks', locale));

  let email = $state('');
  let honeypot = $state('');
  let errorKind = $state<ErrorKind>('request');
  let statusEl: HTMLElement | undefined = $state();

  // The build-time env decides the first state, so the server renders the honest
  // "not open yet" state when nothing is configured — no flash of a working form.
  // (`status`, not `state`: a variable named `state` trips svelte-check's store
  // detection against the `$state` rune.)
  let status = $state<FormState>(
    untrack(() => initialState) ?? (isWaitlistConfigured() ? 'idle' : 'not-configured'),
  );

  const submitting = $derived(status === 'submitting');

  // Announce the result: move focus to the live region when a submission ends.
  $effect(() => {
    if (status === 'success' || status === 'error') {
      statusEl?.focus();
    }
  });

  // Typing after a result clears it, so the message never describes a stale address.
  function onInput(): void {
    if (status === 'success' || status === 'error') {
      status = 'idle';
      errorKind = 'invalid';
    }
  }

  async function onSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    // A second attempt is allowed after success or failure: the reader may have
    // mistyped, or the first request may have failed. Only an in-flight request
    // blocks a new one.
    if (status === 'submitting') return;

    // Honeypot: a bot that filled the hidden field is dropped, no request made.
    if (honeypot.length > 0) {
      status = 'success';
      return;
    }

    const address = normalizeEmail(email);
    if (!validateEmail(address)) {
      errorKind = 'invalid';
      status = 'error';
      return;
    }
    if (!isWaitlistConfigured()) {
      status = 'not-configured';
      return;
    }

    status = 'submitting';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch(waitlistEndpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: address }),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      email = '';
      status = 'success';
    } catch {
      errorKind = 'request';
      status = 'error';
    } finally {
      clearTimeout(timeout);
    }
  }
</script>

<div class="waitlist-form">
  {#if status === 'not-configured'}
    <div class="not-configured">
      <p>{t(locale, 'waitlist.notConfigured')}</p>
      <p class="actions">
        <a class="link-prose" href={tracksHref}>{t(locale, 'waitlist.readTracks')}</a>
        <a class="link-prose" href={repo} rel="noreferrer noopener" target="_blank">
          {t(locale, 'waitlist.followRepo')}
        </a>
      </p>
    </div>
  {:else}
    {#if !WAITLIST_OPEN}
      <p class="status closed">{t(locale, 'waitlist.closed')}</p>
    {/if}

    <form onsubmit={onSubmit} novalidate class:inline={layout === 'inline'}>
      <div class="field">
        <label for="dcg-waitlist-email">{t(locale, 'waitlist.email')}</label>
        <input
          id="dcg-waitlist-email"
          type="email"
          name="email"
          inputmode="email"
          autocomplete="email"
          spellcheck="false"
          bind:value={email}
          oninput={onInput}
          aria-describedby="dcg-waitlist-status"
          aria-invalid={status === 'error' ? 'true' : undefined}
          placeholder={t(locale, 'waitlist.placeholder')}
          disabled={!WAITLIST_OPEN}
        />
      </div>

      <!-- Honeypot: off-screen and hidden from assistive tech; a bot that fills
           it is dropped without a network request. -->
      <input
        type="text"
        name="website"
        tabindex="-1"
        autocomplete="off"
        aria-hidden="true"
        bind:value={honeypot}
        class="honeypot"
      />

      <button type="submit" class="btn" disabled={submitting || !WAITLIST_OPEN}>
        {submitting ? t(locale, 'waitlist.submitting') : t(locale, 'waitlist.submit')}
      </button>

      <p
        id="dcg-waitlist-status"
        class="status"
        role="status"
        aria-live="polite"
        tabindex="-1"
        bind:this={statusEl}
      >
        {#if status === 'success'}
          {t(locale, 'waitlist.success')}
        {:else if status === 'error'}
          {errorKind === 'invalid' ? t(locale, 'waitlist.invalid') : t(locale, 'waitlist.error')}
        {/if}
      </p>
    </form>
  {/if}
</div>

<style>
  .waitlist-form {
    max-width: 34rem;
  }

  .not-configured {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    color: var(--ink-secondary);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.5rem;
  }

  form {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  /* One row on the home band: field and button side by side, label for readers. */
  form.inline {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  form.inline .field {
    flex: 1 1 18rem;
    min-width: 0;
  }

  form.inline .field label {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    width: 100%;
  }

  .field label {
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--ink-secondary);
  }

  .field input {
    min-height: 2.75rem;
    width: 100%;
    border: 0;
    border-bottom: 2px solid var(--ink);
    background: transparent;
    padding-inline: 0;
    font-size: 1.0625rem;
    color: var(--ink);
  }

  .field input::placeholder {
    color: var(--ink-muted);
  }

  .honeypot {
    position: absolute;
    left: -9999px;
    width: 1px;
    height: 1px;
    overflow: hidden;
  }

  .status {
    color: var(--ink-secondary);
  }
</style>
