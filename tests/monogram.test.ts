import { describe, expect, it } from 'vitest';

import { monogram } from '../src/lib/monogram';

describe('monogram', () => {
  it('takes the first and last initials of a name', () => {
    expect(monogram('Cadu Magalhães', 'cadu')).toBe('CM');
  });

  it('handles a single-word name', () => {
    expect(monogram('Cadu', 'cadu')).toBe('C');
  });

  it('falls back to the handle when the name is missing or empty', () => {
    expect(monogram(null, 'cadu-magalhaes')).toBe('CA');
    expect(monogram('   ', 'cadu')).toBe('CA');
  });

  it('keeps letters that carry accents', () => {
    expect(monogram('Áurea Silva', 'aurea')).toBe('ÁS');
  });

  it('never returns an empty string', () => {
    expect(monogram('', '')).toBe('?');
    expect(monogram(null, '---')).toBe('?');
  });
});
