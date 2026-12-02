/**
 * Knowledge graph builder.
 *
 * Deliberately free of `astro:content` imports: this module takes plain
 * objects, so it is unit-testable under Vitest without Astro's virtual
 * modules, and it stays a pure function of the content snapshot. Pages map
 * collection entries onto `NoteInput` / `TrackData` / `CertData` / `StudyData`
 * and call in here once per build.
 */

import { pickLocalized, type Locale } from './i18n';
import { extractWikilinks, normalizeSlug, parseNoteEntryId } from './wikilinks';

export type { Locale };

export interface LocalizedText {
  pt: string;
  en: string;
}

export type NoteLevel = '101' | '201' | '301' | 'meta';
export type TierCode = '101' | '201' | '301' | 'branch';

export interface NoteReference {
  title: string;
  url: string;
  kind: 'official-docs' | 'book' | 'article' | 'video' | 'repo';
}

export interface NoteInput {
  /** Content Layer entry id, e.g. `pt/scd-type-2`. */
  id?: string;
  slug: string;
  locale: Locale;
  title: string;
  summary?: string;
  level?: NoteLevel | string;
  tags?: string[];
  status?: 'published' | 'draft';
  updatedAt?: Date | string;
  refs?: NoteReference[];
  body?: string;
}

export interface TrackProject {
  title: LocalizedText;
  /** The scenario the reader is dropped into. */
  summary: LocalizedText;
  /** What the reader hands in. */
  deliverable?: LocalizedText;
  /** Short checks the reader runs against their own work. */
  criteria: LocalizedText[];
}

/** The module contract the owner writes: what the reader gets, not the subject. */
export interface ModuleOutcome {
  /** What the reader can do when the module is done, one line. */
  can?: LocalizedText;
  /** The artefact or project that proves it. */
  deliverable?: LocalizedText;
  /** Rough time budget, e.g. "4-6 h". */
  effort?: string;
}

export interface TrackModule {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  outcome?: ModuleOutcome;
  notes?: string[];
  requires?: string[];
  project?: TrackProject;
  branchTag?: LocalizedText;
}

export interface TrackTier {
  id: string;
  code: TierCode;
  title: LocalizedText;
  modules: TrackModule[];
}

export interface TrackBranch {
  fromTier: string;
  toTrack: string;
  label: LocalizedText;
  description: LocalizedText;
}

export interface TrackData {
  id: string;
  order?: number;
  title: LocalizedText;
  subtitle?: LocalizedText;
  description?: LocalizedText;
  accent?: 'accent' | 'branch' | 'cert';
  tiers: TrackTier[];
  branches?: TrackBranch[];
  relatedCerts?: string[];
}

export interface CertDomain {
  id: string;
  weight?: string;
  title: LocalizedText;
  objectives?: LocalizedText[];
  notes?: string[];
  officialDocs?: { title: string; url: string }[];
}

export interface CertData {
  id: string;
  provider: 'gcp' | 'aws' | 'azure' | string;
  code: string;
  title: LocalizedText;
  summary?: LocalizedText;
  officialGuideUrl?: string;
  /** The vendor's own page for the certification. */
  certificationUrl?: string;
  /** Where the reader books the exam. */
  registrationUrl?: string;
  /** The vendor's sample questions. */
  sampleQuestionsUrl?: string;
  /** The vendor's learning path or specialization. */
  learningPathUrl?: string;
  /** Facts a reader checks before paying. */
  exam?: {
    length?: string;
    price?: string;
    format?: string;
    validity?: string;
    languages?: string;
  };
  status?: 'active' | 'planned';
  domains?: CertDomain[];
}

export interface StudyFlashcard {
  id: string;
  front: LocalizedText;
  back: LocalizedText;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface StudyQuizOption {
  id: string;
  text: LocalizedText;
}

export interface StudyQuizQuestion {
  id: string;
  /** One answer or several; the answer set is always an array. */
  type?: 'single' | 'multiple';
  question: LocalizedText;
  options: StudyQuizOption[];
  answers: string[];
  explanation: LocalizedText;
}

/** A quiz block: the questions and the author's settings. */
export interface StudyQuiz {
  /** Whether the reader may take it again. The author decides. */
  retake: boolean;
  questions: StudyQuizQuestion[];
}

export interface StudyData {
  id?: string;
  noteId?: string;
  certId?: string;
  flashcards?: StudyFlashcard[];
  quiz?: StudyQuiz;
}

export interface Backlink {
  noteId: string;
  slug: string;
  locale: Locale;
  title: string;
}

export interface TrackUsage {
  trackId: string;
  trackTitle: string;
  tierId: string;
  tierCode: TierCode;
  moduleId: string;
  moduleTitle: string;
}

export interface CertUsage {
  certId: string;
  provider: string;
  code: string;
  certTitle: string;
  domainId: string;
  domainTitle: string;
}

export interface NoteGraphNode {
  /** `${locale}/${slug}` — the graph's primary key. */
  noteId: string;
  entryId: string;
  slug: string;
  locale: Locale;
  title: string;
  summary: string;
  level: string;
  tags: string[];
  updatedAt: string | null;
  outgoingLinks: string[];
  backlinks: Backlink[];
  usedInTracks: TrackUsage[];
  usedInCerts: CertUsage[];
  flashcardsCount: number;
  quizCount: number;
  degree: number;
}

export interface KnowledgeGraph {
  nodes: Map<string, NoteGraphNode>;
  /** slug -> locale -> noteId, for locale-aware wikilink resolution. */
  bySlug: Map<string, Partial<Record<Locale, string>>>;
  tracks: TrackData[];
  certifications: CertData[];
  study: StudyData[];
  locales: Locale[];
}

export type LocalGraphNodeKind = 'center' | 'outgoing' | 'incoming' | 'cert' | 'track';
export type LocalGraphEdgeDirection = 'outgoing' | 'incoming' | 'reference';

export interface LocalGraphNode {
  id: string;
  slug: string;
  locale: Locale;
  title: string;
  kind: LocalGraphNodeKind;
  href: string;
  /** Deterministic SVG-ready coordinates; center is always (0, 0). */
  x: number;
  y: number;
  /** True when the node is shown in the fallback locale. */
  isFallback?: boolean;
}

export interface LocalGraphEdge {
  id: string;
  source: string;
  target: string;
  direction: LocalGraphEdgeDirection;
}

export interface LocalGraphData {
  slug: string;
  locale: Locale;
  center: LocalGraphNode;
  /** One-hop neighbours and badges; never contains the center node. */
  nodes: LocalGraphNode[];
  edges: LocalGraphEdge[];
  isEmpty: boolean;
}

export interface LocalizedNoteResolution<T> {
  entry: T | undefined;
  entryLocale: Locale | null;
  isFallback: boolean;
  availableLocales: Locale[];
}

export interface StudyCollection {
  flashcards: StudyFlashcard[];
  quiz: { retake: boolean; questions: StudyQuizQuestion[] };
  /** Source study entry ids, deduplicated, in input order. */
  sources: string[];
}

// ---------------------------------------------------------------------------
// Hrefs
// ---------------------------------------------------------------------------

export function noteId(locale: Locale, slug: string): string {
  return `${locale}/${slug}`;
}

export function noteHref(locale: Locale, slug: string): string {
  return locale === 'en' ? `/en/notes/${slug}` : `/notes/${slug}`;
}

export function trackHref(locale: Locale, trackId: string): string {
  return locale === 'en' ? `/en/tracks/${trackId}` : `/tracks/${trackId}`;
}

/** A course page: a track module (a certification keeps its own URL). */
export function courseHref(locale: Locale, courseId: string): string {
  return locale === 'en' ? `/en/courses/${courseId}` : `/courses/${courseId}`;
}

export function certHref(locale: Locale, certId: string): string {
  return locale === 'en' ? `/en/certifications/${certId}` : `/certifications/${certId}`;
}

/** A flashcard study session: one pass over a single deck (a study entry). */
export function flashcardHref(locale: Locale, studyId: string): string {
  return locale === 'en' ? `/en/flashcards/${studyId}` : `/flashcards/${studyId}`;
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

interface TrackUsageTemplate {
  trackId: string;
  trackOrder: number;
  trackTitle: LocalizedText;
  tierId: string;
  tierCode: TierCode;
  tierOrder: number;
  moduleId: string;
  moduleTitle: LocalizedText;
  moduleOrder: number;
}

interface CertUsageTemplate {
  certId: string;
  certTitle: LocalizedText;
  provider: string;
  code: string;
  domainId: string;
  domainTitle: LocalizedText;
  domainOrder: number;
}

function resolveStudySlug(raw: string): { locale: Locale | null; slug: string } {
  const trimmed = raw.trim();
  const { locale, slug } = parseNoteEntryId(trimmed);
  return { locale: /^(pt|en)\//i.test(trimmed) ? locale : null, slug };
}

function studyKey(locale: Locale | null, slug: string): string {
  return `${locale ?? '*'}/${slug}`;
}

function normalizeDate(value: Date | string | undefined): string | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString();
  }
  return null;
}

function byNumberThenId(
  a: { order: number; id: string },
  b: { order: number; id: string },
): number {
  return a.order === b.order ? a.id.localeCompare(b.id) : a.order - b.order;
}

/**
 * Indexes notes, then attaches backlinks, track/cert provenance and study
 * counts. Complexity is O(notes + module references + study entries).
 */
export function buildKnowledgeGraph(
  notes: readonly NoteInput[],
  tracks: readonly TrackData[] = [],
  certifications: readonly CertData[] = [],
  study: readonly StudyData[] = [],
): KnowledgeGraph {
  const nodes = new Map<string, NoteGraphNode>();
  const bySlug = new Map<string, Partial<Record<Locale, string>>>();
  const locales = new Set<Locale>();

  for (const input of notes) {
    const slug = parseNoteEntryId(input.slug ?? input.id ?? '').slug;
    if (slug === '') continue;

    const locale = input.locale;
    const id = noteId(locale, slug);
    const node: NoteGraphNode = {
      noteId: id,
      entryId: input.id ?? id,
      slug,
      locale,
      title: input.title,
      summary: input.summary ?? '',
      level: input.level ?? '',
      tags: [...(input.tags ?? [])],
      updatedAt: normalizeDate(input.updatedAt),
      outgoingLinks: extractWikilinks(input.body ?? ''),
      backlinks: [],
      usedInTracks: [],
      usedInCerts: [],
      flashcardsCount: 0,
      quizCount: 0,
      degree: 0,
    };

    nodes.set(id, node);
    const variants = bySlug.get(slug) ?? {};
    variants[locale] = id;
    bySlug.set(slug, variants);
    locales.add(locale);
  }

  // Backlinks: one pass over every note's outgoing slugs.
  for (const node of nodes.values()) {
    for (const targetSlug of node.outgoingLinks) {
      const targetId = bySlug.get(targetSlug)?.[node.locale];
      if (targetId === undefined) continue;
      const target = nodes.get(targetId);
      if (!target) continue;
      if (target.backlinks.some((link) => link.noteId === node.noteId)) continue;
      target.backlinks.push({
        noteId: node.noteId,
        slug: node.slug,
        locale: node.locale,
        title: node.title,
      });
    }
  }

  // Track provenance, indexed by slug so each note is touched once.
  const trackUsages = new Map<string, TrackUsageTemplate[]>();
  tracks.forEach((track, trackIndex) => {
    const trackOrder = track.order ?? trackIndex;
    track.tiers.forEach((tier, tierIndex) => {
      tier.modules.forEach((module, moduleIndex) => {
        for (const rawSlug of module.notes ?? []) {
          const slug = normalizeSlug(rawSlug);
          if (slug === '') continue;
          const list = trackUsages.get(slug) ?? [];
          list.push({
            trackId: track.id,
            trackOrder,
            trackTitle: track.title,
            tierId: tier.id,
            tierCode: tier.code,
            tierOrder: tierIndex,
            moduleId: module.id,
            moduleTitle: module.title,
            moduleOrder: moduleIndex,
          });
          trackUsages.set(slug, list);
        }
      });
    });
  });

  // Certification provenance, same shape.
  const certUsages = new Map<string, CertUsageTemplate[]>();
  certifications.forEach((cert) => {
    (cert.domains ?? []).forEach((domain, domainIndex) => {
      for (const rawSlug of domain.notes ?? []) {
        const slug = normalizeSlug(rawSlug);
        if (slug === '') continue;
        const list = certUsages.get(slug) ?? [];
        list.push({
          certId: cert.id,
          certTitle: cert.title,
          provider: cert.provider,
          code: cert.code,
          domainId: domain.id,
          domainTitle: domain.title,
          domainOrder: domainIndex,
        });
        certUsages.set(slug, list);
      }
    });
  });

  // Study material can target a note (optionally locale-pinned) or a cert.
  const flashcardCounts = new Map<string, number>();
  const quizCounts = new Map<string, number>();
  for (const entry of study) {
    if (entry.noteId === undefined || entry.noteId.trim() === '') continue;
    const { locale, slug } = resolveStudySlug(entry.noteId);
    if (slug === '') continue;
    const key = studyKey(locale, slug);
    flashcardCounts.set(key, (flashcardCounts.get(key) ?? 0) + (entry.flashcards?.length ?? 0));
    quizCounts.set(key, (quizCounts.get(key) ?? 0) + (entry.quiz?.questions.length ?? 0));
  }

  for (const node of nodes.values()) {
    const exact = studyKey(node.locale, node.slug);
    const anyLocale = studyKey(null, node.slug);

    node.flashcardsCount = (flashcardCounts.get(exact) ?? 0) + (flashcardCounts.get(anyLocale) ?? 0);
    node.quizCount = (quizCounts.get(exact) ?? 0) + (quizCounts.get(anyLocale) ?? 0);

    const trackTemplates = [...(trackUsages.get(node.slug) ?? [])];
    trackTemplates.sort((a, b) =>
      a.trackOrder !== b.trackOrder
        ? a.trackOrder - b.trackOrder
        : a.tierOrder !== b.tierOrder
          ? a.tierOrder - b.tierOrder
          : a.moduleOrder - b.moduleOrder,
    );
    node.usedInTracks = trackTemplates.map((usage) => ({
      trackId: usage.trackId,
      trackTitle: pickLocalized(usage.trackTitle, node.locale),
      tierId: usage.tierId,
      tierCode: usage.tierCode,
      moduleId: usage.moduleId,
      moduleTitle: pickLocalized(usage.moduleTitle, node.locale),
    }));

    const certTemplates = [...(certUsages.get(node.slug) ?? [])];
    certTemplates.sort((a, b) =>
      byNumberThenId(
        { order: a.domainOrder, id: a.domainId },
        { order: b.domainOrder, id: b.domainId },
      ),
    );
    node.usedInCerts = certTemplates.map((usage) => ({
      certId: usage.certId,
      provider: usage.provider,
      code: usage.code,
      certTitle: pickLocalized(usage.certTitle, node.locale),
      domainId: usage.domainId,
      domainTitle: pickLocalized(usage.domainTitle, node.locale),
    }));

    node.backlinks.sort((a, b) => a.slug.localeCompare(b.slug));
    node.degree = node.outgoingLinks.length + node.backlinks.length;
  }

  return {
    nodes,
    bySlug,
    tracks: [...tracks],
    certifications: [...certifications],
    study: [...study],
    locales: [...locales].sort(),
  };
}

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

export function getNoteNode(
  graph: KnowledgeGraph,
  slug: string,
  locale: Locale,
): NoteGraphNode | undefined {
  const noteIdByLocale = graph.bySlug.get(normalizeSlug(slug));
  const id = noteIdByLocale?.[locale];
  return id === undefined ? undefined : graph.nodes.get(id);
}

/** Same-locale lookup with an explicit cross-locale fallback. */
export function resolveNoteNode(
  graph: KnowledgeGraph,
  slug: string,
  locale: Locale,
): { node: NoteGraphNode | undefined; isFallback: boolean } {
  const exact = getNoteNode(graph, slug, locale);
  if (exact) return { node: exact, isFallback: false };
  const other: Locale = locale === 'en' ? 'pt' : 'en';
  const fallback = getNoteNode(graph, slug, other);
  return { node: fallback, isFallback: fallback !== undefined };
}

export function listNotes(graph: KnowledgeGraph, locale?: Locale): NoteGraphNode[] {
  const all = [...graph.nodes.values()];
  return locale === undefined ? all : all.filter((node) => node.locale === locale);
}

/** Picks the requested translation, flagging when the other locale is used. */
export function resolveLocalizedNote<T>(
  variants: { pt?: T; en?: T },
  locale: Locale,
): LocalizedNoteResolution<T> {
  const availableLocales = (['pt', 'en'] as const).filter(
    (candidate) => variants[candidate] !== undefined,
  );

  const direct = variants[locale];
  if (direct !== undefined) {
    return { entry: direct, entryLocale: locale, isFallback: false, availableLocales };
  }

  const other: Locale = locale === 'en' ? 'pt' : 'en';
  const fallback = variants[other];
  if (fallback !== undefined) {
    return { entry: fallback, entryLocale: other, isFallback: true, availableLocales };
  }

  return { entry: undefined, entryLocale: null, isFallback: false, availableLocales };
}

// ---------------------------------------------------------------------------
// Local graph (radius 1)
// ---------------------------------------------------------------------------

const CENTER_RADIUS = 0;
const NOTE_RADIUS = 150;
const BADGE_RADIUS = 240;

function point(radius: number, angle: number): { x: number; y: number } {
  const value = (n: number): number => Math.round(n * 100) / 100;
  return { x: value(Math.cos(angle) * radius), y: value(Math.sin(angle) * radius) };
}

/**
 * Ego-network for one note: outgoing neighbours on the left arc, backlinks on
 * the right arc, track/cert badges on the top outer arc. Coordinates are a
 * deterministic function of the neighbour order, so snapshots are stable.
 */
export function getLocalGraph(
  graph: KnowledgeGraph,
  slug: string,
  locale: Locale,
): LocalGraphData {
  const normalized = normalizeSlug(slug);
  const exactCenter = getNoteNode(graph, normalized, locale);
  const other: Locale = locale === 'en' ? 'pt' : 'en';
  const centerNode = exactCenter ?? getNoteNode(graph, normalized, other);
  const centerLocale = centerNode?.locale ?? locale;
  const center: LocalGraphNode = {
    id: centerNode?.noteId ?? noteId(centerLocale, normalized),
    slug: normalized,
    locale: centerLocale,
    title: centerNode?.title ?? normalized,
    kind: 'center',
    href: noteHref(centerLocale, normalized),
    isFallback: exactCenter === undefined && centerNode !== undefined,
    ...point(CENTER_RADIUS, 0),
  };

  if (!centerNode) {
    return { slug: normalized, locale, center, nodes: [], edges: [], isEmpty: true };
  }

  const graphLocale = centerNode.locale;
  const nodes: LocalGraphNode[] = [];
  const edges: LocalGraphEdge[] = [];
  const seen = new Set<string>([center.id]);

  const pushNode = (node: LocalGraphNode): boolean => {
    if (seen.has(node.id)) return false;
    seen.add(node.id);
    nodes.push(node);
    return true;
  };

  // Outgoing: wikilinks authored in this note.
  const outgoingSlugs = [...centerNode.outgoingLinks].sort();
  outgoingSlugs.forEach((targetSlug, index) => {
    const exact = getNoteNode(graph, targetSlug, graphLocale);
    const fallback = exact ?? getNoteNode(graph, targetSlug, other);
    if (!fallback) return;
    const isFallback = exact === undefined;
    const position = point(
      NOTE_RADIUS,
      Math.PI / 2 + ((index + 1) / (outgoingSlugs.length + 1)) * Math.PI,
    );
    pushNode({
      id: fallback.noteId,
      slug: fallback.slug,
      locale: fallback.locale,
      title: fallback.title,
      kind: 'outgoing',
      href: noteHref(fallback.locale, fallback.slug),
      isFallback,
      ...position,
    });
    edges.push({
      id: `${center.id}->${fallback.noteId}`,
      source: center.id,
      target: fallback.noteId,
      direction: 'outgoing',
    });
  });

  // Incoming: backlinks, always same-locale by construction.
  const backlinkSlugs = centerNode.backlinks.map((link) => link.slug).sort();
  backlinkSlugs.forEach((sourceSlug, index) => {
    const neighbor = getNoteNode(graph, sourceSlug, graphLocale);
    if (!neighbor) return;
    const position = point(
      NOTE_RADIUS,
      -Math.PI / 2 + ((index + 1) / (backlinkSlugs.length + 1)) * Math.PI,
    );
    pushNode({
      id: neighbor.noteId,
      slug: neighbor.slug,
      locale: neighbor.locale,
      title: neighbor.title,
      kind: 'incoming',
      href: noteHref(neighbor.locale, neighbor.slug),
      ...position,
    });
    edges.push({
      id: `${neighbor.noteId}->${center.id}`,
      source: neighbor.noteId,
      target: center.id,
      direction: 'incoming',
    });
  });

  // Badges: tracks and certifications the note is used in.
  const badgeTrackIds = [...new Set(centerNode.usedInTracks.map((usage) => usage.trackId))];
  const badgeCertIds = [...new Set(centerNode.usedInCerts.map((usage) => usage.certId))];
  const badges: LocalGraphNode[] = [];

  for (const trackId of badgeTrackIds) {
    const usage = centerNode.usedInTracks.find((item) => item.trackId === trackId);
    if (!usage) continue;
    badges.push({
      id: `track:${trackId}`,
      slug: trackId,
      locale: graphLocale,
      title: usage.trackTitle,
      kind: 'track',
      href: trackHref(graphLocale, trackId),
      x: 0,
      y: 0,
    });
  }

  for (const certId of badgeCertIds) {
    const usage = centerNode.usedInCerts.find((item) => item.certId === certId);
    if (!usage) continue;
    badges.push({
      id: `cert:${certId}`,
      slug: certId,
      locale: graphLocale,
      title: usage.certTitle,
      kind: 'cert',
      href: certHref(graphLocale, certId),
      x: 0,
      y: 0,
    });
  }

  badges.forEach((badge, index) => {
    const angle = -Math.PI + ((index + 1) / (badges.length + 1)) * Math.PI;
    const positioned: LocalGraphNode = { ...badge, ...point(BADGE_RADIUS, angle) };
    if (!pushNode(positioned)) return;
    edges.push({
      id: `${center.id}=>${positioned.id}`,
      source: center.id,
      target: positioned.id,
      direction: 'reference',
    });
  });

  return { slug: normalized, locale, center, nodes, edges, isEmpty: nodes.length === 0 };
}

// ---------------------------------------------------------------------------
// Study material
// ---------------------------------------------------------------------------

function studyEntryId(entry: StudyData, index: number): string {
  return entry.id ?? entry.noteId ?? entry.certId ?? `study-${index}`;
}

function collect(entries: StudyData[]): StudyCollection {
  const flashcards: StudyFlashcard[] = [];
  const quiz: StudyQuizQuestion[] = [];
  const sources: string[] = [];
  const seenCards = new Set<string>();
  const seenQuestions = new Set<string>();

  entries.forEach((entry, index) => {
    const source = studyEntryId(entry, index);
    if (!sources.includes(source)) sources.push(source);

    for (const card of entry.flashcards ?? []) {
      if (seenCards.has(card.id)) continue;
      seenCards.add(card.id);
      flashcards.push(card);
    }
    for (const question of entry.quiz?.questions ?? []) {
      if (seenQuestions.has(question.id)) continue;
      seenQuestions.add(question.id);
      quiz.push(question);
    }
  });

  /* A merged collection may be retaken only if every source allows it. */
  const retake = entries.every((entry) => entry.quiz?.retake !== false);
  return { flashcards, quiz: { retake, questions: quiz }, sources };
}

function noteStudyEntries(study: readonly StudyData[], slug: string, locale: Locale): StudyData[] {
  const target = normalizeSlug(slug);
  return study.filter((entry) => {
    if (entry.noteId === undefined) return false;
    const resolved = resolveStudySlug(entry.noteId);
    return resolved.slug === target && (resolved.locale === null || resolved.locale === locale);
  });
}

/** Flashcards and quiz items attached to one note. */
export function getStudyForNote(
  study: readonly StudyData[],
  note: { slug: string; locale?: Locale } | string,
  locale: Locale = 'pt',
): StudyCollection {
  const target = typeof note === 'string' ? { slug: note, locale } : { slug: note.slug, locale: note.locale ?? locale };
  return collect(noteStudyEntries(study, target.slug, target.locale));
}

/** Aggregates every module note of a track (all tiers, in authored order). */
export function getStudyForTrack(
  study: readonly StudyData[],
  track: TrackData,
  locale: Locale = 'pt',
): StudyCollection {
  const entries: StudyData[] = [];
  for (const tier of track.tiers ?? []) {
    for (const module of tier.modules ?? []) {
      for (const rawSlug of module.notes ?? []) {
        entries.push(...noteStudyEntries(study, rawSlug, locale));
      }
    }
  }
  return collect(entries);
}

/** Aggregates study material pinned to a cert plus material from its domains. */
export function getStudyForCert(
  study: readonly StudyData[],
  cert: CertData,
  locale: Locale = 'pt',
): StudyCollection {
  const domainSlugs = new Set<string>();
  for (const domain of cert.domains ?? []) {
    for (const rawSlug of domain.notes ?? []) {
      domainSlugs.add(resolveStudySlug(rawSlug).slug);
    }
  }

  const entries: StudyData[] = [];
  for (const entry of study) {
    if (entry.certId === cert.id) {
      entries.push(entry);
      continue;
    }
    if (entry.noteId === undefined) continue;
    const target = resolveStudySlug(entry.noteId);
    if (domainSlugs.has(target.slug) && (target.locale === null || target.locale === locale)) {
      entries.push(entry);
    }
  }

  return collect(entries);
}
