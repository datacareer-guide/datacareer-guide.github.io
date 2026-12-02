import { describe, expect, it } from 'vitest';

import {
  buildKnowledgeGraph,
  certHref,
  getLocalGraph,
  getNoteNode,
  getStudyForCert,
  getStudyForNote,
  getStudyForTrack,
  listNotes,
  noteHref,
  resolveLocalizedNote,
  resolveNoteNode,
  trackHref,
  type CertData,
  type NoteInput,
  type StudyData,
  type TrackData,
} from '@/lib/graph';

// ---------------------------------------------------------------------------
// Fixtures: three notes per locale, with a deliberate dangling wikilink.
// ---------------------------------------------------------------------------

function note(input: {
  slug: string;
  locale: 'pt' | 'en';
  title: string;
  body?: string;
  updatedAt?: Date | string;
}): NoteInput {
  return {
    id: `${input.locale}/${input.slug}`,
    slug: input.slug,
    locale: input.locale,
    title: input.title,
    body: input.body ?? '',
    tags: ['modelagem'],
    level: '201',
    updatedAt: input.updatedAt,
  };
}

const NOTES: NoteInput[] = [
  note({
    slug: 'scd-type-2',
    locale: 'pt',
    title: 'SCD tipo 2',
    body: 'Veja [[incremental-load]] e depois [[dimensional-modeling]].',
    updatedAt: '2026-12-01',
  }),
  note({
    slug: 'incremental-load',
    locale: 'pt',
    title: 'Carga incremental',
    body: 'Fecha a versão anterior com [[scd-type-2]]; o resto está em [[ghost-note]].',
  }),
  note({
    slug: 'dimensional-modeling',
    locale: 'pt',
    title: 'Modelagem dimensional',
    body: 'Sem links de saída aqui.',
    updatedAt: new Date('2026-11-30T12:00:00.000Z'),
  }),
  note({
    slug: 'scd-type-2',
    locale: 'en',
    title: 'SCD type 2',
    body: 'See [[incremental-load]] and then [[dimensional-modeling]].',
  }),
  note({
    slug: 'incremental-load',
    locale: 'en',
    title: 'Incremental load',
    body: 'Closes the previous version with [[scd-type-2]]; the rest is in [[ghost-note]].',
  }),
  note({
    slug: 'dimensional-modeling',
    locale: 'en',
    title: 'Dimensional modeling',
    body: '',
  }),
];

const TRACKS: TrackData[] = [
  {
    // Lower `order`, so it must come first in a note's usage list.
    id: 'analytics-engineer',
    order: 0,
    title: { pt: 'Engenharia de Analytics', en: 'Analytics Engineering' },
    tiers: [
      {
        id: 'ae-101',
        code: '101',
        title: { pt: 'Fundamentos', en: 'Foundations' },
        modules: [
          {
            id: 'ae-101-modeling',
            title: { pt: 'Modelagem', en: 'Modeling' },
            summary: { pt: '', en: '' },
            notes: ['scd-type-2'],
          },
        ],
      },
    ],
  },
  {
    id: 'data-engineer',
    order: 1,
    title: { pt: 'Engenharia de Dados', en: 'Data Engineering' },
    tiers: [
      {
        id: 'de-101',
        code: '101',
        title: { pt: 'Fundamentos', en: 'Foundations' },
        modules: [
          {
            id: 'de-101-modeling',
            title: { pt: 'Modelagem dimensional', en: 'Dimensional modeling' },
            summary: { pt: '', en: '' },
            // Padded on purpose: module references are normalized, not trusted.
            notes: [' scd-type-2 ', 'dimensional-modeling'],
          },
        ],
      },
    ],
  },
];

const CERTS: CertData[] = [
  {
    id: 'gcp-pde',
    provider: 'gcp',
    code: 'PDE',
    title: { pt: 'Professional Data Engineer', en: 'Professional Data Engineer' },
    domains: [
      {
        id: 'pde-design',
        title: { pt: 'Projetar sistemas', en: 'Designing systems' },
        notes: ['dimensional-modeling', 'scd-type-2'],
      },
    ],
  },
];

const STUDY: StudyData[] = [
  {
    id: 'study-scd',
    noteId: 'scd-type-2',
    flashcards: [
      { id: 'f-scd-1', front: { pt: 'O que preserva?', en: 'What does it keep?' }, back: { pt: 'Histórico', en: 'History' } },
    ],
    quiz: {
      retake: false,
      questions: [
      {
        id: 'q-scd-1',
        question: { pt: 'Pergunta', en: 'Question' },
        options: [
          { id: 'a', text: { pt: 'Sim', en: 'Yes' } },
          { id: 'b', text: { pt: 'Não', en: 'No' } },
        ],
        answers: ['a'],
        explanation: { pt: 'Porque sim', en: 'Because yes' },
      },
      ],
    },
  },
  {
    id: 'study-dimensional',
    // Locale-pinned: only the EN note may claim these cards.
    noteId: 'en/dimensional-modeling',
    flashcards: [
      { id: 'f-dim-1', front: { pt: 'Grão?', en: 'Grain?' }, back: { pt: 'Fato', en: 'Fact' } },
    ],
  },
  {
    id: 'study-cert',
    certId: 'gcp-pde',
    flashcards: [
      { id: 'f-cert-1', front: { pt: 'PDE?', en: 'PDE?' }, back: { pt: 'GCP', en: 'GCP' } },
    ],
  },
];

const graph = buildKnowledgeGraph(NOTES, TRACKS, CERTS, STUDY);

function nodeOf(slug: string, locale: 'pt' | 'en') {
  const node = getNoteNode(graph, slug, locale);
  if (node === undefined) throw new Error(`missing fixture node ${locale}/${slug}`);
  return node;
}

describe('buildKnowledgeGraph indexing', () => {
  it('keys every node by locale and slug and indexes slugs per locale', () => {
    expect([...graph.nodes.keys()].sort()).toEqual([
      'en/dimensional-modeling',
      'en/incremental-load',
      'en/scd-type-2',
      'pt/dimensional-modeling',
      'pt/incremental-load',
      'pt/scd-type-2',
    ]);
    expect(graph.bySlug.get('scd-type-2')).toEqual({
      pt: 'pt/scd-type-2',
      en: 'en/scd-type-2',
    });
    expect(graph.locales).toEqual(['en', 'pt']);
  });

  it('extracts outgoing wikilinks in document order', () => {
    expect(nodeOf('scd-type-2', 'pt').outgoingLinks).toEqual([
      'incremental-load',
      'dimensional-modeling',
    ]);
  });

  it('ignores notes without a usable slug instead of creating an empty node', () => {
    const sparse = buildKnowledgeGraph([
      note({ slug: '', locale: 'pt', title: 'sem slug' }),
      note({ slug: 'ok', locale: 'pt', title: 'ok' }),
    ]);
    expect([...sparse.nodes.keys()]).toEqual(['pt/ok']);
  });

  it('normalizes updatedAt to ISO strings and keeps unparseable values as-is', () => {
    expect(nodeOf('scd-type-2', 'pt').updatedAt).toBe('2026-12-01T00:00:00.000Z');
    expect(nodeOf('dimensional-modeling', 'pt').updatedAt).toBe('2026-11-30T12:00:00.000Z');
    expect(nodeOf('incremental-load', 'pt').updatedAt).toBeNull();

    const raw = buildKnowledgeGraph([
      { slug: 'raw', locale: 'pt', title: 'raw', updatedAt: 'not a date' },
    ]);
    expect(raw.nodes.get('pt/raw')?.updatedAt).toBe('not a date');
  });
});

describe('buildKnowledgeGraph backlinks', () => {
  it('attaches backlinks only within the linking note locale', () => {
    const pt = nodeOf('scd-type-2', 'pt');
    expect(pt.noteId).toBe('pt/scd-type-2');
    expect(pt.backlinks.map((link) => link.noteId)).toEqual(['pt/incremental-load']);
    expect(pt.backlinks[0]).toMatchObject({ slug: 'incremental-load', locale: 'pt' });
    expect(pt.backlinks.map((link) => link.locale)).not.toContain('en');

    const en = nodeOf('scd-type-2', 'en');
    expect(en.backlinks.map((link) => link.noteId)).toEqual(['en/incremental-load']);
  });

  it('counts degree as outgoing plus incoming links', () => {
    expect(nodeOf('scd-type-2', 'pt').degree).toBe(3); // 2 outgoing + 1 backlink
    expect(nodeOf('dimensional-modeling', 'pt').degree).toBe(1); // 0 outgoing + 1 backlink
  });

  it('keeps a dangling wikilink as an unresolved outgoing reference', () => {
    const pt = nodeOf('incremental-load', 'pt');
    expect(pt.outgoingLinks).toContain('ghost-note');
    // No phantom node is created for the dangling target.
    expect(graph.bySlug.has('ghost-note')).toBe(false);
    expect([...graph.nodes.values()].some((node) => node.slug === 'ghost-note')).toBe(false);
    // Nothing gains a backlink from it either.
    expect(
      [...graph.nodes.values()].flatMap((node) => node.backlinks.map((link) => link.noteId)),
    ).not.toContain('pt/ghost-note');
  });
});

describe('buildKnowledgeGraph provenance', () => {
  it('records track usage ordered by track order, localized to the note locale', () => {
    const pt = nodeOf('scd-type-2', 'pt');
    expect(pt.usedInTracks.map((usage) => usage.trackId)).toEqual([
      'analytics-engineer',
      'data-engineer',
    ]);
    expect(pt.usedInTracks[1]).toEqual({
      trackId: 'data-engineer',
      trackTitle: 'Engenharia de Dados',
      tierId: 'de-101',
      tierCode: '101',
      moduleId: 'de-101-modeling',
      moduleTitle: 'Modelagem dimensional',
    });

    const en = nodeOf('scd-type-2', 'en');
    expect(en.usedInTracks[1]?.trackTitle).toBe('Data Engineering');
    expect(en.usedInTracks[1]?.moduleTitle).toBe('Dimensional modeling');
  });

  it('records certification usage with provider and domain', () => {
    expect(nodeOf('scd-type-2', 'en').usedInCerts).toEqual([
      {
        certId: 'gcp-pde',
        provider: 'gcp',
        code: 'PDE',
        certTitle: 'Professional Data Engineer',
        domainId: 'pde-design',
        domainTitle: 'Designing systems',
      },
    ]);
  });

  it('counts study material, applying unpinned entries to both locales', () => {
    expect(nodeOf('scd-type-2', 'pt')).toMatchObject({ flashcardsCount: 1, quizCount: 1 });
    expect(nodeOf('scd-type-2', 'en')).toMatchObject({ flashcardsCount: 1, quizCount: 1 });
  });

  it('restricts locale-pinned study entries to their locale', () => {
    expect(nodeOf('dimensional-modeling', 'en').flashcardsCount).toBe(1);
    expect(nodeOf('dimensional-modeling', 'pt').flashcardsCount).toBe(0);
  });

  it('ignores study entries that target a missing note', () => {
    const only = buildKnowledgeGraph(
      [note({ slug: 'scd-type-2', locale: 'pt', title: 'SCD' })],
      [],
      [],
      [{ id: 'x', noteId: 'missing-note', flashcards: [{ id: 'f', front: { pt: '', en: '' }, back: { pt: '', en: '' } }] }],
    );
    expect(only.nodes.get('pt/scd-type-2')?.flashcardsCount).toBe(0);
  });
});

describe('lookups', () => {
  it('resolves a note only in the requested locale', () => {
    expect(getNoteNode(graph, 'scd-type-2', 'en')?.title).toBe('SCD type 2');
    expect(getNoteNode(graph, 'scd-type-2', 'pt')?.title).toBe('SCD tipo 2');
  });

  it('flags the cross-locale fallback in resolveNoteNode', () => {
    const ptOnly = buildKnowledgeGraph([note({ slug: 'only', locale: 'pt', title: 'Somente PT' })]);
    expect(resolveNoteNode(ptOnly, 'only', 'en')).toMatchObject({
      node: { title: 'Somente PT' },
      isFallback: true,
    });
    expect(resolveNoteNode(ptOnly, 'only', 'pt').isFallback).toBe(false);
    expect(resolveNoteNode(ptOnly, 'absent', 'pt')).toEqual({ node: undefined, isFallback: false });
  });

  it('lists all notes or one locale', () => {
    expect(listNotes(graph)).toHaveLength(6);
    expect(listNotes(graph, 'en').every((node) => node.locale === 'en')).toBe(true);
    expect(listNotes(graph, 'en')).toHaveLength(3);
  });

  it('resolves localized variants with a PT fallback', () => {
    expect(resolveLocalizedNote({ pt: 'a', en: 'b' }, 'en')).toEqual({
      entry: 'b',
      entryLocale: 'en',
      isFallback: false,
      availableLocales: ['pt', 'en'],
    });
    expect(resolveLocalizedNote({ pt: 'a' }, 'en')).toEqual({
      entry: 'a',
      entryLocale: 'pt',
      isFallback: true,
      availableLocales: ['pt'],
    });
    expect(resolveLocalizedNote({}, 'en')).toEqual({
      entry: undefined,
      entryLocale: null,
      isFallback: false,
      availableLocales: [],
    });
  });

  it('builds locale-aware hrefs', () => {
    expect(noteHref('pt', 'scd-type-2')).toBe('/notes/scd-type-2');
    expect(noteHref('en', 'scd-type-2')).toBe('/en/notes/scd-type-2');
    expect(trackHref('en', 'data-engineer')).toBe('/en/tracks/data-engineer');
    expect(certHref('pt', 'gcp-pde')).toBe('/certifications/gcp-pde');
  });
});

describe('getLocalGraph', () => {
  it('centers the requested note and never lists it as a neighbour', () => {
    const local = getLocalGraph(graph, 'scd-type-2', 'pt');
    expect(local.center).toMatchObject({
      id: 'pt/scd-type-2',
      kind: 'center',
      locale: 'pt',
      href: '/notes/scd-type-2',
      x: 0,
      y: 0,
    });
    expect(local.nodes.some((node) => node.id === local.center.id)).toBe(false);
    expect(local.isEmpty).toBe(false);
  });

  it('splits neighbours into outgoing and incoming, and appends track/cert badges', () => {
    const local = getLocalGraph(graph, 'scd-type-2', 'pt');
    const byKind = (kind: string) => local.nodes.filter((node) => node.kind === kind);

    expect(byKind('outgoing').map((node) => node.slug)).toEqual([
      'dimensional-modeling',
      'incremental-load',
    ]);
    expect(byKind('track').map((node) => node.slug)).toEqual([
      'analytics-engineer',
      'data-engineer',
    ]);
    expect(byKind('cert').map((node) => node.slug)).toEqual(['gcp-pde']);

    expect(byKind('track')[0]).toMatchObject({
      href: '/tracks/analytics-engineer',
      title: 'Engenharia de Analytics',
    });
    expect(byKind('cert')[0]?.href).toBe('/certifications/gcp-pde');
  });

  it('gives a node that only links in the incoming kind', () => {
    const graph2 = buildKnowledgeGraph([
      note({ slug: 'center', locale: 'pt', title: 'Centro' }),
      note({ slug: 'referrer', locale: 'pt', title: 'Referrer', body: '[[center]]' }),
    ]);
    const local = getLocalGraph(graph2, 'center', 'pt');
    expect(local.nodes.map((node) => [node.kind, node.slug])).toEqual([
      ['incoming', 'referrer'],
    ]);
    expect(local.edges).toEqual([
      {
        id: 'pt/referrer->pt/center',
        source: 'pt/referrer',
        target: 'pt/center',
        direction: 'incoming',
      },
    ]);
  });

  it('emits one node per neighbour but one edge per direction', () => {
    const local = getLocalGraph(graph, 'scd-type-2', 'pt');
    const ids = local.nodes.map((node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);
    // The same note is both an outgoing link and a backlink of the center;
    // it must still render once.
    expect(ids.filter((id) => id === 'pt/incremental-load')).toHaveLength(1);
    expect(local.nodes.filter((node) => node.kind === 'incoming')).toEqual([]);

    expect(local.edges.filter((edge) => edge.direction === 'outgoing')).toHaveLength(2);
    expect(local.edges.filter((edge) => edge.direction === 'incoming')).toHaveLength(1);
    expect(local.edges.filter((edge) => edge.direction === 'reference')).toHaveLength(3);
    expect(
      local.edges.every(
        (edge) => edge.source === local.center.id || edge.target === local.center.id,
      ),
    ).toBe(true);
  });

  it('drops a dangling outgoing link from the local graph', () => {
    const local = getLocalGraph(graph, 'incremental-load', 'pt');
    const outgoing = local.nodes.filter((node) => node.kind === 'outgoing');
    expect(outgoing.map((node) => node.slug)).toEqual(['scd-type-2']);
    expect(local.nodes.some((node) => node.slug === 'ghost-note')).toBe(false);
  });

  it('places every node at a distinct finite coordinate and is deterministic', () => {
    const local = getLocalGraph(graph, 'scd-type-2', 'pt');
    for (const node of [local.center, ...local.nodes]) {
      expect(Number.isFinite(node.x) && Number.isFinite(node.y)).toBe(true);
    }
    const positions = local.nodes.map((node) => `${node.x},${node.y}`);
    expect(new Set(positions).size).toBe(positions.length);
    expect(getLocalGraph(graph, 'scd-type-2', 'pt')).toEqual(local);
  });

  it('follows the cross-locale fallback for the center and flags it', () => {
    const ptOnly = buildKnowledgeGraph([
      note({
        slug: 'only',
        locale: 'pt',
        title: 'Somente PT',
        body: '[[scd-type-2]]',
      }),
      note({ slug: 'scd-type-2', locale: 'pt', title: 'SCD' }),
    ]);
    const local = getLocalGraph(ptOnly, 'only', 'en');
    expect(local.center).toMatchObject({ locale: 'pt', isFallback: true, href: '/notes/only' });
    expect(local.nodes.every((node) => node.locale === 'pt')).toBe(true);
  });

  it('returns an empty graph for an unknown slug', () => {
    const local = getLocalGraph(graph, 'does-not-exist', 'pt');
    expect(local.isEmpty).toBe(true);
    expect(local.nodes).toEqual([]);
    expect(local.edges).toEqual([]);
    expect(local.center).toMatchObject({ kind: 'center', title: 'does-not-exist' });
  });
});

describe('study collections', () => {
  it('collects nothing for a note without material', () => {
    expect(getStudyForNote(STUDY, { slug: 'incremental-load', locale: 'pt' })).toEqual({
      flashcards: [],
      quiz: { retake: true, questions: [] },
      sources: [],
    });
  });

  it('returns the note cards and quiz for both locales of an unpinned entry', () => {
    const pt = getStudyForNote(STUDY, { slug: 'scd-type-2', locale: 'pt' });
    expect(pt.flashcards.map((card) => card.id)).toEqual(['f-scd-1']);
    expect(pt.quiz.questions.map((question) => question.id)).toEqual(['q-scd-1']);
    expect(pt.sources).toEqual(['study-scd']);
    expect(getStudyForNote(STUDY, { slug: 'scd-type-2', locale: 'en' }).flashcards).toHaveLength(1);
  });

  it('honours locale-pinned entries', () => {
    expect(getStudyForNote(STUDY, { slug: 'dimensional-modeling', locale: 'en' }).sources).toEqual([
      'study-dimensional',
    ]);
    expect(getStudyForNote(STUDY, 'dimensional-modeling', 'pt').sources).toEqual([]);
  });

  it('aggregates a track from its module notes, deduplicated', () => {
    const collection = getStudyForTrack(STUDY, TRACKS[1], 'pt');
    expect(collection.sources).toEqual(['study-scd']);
    expect(collection.flashcards.map((card) => card.id)).toEqual(['f-scd-1']);
  });

  it('includes the same note twice in a track without duplicating cards', () => {
    const doubled: TrackData = {
      ...TRACKS[1],
      tiers: [
        TRACKS[1].tiers[0],
        {
          ...TRACKS[1].tiers[0],
          id: 'de-201',
          code: '201',
          modules: [TRACKS[1].tiers[0].modules[0]],
        },
      ],
    };
    const collection = getStudyForTrack(STUDY, doubled, 'pt');
    expect(collection.flashcards.map((card) => card.id)).toEqual(['f-scd-1']);
  });

  it('aggregates a cert from its own material plus its domain notes', () => {
    const en = getStudyForCert(STUDY, CERTS[0], 'en');
    expect(en.sources).toEqual(['study-scd', 'study-dimensional', 'study-cert']);
    expect(en.flashcards.map((card) => card.id)).toEqual(['f-scd-1', 'f-dim-1', 'f-cert-1']);
    // PT must not pick up the EN-pinned domain card, only the cert-level one and
    // the unpinned entry whose note belongs to a domain.
    const pt = getStudyForCert(STUDY, CERTS[0], 'pt');
    expect(pt.sources).toEqual(['study-scd', 'study-cert']);
    expect(pt.flashcards.map((card) => card.id)).toEqual(['f-scd-1', 'f-cert-1']);
  });
});
