/**
 * Theme resolution: one rule, three consumers, no drift.
 *
 * The rule is "a stored light/dark choice wins; otherwise follow the OS", and
 * it lives here as `resolveTheme`. Three surfaces share it so they cannot
 * disagree:
 *
 *   1. `buildThemeInitScript()` — the inline `<head>` snippet that paints
 *      `data-theme` on `<html>` before first frame, so a dark reader never
 *      sees a white flash;
 *   2. `ThemeToggle.svelte` — the navbar control that mirrors and writes the
 *      choice;
 *   3. the tests in `tests/theme.test.ts`.
 *
 * The palette itself lives in `src/styles/themes.css` under `[data-theme='dark']`
 * and redefines every token from the light `:root`, so no component knows a
 * theme exists.
 */

export type ThemeName = 'light' | 'dark';

/** The one storage key; documented on the privacy page. */
export const THEME_STORAGE_KEY = 'dcg:theme';

export function isThemeName(value: unknown): value is ThemeName {
  return value === 'light' || value === 'dark';
}

/**
 * The minimal surface `applyTheme` writes to. Structural, so it works with
 * `document.documentElement` in a browser and with a plain object in tests
 * (the vitest environment is plain Node, with no DOM).
 */
export interface ThemeTarget {
  dataset: { theme?: string };
}

/** The OS preference as a boolean; `false` outside a browser. */
export function systemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * The rule. A stored light/dark choice wins; anything else — absent, empty, or
 * a value from a retired scheme such as sepia/nord — falls back to the OS.
 */
export function resolveTheme(stored: string | null | undefined, prefersDark: boolean): ThemeName {
  if (isThemeName(stored)) return stored;
  return prefersDark ? 'dark' : 'light';
}

/** Paint the theme onto the document root; returns what it applied. */
export function applyTheme(theme: ThemeName, target: ThemeTarget): ThemeName {
  target.dataset.theme = theme;
  return theme;
}

/** The other theme — a light/dark pair has no third state. */
export function nextTheme(current: ThemeName): ThemeName {
  return current === 'dark' ? 'light' : 'dark';
}

/** Read the stored choice; `null` when absent or unreadable. */
export function readStoredTheme(): string | null {
  try {
    if (typeof window === 'undefined' || window.localStorage === undefined) return null;
    return window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Persist the choice; a blocked store (private mode) still keeps it for this view. */
export function writeStoredTheme(theme: ThemeName): void {
  try {
    if (typeof window === 'undefined' || window.localStorage === undefined) return;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage unavailable: the theme still applies to this page view.
  }
}

/**
 * The inline `<head>` script. Dependency-free, runs before first paint, and
 * re-implements `resolveTheme` verbatim — same key, same two-branch rule — so
 * the OS default is what a reader gets before they touch the control.
 */
export function buildThemeInitScript(): string {
  return [
    '(function(){',
    `var key=${JSON.stringify(THEME_STORAGE_KEY)};`,
    'var stored=null;try{stored=localStorage.getItem(key);}catch(e){}',
    'var dark=false;try{dark=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;}catch(e){}',
    'var theme=(stored==="light"||stored==="dark")?stored:(dark?"dark":"light");',
    'document.documentElement.setAttribute("data-theme",theme);',
    '})();',
  ].join('');
}
