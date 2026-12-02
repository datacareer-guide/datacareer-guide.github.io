/**
 * Content integrity, read straight from disk.
 *
 * The Content Layer schema validates shapes at build time, but it cannot see
 * relationships between collections: a track can reference a certification id
 * that does not exist, a study file can point at a renamed note, and a
 * wikilink can rot. This suite reads `src/content` with `fs` + `js-yaml`
 * instead of `astro:content`, so it fails in CI on those cross-references
 * without needing an Astro build.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

import { extractWikilinks, normalizeSlug } from '@/lib/wikilinks';

const CONTENT_DIR = new URL('../src/content/', import.meta.url);
const LOCALES = ['pt', 'en'] as const;
type Locale = (typeof LOCALES)[number];
const LEVELS = ['101', '201', '301', 'meta'];

interface LocalizedText {
  pt?: string;
  en?: string;
}

interface TrackModule {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  notes?: string[];
  requires?: string[];
  project?: { title: LocalizedText; summary: LocalizedText };
}

interface TrackTier {
  id: string;
  code: string;
  title: LocalizedText;
  modules: TrackModule[];
}

interface Track {
  id: string;
  order?: number;
  title: LocalizedText;
  subtitle?: LocalizedText;
  description?: LocalizedText;
  tiers: TrackTier[];
  branches?: { fromTier: string; toTrack: string; label: LocalizedText; description: LocalizedText }[];
  relatedCerts?: string[];
}

interface CertDomain {
  id: string;
  title: LocalizedText;
  objectives?: LocalizedText[];
  notes?: string[];
}

interface Cert {
  id: string;
  provider: string;
  code: string;
  title: LocalizedText;
  summary?: LocalizedText;
  domains?: CertDomain[];
}

interface Study {
  noteId?: string;
  certId?: string;
  flashcards?: { id: string; front: LocalizedText; back: LocalizedText }[];
  quiz?: {
    retake: boolean;
    questions: {
      id: string;
      type?: 'single' | 'multiple';
      question: LocalizedText;
      options: { id: string; text: LocalizedText }[];
      answers: string[];
      explanation: LocalizedText;
    }[];
  };
}

interface Note {
  locale: Locale;
  slug: string;
  file: string;
  frontmatter: Record<string, unknown>;
  body: string;
}

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

function readYamlCollection<T>(name: string): { file: string; data: T }[] {
  const dir = fileURLToPath(new URL(`${name}/`, CONTENT_DIR));
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.ya?ml$/.test(entry.name))
    .map((entry) => ({
      file: `${name}/${entry.name}`,
      data: load(readFileSync(join(dir, entry.name), 'utf8')) as T,
    }));
}

function splitFrontmatter(markdown: string): { frontmatter: Record<string, unknown>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(markdown);
  if (match === null) throw new Error('file has no YAML frontmatter');
  const frontmatter = (load(match[1]) ?? {}) as Record<string, unknown>;
  return { frontmatter, body: markdown.slice(match[0].length) };
}

function readNotes(): Note[] {
  const notes: Note[] = [];
  for (const locale of LOCALES) {
    const dir = fileURLToPath(new URL(`notes/${locale}`, CONTENT_DIR));
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isFile() || !/\.mdx?$/.test(entry.name)) continue;
      const file = `notes/${locale}/${entry.name}`;
      const raw = readFileSync(join(dir, entry.name), 'utf8');
      const { frontmatter, body } = splitFrontmatter(raw);
      notes.push({
        locale,
        slug: entry.name.replace(/\.mdx?$/, ''),
        file,
        frontmatter,
        body,
      });
    }
  }
  return notes;
}

const tracks = readYamlCollection<Track>('tracks');
const certs = readYamlCollection<Cert>('certifications');
const study = readYamlCollection<Study>('study');
const notes = readNotes();

const noteSlugs = new Set(notes.map((note) => note.slug));
const trackIds = new Set(tracks.map((entry) => entry.data.id));
const certIds = new Set(certs.map((entry) => entry.data.id));
const moduleIdsByTrack = new Map(
  tracks.map((entry) => [
    entry.data.id,
    new Set(entry.data.tiers.flatMap((tier) => tier.modules.map((module) => module.id))),
  ]),
);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns a readable reason when a localized field is missing a locale. */
function localizationGap(value: LocalizedText | undefined, path: string): string[] {
  if (value === undefined) return [`${path}: missing`];
  const gaps: string[] = [];
  for (const locale of LOCALES) {
    const text = value[locale];
    if (typeof text !== 'string' || text.trim() === '') gaps.push(`${path}.${locale}`);
  }
  const unknown = Object.keys(value).filter((key) => !LOCALES.includes(key as Locale));
  for (const key of unknown) gaps.push(`${path}.${key} (unknown locale)`);
  return gaps;
}

/** Every reader-facing string of a track, flattened for the locale check. */
function trackLocalizedText(track: Track, path: string): { value: LocalizedText; path: string }[] {
  const fields: { value: LocalizedText; path: string }[] = [
    { value: track.title, path: `${path}.title` },
  ];
  if (track.subtitle) fields.push({ value: track.subtitle, path: `${path}.subtitle` });
  if (track.description) fields.push({ value: track.description, path: `${path}.description` });

  for (const tier of track.tiers) {
    fields.push({ value: tier.title, path: `${path}.tiers[${tier.id}].title` });
    for (const module of tier.modules) {
      fields.push({ value: module.title, path: `${path}.${module.id}.title` });
      fields.push({ value: module.summary, path: `${path}.${module.id}.summary` });
      if (module.project) {
        fields.push({ value: module.project.title, path: `${path}.${module.id}.project.title` });
        fields.push({ value: module.project.summary, path: `${path}.${module.id}.project.summary` });
      }
    }
  }

  for (const branch of track.branches ?? []) {
    fields.push({ value: branch.label, path: `${path}.branches[${branch.toTrack}].label` });
    fields.push({ value: branch.description, path: `${path}.branches[${branch.toTrack}].description` });
  }
  return fields;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('content set', () => {
  it('loads every collection', () => {
    expect(tracks.length).toBeGreaterThan(0);
    expect(certs.length).toBeGreaterThan(0);
    expect(study.length).toBeGreaterThan(0);
    expect(notes.length).toBeGreaterThan(0);
  });

  it('gives every note a translation in both locales', () => {
    const missing = [...noteSlugs].filter(
      (slug) => !notes.some((note) => note.slug === slug && note.locale === 'pt')
        || !notes.some((note) => note.slug === slug && note.locale === 'en'),
    );
    expect(missing).toEqual([]);
  });

  it('keeps slugs unique per locale', () => {
    for (const locale of LOCALES) {
      const slugs = notes.filter((note) => note.locale === locale).map((note) => note.slug);
      const duplicates = slugs.filter((slug, index) => slugs.indexOf(slug) !== index);
      expect(duplicates).toEqual([]);
    }
    // `.md` and `.mdx` with the same stem would collide in the graph.
    const filenames = notes.map((note) => note.file);
    expect(filenames.filter((file, index) => filenames.indexOf(file) !== index)).toEqual([]);
  });

  it('keeps track, cert and study ids unique', () => {
    for (const [label, ids] of [
      ['tracks', tracks.map((entry) => entry.data.id)],
      ['certifications', certs.map((entry) => entry.data.id)],
      ['study', study.map((entry) => entry.data.noteId ?? entry.data.certId ?? '')],
    ] as const) {
      expect([...new Set(ids)].length, `${label} ids`).toBe(ids.length);
      expect(ids, `${label} ids`).not.toContain('');
    }
  });
});

describe('note frontmatter', () => {
  it('declares the fields the collection schema requires', () => {
    const problems: string[] = [];
    for (const note of notes) {
      const { title, summary, level, tags } = note.frontmatter;
      if (typeof title !== 'string' || title.trim() === '') problems.push(`${note.file}: title`);
      if (typeof summary !== 'string' || summary.trim() === '') problems.push(`${note.file}: summary`);
      if (typeof level !== 'string' || !LEVELS.includes(level)) problems.push(`${note.file}: level`);
      if (!Array.isArray(tags)) problems.push(`${note.file}: tags`);
      if (note.body.trim() === '') problems.push(`${note.file}: empty body`);
    }
    expect(problems).toEqual([]);
  });
});

describe('bilingual completeness', () => {
  it('translates every reader-facing track string', () => {
    const gaps = tracks.flatMap((entry) =>
      trackLocalizedText(entry.data, entry.file).flatMap((field) =>
        localizationGap(field.value, field.path),
      ),
    );
    expect(gaps).toEqual([]);
  });

  it('translates every reader-facing certification string', () => {
    const gaps: string[] = [];
    for (const entry of certs) {
      const cert = entry.data;
      gaps.push(...localizationGap(cert.title, `${entry.file}.title`));
      if (cert.summary) gaps.push(...localizationGap(cert.summary, `${entry.file}.summary`));
      for (const domain of cert.domains ?? []) {
        gaps.push(...localizationGap(domain.title, `${entry.file}.${domain.id}.title`));
        for (const [index, objective] of (domain.objectives ?? []).entries()) {
          gaps.push(...localizationGap(objective, `${entry.file}.${domain.id}.objectives[${index}]`));
        }
      }
    }
    expect(gaps).toEqual([]);
  });

  it('translates every reader-facing study string', () => {
    const gaps: string[] = [];
    for (const entry of study) {
      for (const card of entry.data.flashcards ?? []) {
        gaps.push(...localizationGap(card.front, `${entry.file}.${card.id}.front`));
        gaps.push(...localizationGap(card.back, `${entry.file}.${card.id}.back`));
      }
      for (const question of entry.data.quiz?.questions ?? []) {
        gaps.push(...localizationGap(question.question, `${entry.file}.${question.id}.question`));
        gaps.push(...localizationGap(question.explanation, `${entry.file}.${question.id}.explanation`));
        for (const option of question.options) {
          gaps.push(...localizationGap(option.text, `${entry.file}.${question.id}.${option.id}`));
        }
      }
    }
    expect(gaps).toEqual([]);
  });
});

describe('cross-references', () => {
  it('resolves every wikilink to a note in the same locale', () => {
    const dangling: string[] = [];
    for (const note of notes) {
      for (const target of extractWikilinks(note.body)) {
        const exists = notes.some(
          (candidate) => candidate.locale === note.locale && candidate.slug === target,
        );
        if (!exists) dangling.push(`${note.file} -> [[${target}]]`);
      }
    }
    expect(dangling).toEqual([]);
  });

  it('points every study file at an existing note or certification', () => {
    const problems: string[] = [];
    for (const entry of study) {
      const { noteId, certId } = entry.data;
      if (noteId === undefined && certId === undefined) problems.push(`${entry.file}: no target`);
      if (noteId !== undefined && !noteSlugs.has(normalizeSlug(noteId.replace(/^(pt|en)\//, '')))) {
        problems.push(`${entry.file}: unknown noteId ${noteId}`);
      }
      if (certId !== undefined && !certIds.has(certId)) {
        problems.push(`${entry.file}: unknown certId ${certId}`);
      }
      const cardIds = (entry.data.flashcards ?? []).map((card) => card.id);
      if (cardIds.length !== new Set(cardIds).size) {
        problems.push(`${entry.file}: duplicate flashcard id`);
      }
      for (const question of entry.data.quiz?.questions ?? []) {
        if (question.answers.length === 0) {
          problems.push(`${entry.file}: ${question.id} has no answer`);
        }
        for (const answer of question.answers) {
          if (!question.options.some((option) => option.id === answer)) {
            problems.push(`${entry.file}: ${question.id} answer ${answer} is not an option`);
          }
        }
        if ((question.type ?? 'single') === 'single' && question.answers.length > 1) {
          problems.push(`${entry.file}: ${question.id} is single-answer but has ${question.answers.length}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('resolves every track reference', () => {
    const problems: string[] = [];
    for (const entry of tracks) {
      const track = entry.data;
      const modules = moduleIdsByTrack.get(track.id) ?? new Set<string>();

      for (const certId of track.relatedCerts ?? []) {
        if (!certIds.has(certId)) problems.push(`${entry.file}: unknown relatedCert ${certId}`);
      }
      for (const branch of track.branches ?? []) {
        if (!trackIds.has(branch.toTrack)) problems.push(`${entry.file}: unknown branch ${branch.toTrack}`);
      }

      const tierIds = new Set<string>();
      for (const tier of track.tiers) {
        if (tierIds.has(tier.id)) problems.push(`${entry.file}: duplicate tier ${tier.id}`);
        tierIds.add(tier.id);

        for (const module of tier.modules) {
          for (const ref of module.notes ?? []) {
            const slug = normalizeSlug(ref);
            // A module may link a note anywhere in the site, or a sibling
            // module inside the same track (that is how prerequisites read).
            if (!noteSlugs.has(slug) && !modules.has(slug)) {
              problems.push(`${entry.file}: ${module.id} -> unknown note ${ref}`);
            }
          }
          for (const ref of module.requires ?? []) {
            if (!modules.has(ref)) problems.push(`${entry.file}: ${module.id} requires unknown ${ref}`);
          }
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it('resolves every certification domain note', () => {
    const problems: string[] = [];
    for (const entry of certs) {
      for (const domain of entry.data.domains ?? []) {
        for (const ref of domain.notes ?? []) {
          if (!noteSlugs.has(normalizeSlug(ref))) {
            problems.push(`${entry.file}: ${domain.id} -> unknown note ${ref}`);
          }
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
