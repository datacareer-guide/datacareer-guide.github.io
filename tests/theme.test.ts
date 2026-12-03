import { describe, expect, it } from 'vitest';

import {
  applyTheme,
  buildThemeInitScript,
  isThemeName,
  nextTheme,
  resolveTheme,
  systemPrefersDark,
  THEME_STORAGE_KEY,
  type ThemeName,
} from '@/lib/theme';

describe('isThemeName', () => {
  it('accepts the two real themes', () => {
    expect(isThemeName('light')).toBe(true);
    expect(isThemeName('dark')).toBe(true);
  });

  it('rejects a retired scheme, near-misses and non-strings', () => {
    for (const value of ['sepia', 'nord', 'system', '', 'Light', 'DARK', null, undefined, 42, {}]) {
      expect(isThemeName(value)).toBe(false);
    }
  });
});

describe('resolveTheme', () => {
  it('lets a stored choice win over the OS', () => {
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
  });

  it('follows the OS when nothing is stored', () => {
    expect(resolveTheme(null, true)).toBe('dark');
    expect(resolveTheme(null, false)).toBe('light');
    expect(resolveTheme(undefined, true)).toBe('dark');
  });

  it('treats an empty or foreign value as "nothing stored"', () => {
    expect(resolveTheme('', true)).toBe('dark');
    expect(resolveTheme('sepia', true)).toBe('dark');
    expect(resolveTheme('sepia', false)).toBe('light');
    expect(resolveTheme('nord', true)).toBe('dark');
  });
});

describe('nextTheme', () => {
  it('flips a light/dark pair and nothing else', () => {
    expect(nextTheme('dark')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
  });
});

describe('applyTheme', () => {
  it('paints the theme onto a structural target and returns it', () => {
    const target: { dataset: { theme?: string } } = { dataset: {} };
    expect(applyTheme('dark', target)).toBe('dark');
    expect(target.dataset.theme).toBe('dark');

    const light: { dataset: { theme?: string } } = { dataset: {} };
    applyTheme('light', light);
    expect(light.dataset.theme).toBe('light');
  });
});

describe('systemPrefersDark', () => {
  it('is a boolean and false without a DOM', () => {
    // The vitest environment is plain Node, so there is no `window`.
    expect(typeof systemPrefersDark()).toBe('boolean');
    expect(systemPrefersDark()).toBe(false);
  });
});

describe('buildThemeInitScript', () => {
  it('is a self-contained snippet that names the key and both branches', () => {
    const script = buildThemeInitScript();
    expect(script).toContain(THEME_STORAGE_KEY);
    expect(script).toContain('"light"');
    expect(script).toContain('"dark"');
    expect(script).toContain('prefers-color-scheme: dark');
    expect(script).toContain('data-theme');
    // No module imports: it must run before first paint.
    expect(script).not.toContain('import ');
  });
});

describe('THEME_STORAGE_KEY', () => {
  it('is the documented key', () => {
    expect(THEME_STORAGE_KEY).toBe('dcg:theme');
  });
});

// The type itself: both members of the union are the only two themes.
const _light: ThemeName = 'light';
const _dark: ThemeName = 'dark';
void _light;
void _dark;
