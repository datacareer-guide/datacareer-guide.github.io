import { describe, expect, it } from 'vitest';

import {
  breadcrumbNode,
  courseNode,
  isoDuration,
  learningResourceNode,
  noteNode,
  organizationNode,
  websiteNode,
} from '@/lib/structured-data';

/**
 * A builder output must be plain JSON: serialisable and free of any
 * `null` / `undefined` value at any depth.
 */
function assertNoNullOrUndefined(value: unknown, path = '$'): void {
  if (value === null) throw new Error(`${path} is null`);
  if (value === undefined) throw new Error(`${path} is undefined`);
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoNullOrUndefined(item, `${path}[${index}]`));
  } else if (typeof value === 'object') {
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      assertNoNullOrUndefined(child, `${path}.${key}`);
    }
  }
}

const roundTrip = (value: unknown): unknown =>
  JSON.parse(JSON.stringify(value));

const allNodes = () => [
  organizationNode(),
  websiteNode('pt'),
  websiteNode('en'),
  breadcrumbNode([
    { name: 'Início', url: '/' },
    { name: 'Notas', url: '/notes' },
  ]),
  courseNode({
    name: 'Bancos de dados',
    description: 'OLTP e OLAP.',
    url: '/courses/de-101-databases',
    locale: 'pt',
  }),
  noteNode({
    name: 'SCD tipo 2',
    description: 'Histórico de dimensões.',
    url: '/notes/scd-type-2',
    locale: 'pt',
    dateModified: new Date('2026-12-01T00:00:00.000Z'),
  }),
  learningResourceNode({
    name: 'OLTP versus OLAP',
    description: 'Distinguir os dois regimes.',
    url: '/lessons/de-101-databases-1',
    locale: 'pt',
    timeRequired: 25,
    isPartOf: '/courses/de-101-databases',
  }),
];

describe('organizationNode', () => {
  it('describes the Linhagem organization', () => {
    const node = organizationNode();
    expect(node['@type']).toBe('Organization');
    expect(node['@id']).toBe('https://linhagem.dev.br/#organization');
    expect(node.name).toBe('Linhagem');
    expect(node.url).toBe('https://linhagem.dev.br');
    expect(node.logo).toBe('/brand/linhagem-mark.svg');
  });
});

describe('websiteNode', () => {
  it('uses the locale-scoped URL and language', () => {
    const pt = websiteNode('pt');
    expect(pt['@type']).toBe('WebSite');
    expect(pt.url).toBe('https://linhagem.dev.br/');
    expect(pt.inLanguage).toBe('pt-BR');

    const en = websiteNode('en');
    expect(en.url).toBe('https://linhagem.dev.br/en/');
    expect(en.inLanguage).toBe('en');
  });

  it('points its publisher at the organization @id', () => {
    expect(websiteNode('pt').publisher).toEqual({ '@id': 'https://linhagem.dev.br/#organization' });
  });
});

describe('breadcrumbNode', () => {
  it('numbers positions sequentially from 1 and absolutises items', () => {
    const node = breadcrumbNode([
      { name: 'Início', url: '/' },
      { name: 'Notas', url: '/notes' },
      { name: 'SCD tipo 2', url: '/notes/scd-type-2' },
    ]);

    expect(node['@type']).toBe('BreadcrumbList');
    const items = node.itemListElement as Array<{ position: number; name: string; item: string }>;
    expect(items.map((item) => item.position)).toEqual([1, 2, 3]);
    expect(items[0].item).toBe('https://linhagem.dev.br/');
    expect(items[2].item).toBe('https://linhagem.dev.br/notes/scd-type-2');
  });
});

describe('courseNode', () => {
  it('emits a Course with the organization as provider', () => {
    const node = courseNode({
      name: 'Bancos de dados',
      description: 'OLTP e OLAP.',
      url: '/courses/de-101-databases',
      locale: 'pt',
    });

    expect(node['@type']).toBe('Course');
    expect(node['@id']).toBe('https://linhagem.dev.br/courses/de-101-databases');
    expect(node.url).toBe('https://linhagem.dev.br/courses/de-101-databases');
    expect(node.inLanguage).toBe('pt-BR');
    expect(node.provider).toEqual({ '@id': 'https://linhagem.dev.br/#organization' });
  });

  it('declares a single honest CourseInstance (online only, no invented facts)', () => {
    const node = courseNode({
      name: 'Bancos de dados',
      description: 'OLTP e OLAP.',
      url: '/courses/de-101-databases',
      locale: 'pt',
    });
    const instance = node.hasCourseInstance as Record<string, unknown>;
    expect(instance['@type']).toBe('CourseInstance');
    expect(instance.courseMode).toBe('online');
    expect(Object.keys(instance).sort()).toEqual(['@type', 'courseMode']);
  });
});

describe('noteNode', () => {
  it('emits an Article authored and published by the organization', () => {
    const node = noteNode({
      name: 'SCD tipo 2',
      description: 'Histórico de dimensões.',
      url: '/notes/scd-type-2',
      locale: 'pt',
    });
    expect(node['@type']).toBe('Article');
    expect(node.author).toEqual({ '@id': 'https://linhagem.dev.br/#organization' });
    expect(node.publisher).toEqual({ '@id': 'https://linhagem.dev.br/#organization' });
  });

  it('adds dateModified only when data exists', () => {
    const withDate = noteNode({
      name: 'x',
      description: 'y',
      url: '/notes/x',
      locale: 'pt',
      dateModified: new Date('2026-12-01T00:00:00.000Z'),
    });
    expect(withDate.dateModified).toBe('2026-12-01T00:00:00.000Z');

    const withoutDate = noteNode({
      name: 'x',
      description: 'y',
      url: '/notes/x',
      locale: 'pt',
    });
    expect('dateModified' in withoutDate).toBe(false);
  });
});

describe('learningResourceNode', () => {
  it('expresses minutes as an ISO 8601 duration and links its course', () => {
    const node = learningResourceNode({
      name: 'OLTP versus OLAP',
      description: 'Distinguir os dois regimes.',
      url: '/lessons/de-101-databases-1',
      locale: 'pt',
      timeRequired: 45,
      isPartOf: '/courses/de-101-databases',
    });
    expect(node['@type']).toBe('LearningResource');
    expect(node.timeRequired).toBe('PT45M');
    expect(node.isPartOf).toEqual({ '@id': 'https://linhagem.dev.br/courses/de-101-databases' });
  });
});

describe('isoDuration', () => {
  it('formats minutes as ISO 8601', () => {
    expect(isoDuration(45)).toBe('PT45M');
    expect(isoDuration(90)).toBe('PT1H30M');
    expect(isoDuration(60)).toBe('PT1H');
    expect(isoDuration(0)).toBe('PT0M');
  });
});

describe('builders', () => {
  it('return JSON-serialisable objects without null or undefined values', () => {
    for (const node of allNodes()) {
      expect(() => JSON.stringify(node)).not.toThrow();
      const parsed = roundTrip(node);
      assertNoNullOrUndefined(parsed);
    }
  });
});
