import { describe, expect, it } from 'vitest';

import {
  extractWikilinks,
  formatSlugLabel,
  normalizeSlug,
  parseNoteEntryId,
  stripCode,
} from '@/lib/wikilinks';

describe('normalizeSlug', () => {
  it('keeps an already-normalized slug untouched', () => {
    expect(normalizeSlug('scd-type-2')).toBe('scd-type-2');
  });

  it('strips relative prefixes, extensions and trailing slashes', () => {
    expect(normalizeSlug('./scd-type-2.md')).toBe('scd-type-2');
    expect(normalizeSlug('/scd-type-2/')).toBe('scd-type-2');
  });

  it('lowercases and turns inner whitespace into dashes', () => {
    expect(normalizeSlug('  SCD  Type  2 ')).toBe('scd-type-2');
  });

  it('collapses to an empty string for empty input', () => {
    expect(normalizeSlug('   ')).toBe('');
    expect(normalizeSlug('./')).toBe('');
  });
});

describe('parseNoteEntryId', () => {
  it('reads the locale from a Content Layer id', () => {
    expect(parseNoteEntryId('pt/scd-type-2')).toEqual({ locale: 'pt', slug: 'scd-type-2' });
    expect(parseNoteEntryId('en/scd-type-2.md')).toEqual({ locale: 'en', slug: 'scd-type-2' });
  });

  it('normalizes the locale segment case-insensitively', () => {
    expect(parseNoteEntryId('EN/scd-type-2')).toEqual({ locale: 'en', slug: 'scd-type-2' });
  });

  it('assigns bare slugs to the default locale', () => {
    expect(parseNoteEntryId('scd-type-2')).toEqual({ locale: 'pt', slug: 'scd-type-2' });
  });

  it('does not treat notes/ as a locale, but keeps it in the slug', () => {
    expect(parseNoteEntryId('notes/scd-type-2.md')).toEqual({
      locale: 'pt',
      slug: 'notes/scd-type-2',
    });
  });

  it('tolerates an empty id', () => {
    expect(parseNoteEntryId('')).toEqual({ locale: 'pt', slug: '' });
  });
});

describe('stripCode', () => {
  it('blanks fenced blocks and inline spans', () => {
    const source = [
      'before [[kept]]',
      '```md',
      '[[dropped]]',
      '```',
      'after `[[also-dropped]]` and [[kept-2]]',
    ].join('\n');

    const stripped = stripCode(source);

    expect(stripped).not.toContain('[[dropped]]');
    expect(stripped).not.toContain('[[also-dropped]]');
    expect(stripped).toContain('[[kept]]');
    expect(stripped).toContain('[[kept-2]]');
  });

  it('closes a fence only with a marker at least as long as the opener', () => {
    const source = ['````', '[[inside]]', '```', '[[still-inside]]', '````', '[[outside]]'].join(
      '\n',
    );

    const stripped = stripCode(source);

    expect(stripped).not.toContain('[[inside]]');
    expect(stripped).not.toContain('[[still-inside]]');
    expect(stripped).toContain('[[outside]]');
  });
});

describe('extractWikilinks', () => {
  it('returns slugs in document order, deduplicated', () => {
    const body = 'a [[scd-type-2]] b [[incremental-load]] c [[scd-type-2]]';
    expect(extractWikilinks(body)).toEqual(['scd-type-2', 'incremental-load']);
  });

  it('drops the label and any locale or notes/ prefix', () => {
    const body = '[[pt/scd-type-2|SCD tipo 2]] [[notes/etl-vs-elt]] [[en/dimensional-modeling]]';
    expect(extractWikilinks(body)).toEqual(['scd-type-2', 'etl-vs-elt', 'dimensional-modeling']);
  });

  it('ignores wikilinks written inside code', () => {
    const body = ['Example: `[[not-a-link]]`', '```', '[[also-not-a-link]]', '```', '[[real]]'].join(
      '\n',
    );
    expect(extractWikilinks(body)).toEqual(['real']);
  });

  it('skips empty targets and handles markdown without links', () => {
    expect(extractWikilinks('no links here')).toEqual([]);
    expect(extractWikilinks('[[]] [[|Label]]')).toEqual([]);
    expect(extractWikilinks('')).toEqual([]);
  });

  it('does not span newlines inside a wikilink', () => {
    expect(extractWikilinks('[[scd\n-type-2]]')).toEqual([]);
  });
});

describe('formatSlugLabel', () => {
  it('humanizes dashes, slashes and underscores', () => {
    expect(formatSlugLabel('scd-type-2')).toBe('Scd Type 2');
    expect(formatSlugLabel('en/etl_vs_elt')).toBe('Etl Vs Elt');
  });

  it('returns the input when nothing is left to humanize', () => {
    expect(formatSlugLabel('   ')).toBe('   ');
  });
});
