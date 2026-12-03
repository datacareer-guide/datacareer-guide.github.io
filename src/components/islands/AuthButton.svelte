<script lang="ts">
  /**
   * The auth control beside the theme toggle. The site is static, so the server
   * cannot tell a prerendered page who is signed in; on mount this island asks
   * `/api/auth/session` and mirrors the answer. Signed out it is a plain link
   * into the OAuth route; signed in it shows the avatar (or, for the
   * development identity, a labelled monogram) linking to the account page,
   * plus a sign-out form.
   */
  import { LogIn, LogOut } from '@lucide/svelte';

  import { t, type Locale } from '@/lib/i18n';
  import type { SessionUser } from '@/lib/auth';

  let { locale }: { locale: Locale } = $props();

  let user = $state<SessionUser | null>(null);
  let development = $state(false);

  const accountHref = $derived(locale === 'en' ? '/en/account' : '/conta');
  const signInLabel = $derived(t(locale, 'auth.signIn'));
  const signOutLabel = $derived(t(locale, 'auth.signOut'));
  const developmentLabel = $derived(t(locale, 'auth.development'));

  $effect(() => {
    const controller = new AbortController();
    void loadSession(controller.signal);
    return () => controller.abort();
  });

  async function loadSession(signal: AbortSignal): Promise<void> {
    try {
      const response = await fetch('/api/auth/session', {
        headers: { accept: 'application/json' },
        signal,
      });
      if (!response.ok) return;
      const data = (await response.json()) as { user: SessionUser | null; development: boolean };
      user = data.user;
      development = data.development;
    } catch {
      // Network error or abort: stay signed out.
    }
  }
</script>

{#if user}
  <div class="inline-flex items-center gap-1.5">
    <a
      href={accountHref}
      class="inline-flex min-h-10 items-center gap-1.5"
      aria-label={development ? `${user.login} — ${developmentLabel}` : user.login}
      title={development ? developmentLabel : user.login}
    >
      {#if user.avatarUrl}
        <img
          src={user.avatarUrl}
          alt={user.login}
          width="24"
          height="24"
          class="size-6 shrink-0 rounded-full border border-border"
        />
      {:else}
        <span
          class="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-[0.625rem] font-semibold uppercase tracking-wide text-accent-fg"
          aria-hidden="true"
        >
          dev
        </span>
      {/if}
      {#if development}
        <span
          class="rounded-control bg-surface-muted px-1.5 py-0.5 text-[0.625rem] font-semibold uppercase tracking-[0.08em] text-ink-muted"
          aria-hidden="true"
        >
          dev
        </span>
      {/if}
    </a>

    <form method="post" action="/api/auth/logout">
      <button
        type="submit"
        class="inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] text-ink-muted hover:text-ink"
      >
        <LogOut class="size-4 shrink-0" aria-hidden="true" focusable="false" />
        <span class="hidden sm:inline">{signOutLabel}</span>
      </button>
    </form>
  </div>
{:else}
  <a
    href="/api/auth/github"
    aria-label={signInLabel}
    class="inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] text-ink-muted hover:text-ink"
  >
    <LogIn class="size-4 shrink-0" aria-hidden="true" focusable="false" />
    <span class="hidden sm:inline">{signInLabel}</span>
  </a>
{/if}
