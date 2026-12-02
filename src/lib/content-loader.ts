/**
 * Server-side content loader.
 *
 * The Content Layer is the only source of truth; this module reads it once per
 * build, maps every entry onto the plain shapes `@/lib/graph` expects, and
 * memoizes the resulting bundle so N pages cost one graph build. Nothing here
 * is imported by a client island at runtime — islands take the props they need
 * from pages, so `astro:content` never reaches the browser bundle.
 */

import { getCollection, type CollectionEntry } from 'astro:content';

import type {
  CertData,
  KnowledgeGraph,
  NoteGraphNode,
  NoteInput,
  StudyData,
  TrackData,
} from '@/lib/graph';
import { buildKnowledgeGraph } from '@/lib/graph';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n';
import { parseNoteEntryId } from '@/lib/wikilinks';

export type NoteEntry = CollectionEntry<'notes'>;
export type TrackEntry = CollectionEntry<'tracks'>;
export type CertEntry = CollectionEntry<'certifications'>;
export type StudyEntry = CollectionEntry<'study'>;

/** A note entry paired with its graph identity and node, for page rendering. */
export interface NoteRecord {
  entry: NoteEntry;
  slug: string;
  locale: Locale;
  /** True when the requested locale was missing and the other one is served. */
  isFallback: boolean;
  /** Present unless the entry was excluded from the graph. */
  node: NoteGraphNode | undefined;
}

/** A track entry plus its graph-facing data. */
export interface TrackRecord {
  entry: TrackEntry;
  track: TrackData;
}

/** A certification entry plus its graph-facing data. */
export interface CertRecord {
  entry: CertEntry;
  cert: CertData;
}

/** What a note page needs to show its flashcards/quiz counters. */
export interface StudyCounts {
  flashcards: number;
  quiz: number;
}

/**
 * The single prop shape `TrackAtlasInteractive` accepts for its certificates
 * card; built here so pages never re-derive titles per locale.
 */
export interface RelatedCertMeta {
  id: string;
  code: string;
  title: string;
  provider: string;
}

export interface SiteData {
  /** Raw entries, so pages can call `render(entry)` from `astro:content`. */
  notes: NoteEntry[];
  tracks: TrackEntry[];
  certifications: CertEntry[];
  study: StudyEntry[];
  /** `${locale}/${slug}` -> note record. */
  noteRecords: Map<string, NoteRecord>;
  /** Track id -> track record. */
  trackRecords: Map<string, TrackRecord>;
  /** Certification id -> certification record. */
  certRecords: Map<string, CertRecord>;
  graph: KnowledgeGraph;
}

function toNoteInput(entry: NoteEntry): NoteInput {
  const { locale, slug } = parseNoteEntryId(entry.id);
  return {
    id: entry.id,
    slug,
    locale,
    title: entry.data.title,
    summary: entry.data.summary,
    level: entry.data.level,
    tags: entry.data.tags,
    status: entry.data.status,
    updatedAt: entry.data.updatedAt,
    refs: entry.data.refs,
    body: entry.body ?? '',
  };
}

function toTrackData(entry: TrackEntry): TrackData {
  return { ...entry.data };
}

function toCertData(entry: CertEntry): CertData {
  return { ...entry.data };
}

function toStudyData(entry: StudyEntry): StudyData {
  return {
    id: entry.id,
    noteId: entry.data.noteId,
    certId: entry.data.certId,
    flashcards: entry.data.flashcards,
    quiz: entry.data.quiz,
  };
}

function noteKey(locale: Locale, slug: string): string {
  return `${locale}/${slug}`;
}

function byOrder<T extends { order?: number }>(
  a: { id: string; data: T },
  b: { id: string; data: T },
): number {
  const orderA = a.data.order ?? 0;
  const orderB = b.data.order ?? 0;
  return orderA === orderB ? a.id.localeCompare(b.id) : orderA - orderB;
}

async function loadCollections(): Promise<SiteData> {
  const [entries, trackEntries, certEntries, studyEntries] = await Promise.all([
    getCollection('notes'),
    getCollection('tracks'),
    getCollection('certifications'),
    getCollection('study'),
  ]);

  const notes = entries
    .filter((entry) => (entry.body ?? '').trim() !== '')
    .sort((a, b) => a.id.localeCompare(b.id));
  const tracks = trackEntries.sort((a, b) => byOrder(a, b));
  const certifications = certEntries.sort((a, b) => a.id.localeCompare(b.id));
  const study = studyEntries.sort((a, b) => a.id.localeCompare(b.id));

  const trackRecords = new Map<string, TrackRecord>();
  for (const entry of tracks) {
    trackRecords.set(entry.data.id, { entry, track: toTrackData(entry) });
  }

  const certRecords = new Map<string, CertRecord>();
  for (const entry of certifications) {
    certRecords.set(entry.data.id, { entry, cert: toCertData(entry) });
  }

  const graph = buildKnowledgeGraph(
    notes.map(toNoteInput),
    tracks.map((entry) => toTrackData(entry)),
    certifications.map((entry) => toCertData(entry)),
    study.map(toStudyData),
  );

  const noteRecords = new Map<string, NoteRecord>();
  for (const entry of notes) {
    const { locale, slug } = parseNoteEntryId(entry.id);
    noteRecords.set(noteKey(locale, slug), {
      entry,
      slug,
      locale,
      isFallback: false,
      node: graph.nodes.get(`${locale}/${slug}`),
    });
  }

  return {
    notes,
    tracks,
    certifications,
    study,
    noteRecords,
    trackRecords,
    certRecords,
    graph,
  };
}

let cached: Promise<SiteData> | undefined;

/** One graph build per Astro process; every page awaits the same promise. */
export function loadSiteData(): Promise<SiteData> {
  cached ??= loadCollections();
  return cached;
}

export async function getTrackById(id: string): Promise<TrackRecord | undefined> {
  const data = await loadSiteData();
  return data.trackRecords.get(id);
}

export async function getCertById(id: string): Promise<CertRecord | undefined> {
  const data = await loadSiteData();
  return data.certRecords.get(id);
}

/**
 * Note lookup by wikilink slug. Falls back to the other locale so an
 * untranslated note still resolves and can announce the fallback itself.
 */
export async function getNoteBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<NoteRecord | undefined> {
  const data = await loadSiteData();
  const wanted = parseNoteEntryId(slug);
  const exact = data.noteRecords.get(noteKey(locale, wanted.slug));
  if (exact) return exact;

  const other: Locale = locale === 'en' ? 'pt' : 'en';
  const fallback = data.noteRecords.get(noteKey(other, wanted.slug));
  return fallback ? { ...fallback, isFallback: true } : undefined;
}

/** Every note of one locale, ordered by level then slug, for index pages. */
export async function listNotes(locale: Locale): Promise<NoteGraphNode[]> {
  const data = await loadSiteData();
  return [...data.graph.nodes.values()]
    .filter((node) => node.locale === locale)
    .sort((a, b) => (a.level === b.level ? a.slug.localeCompare(b.slug) : a.level.localeCompare(b.level)));
}

/** Related certifications of a track, already localized for the atlas card. */
export async function getRelatedCertsMeta(
  trackId: string,
  locale: Locale,
): Promise<RelatedCertMeta[]> {
  const data = await loadSiteData();
  const record = data.trackRecords.get(trackId);
  if (!record) return [];

  const metas: RelatedCertMeta[] = [];
  for (const certId of record.track.relatedCerts ?? []) {
    const cert = data.certRecords.get(certId);
    if (!cert) continue;
    metas.push({
      id: cert.cert.id,
      code: cert.cert.code,
      title: cert.cert.title[locale] || cert.cert.title.pt,
      provider: cert.cert.provider,
    });
  }
  return metas;
}

/** `slug -> { flashcards, quiz }` for the track checklist counters. */
export async function getStudyCountsByNote(
  locale: Locale,
): Promise<Record<string, StudyCounts>> {
  const data = await loadSiteData();
  const counts: Record<string, StudyCounts> = {};

  for (const node of data.graph.nodes.values()) {
    if (node.locale !== locale) continue;
    if (node.flashcardsCount === 0 && node.quizCount === 0) continue;
    counts[node.slug] = { flashcards: node.flashcardsCount, quiz: node.quizCount };
  }

  return counts;
}
