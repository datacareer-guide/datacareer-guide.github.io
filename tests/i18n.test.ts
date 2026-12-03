import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  DEFAULT_LOCALE,
  LOCALES,
  getLocaleFromPath,
  getLocalizedPath,
  isTranslationKey,
  pickLocalized,
  stripLocalePrefix,
  t,
} from '@/lib/i18n';

describe('stripLocalePrefix', () => {
  it('removes the /en prefix from nested paths', () => {
    expect(stripLocalePrefix('/en/tracks/ai-ml-engineer')).toBe('/tracks/ai-ml-engineer');
  });

  it('turns the bare locale root into "/"', () => {
    expect(stripLocalePrefix('/en/')).toBe('/');
    expect(stripLocalePrefix('/en')).toBe('/');
  });

  it('leaves unprefixed paths untouched', () => {
    expect(stripLocalePrefix('/notes/scd-type-2')).toBe('/notes/scd-type-2');
    expect(stripLocalePrefix('/')).toBe('/');
  });

  it('only strips a whole segment, never a prefix of one', () => {
    expect(stripLocalePrefix('/energy/report')).toBe('/energy/report');
    expect(stripLocalePrefix('/ptx')).toBe('/ptx');
  });

  it('accepts paths without a leading slash', () => {
    expect(stripLocalePrefix('en/notes/scd-type-2')).toBe('/notes/scd-type-2');
  });
});

describe('getLocaleFromPath', () => {
  it('returns en only for an /en path segment', () => {
    expect(getLocaleFromPath('/en/')).toBe('en');
    expect(getLocaleFromPath('/en/notes/scd-type-2')).toBe('en');
  });

  it('falls back to the default locale everywhere else', () => {
    expect(getLocaleFromPath('/notes/scd-type-2')).toBe(DEFAULT_LOCALE);
    expect(getLocaleFromPath('/')).toBe(DEFAULT_LOCALE);
    // `/pt/...` is not a supported route prefix, so it is a plain unknown path.
    expect(getLocaleFromPath('/enx/notes')).toBe(DEFAULT_LOCALE);
  });
});

describe('getLocalizedPath', () => {
  it('maps the default locale to the unprefixed path', () => {
    expect(getLocalizedPath('/en/tracks/data-engineer', 'pt')).toBe('/tracks/data-engineer');
    expect(getLocalizedPath('/en/', 'pt')).toBe('/');
  });

  it('maps unprefixed paths under /en', () => {
    expect(getLocalizedPath('/tracks/data-engineer', 'en')).toBe('/en/tracks/data-engineer');
    expect(getLocalizedPath('/', 'en')).toBe('/en/');
  });

  it('is idempotent in both directions', () => {
    const en = getLocalizedPath('/notes/scd-type-2', 'en');
    expect(getLocalizedPath(en, 'en')).toBe(en);
    const pt = getLocalizedPath(en, 'pt');
    expect(getLocalizedPath(pt, 'pt')).toBe(pt);
    expect(pt).toBe('/notes/scd-type-2');
  });

  it('keeps every locale reachable from any path', () => {
    for (const source of ['/', '/tracks/data-engineer', '/en/', '/en/notes/scd-type-2']) {
      for (const locale of LOCALES) {
        const localized = getLocalizedPath(source, locale);
        expect(getLocaleFromPath(localized)).toBe(locale);
      }
    }
  });
});

describe('pickLocalized', () => {
  const text = { pt: 'Trilhas', en: 'Tracks' };

  it('returns the requested translation', () => {
    expect(pickLocalized(text, 'en')).toBe('Tracks');
    expect(pickLocalized(text, 'pt')).toBe('Trilhas');
  });

  it('falls back to PT when the translation is empty or missing', () => {
    expect(pickLocalized({ pt: 'Trilhas', en: '' }, 'en')).toBe('Trilhas');
    expect(pickLocalized({ pt: 'Trilhas' } as { pt: string; en: string }, 'en')).toBe('Trilhas');
  });
});

/**
 * The dictionaries are typed, so TypeScript already rejects a missing EN key.
 * This guards the data itself: a key added to `pt` must be translated in `en`,
 * and parsing the source keeps the check independent of the exported helpers.
 */
function dictionaryKeys(source: string, header: string, trailer: string): string[] {
  const start = source.indexOf(header);
  expect(start).toBeGreaterThanOrEqual(0);
  const end = source.indexOf(trailer, start);
  expect(end).toBeGreaterThan(start);
  const block = source.slice(start + header.length, end);
  return [...block.matchAll(/^ {2}'([\w.]+)':/gm)].map((match) => match[1]);
}

describe('translation dictionary', () => {
  const source = readI18nSource();
  const ptKeys = dictionaryKeys(source, 'const pt = {', '} as const;');
  const enKeys = dictionaryKeys(source, 'const en: Record<TranslationKey, string> = {', '\n};');

  it('parses a non-trivial dictionary', () => {
    expect(ptKeys.length).toBeGreaterThan(50);
    expect(new Set(ptKeys).size).toBe(ptKeys.length);
  });

  it('every PT key exists in EN', () => {
    expect(enKeys.filter((key) => !ptKeys.includes(key))).toEqual([]);
    expect(ptKeys.filter((key) => !enKeys.includes(key))).toEqual([]);
  });

  it('resolves every parsed key through the runtime lookup in both locales', () => {
    for (const key of ptKeys) {
      expect(isTranslationKey(key)).toBe(true);
      expect(t('pt', key as Parameters<typeof t>[1]).trim()).not.toBe('');
      expect(t('en', key as Parameters<typeof t>[1]).trim()).not.toBe('');
    }
  });

  it('is unaffected by an unknown key at runtime', () => {
    expect(isTranslationKey('nav.doesNotExist')).toBe(false);
  });
});

function readI18nSource(): string {
  // `import.meta.url` keeps the lookup relative to this file, so the suite runs
  // from the repository root without depending on the process cwd.
  return readFileSync(new URL('../src/lib/i18n.ts', import.meta.url), 'utf8');
}
