/**
 * Content Layer collections for the Astro 7 data store.
 *
 * Note ids come from the file path relative to `src/content/notes`, so the
 * locale is part of the id (`pt/scd-type-2`, `en/scd-type-2`) while the slug
 * stays the wikilink key. Tracks, certifications and study material are YAML
 * because they are structured data, not prose.
 */

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Every reader-facing string exists in both locales. */
const localizedText = z.object({ pt: z.string(), en: z.string() });

const quizQuestion = z.object({
  id: z.string(),
  /** One answer, or several; the flow is the same, only the input changes. */
  type: z.enum(['single', 'multiple']).default('single'),
  question: localizedText,
  options: z
    .array(
      z.object({
        id: z.string(),
        text: localizedText,
      }),
    )
    .min(2),
  /** Always an array, even for a single-answer question. */
  answers: z.array(z.string()).min(1),
  explanation: localizedText,
  /**
   * Where the reader can go after reading the explanation: one of our notes, the
   * lesson or course that teaches it, and a primary source when one exists.
   */
  related: z
    .array(
      z.object({
        note: z.string().optional(),
        lesson: z.string().optional(),
        course: z.string().optional(),
        title: z.string().optional(),
        url: z.string().url().optional(),
      }),
    )
    .default([]),
});

/** A quiz: its questions plus the settings its author decides. */
const quizBlock = z.object({
  /** The author decides; false means one attempt per quiz. */
  retake: z.boolean().default(false),
  questions: z.array(quizQuestion).default([]),
});

const reference = z.object({
  title: z.string(),
  url: z.string().url(),
  kind: z.enum(['official-docs', 'book', 'article', 'video', 'repo']).default('official-docs'),
});

const lessons = defineCollection({
  loader: glob({ pattern: '{pt,en}/*.md', base: './src/content/lessons' }),
  schema: z.object({
    /** The course this lesson belongs to: a track module id or a certification id. */
    courseId: z.string(),
    /** For a certification course, which exam domain the lesson covers. */
    domainId: z.string().optional(),
    order: z.number().int(),
    title: z.string(),
    /** One line: what the reader can do when the lesson is done. */
    goal: z.string(),
    minutes: z.number().int().positive(),
    /**
     * The lesson's only assessment: a multiple-choice quiz. There are no open
     * exercises in this product; the project at the end of the course is where
     * the reader builds something.
     */
    quiz: quizBlock.optional(),
    refs: z.array(reference).default([]),
    status: z.enum(['published', 'draft']).default('published'),
    /**
     * Whether the teaching text exists. A lesson with a pending body stays on
     * the course page as part of the plan, without being a link: a link that
     * opens an empty page lies.
     */
    bodyStatus: z.enum(['pending', 'ready']).default('ready'),
  }),
});

/**
 * A simulado: the mock exam that closes a certification course. It is not the
 * lesson quiz. It carries its own bank, grouped by exam domain, and the vendor's
 * pass line, because the real exam belongs to the vendor.
 */
const exams = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/exams' }),
  schema: z.object({
    id: z.string(),
    certId: z.string(),
    title: localizedText.optional(),
    /** Minutes. Omit for an untimed practice run. */
    timeLimitMinutes: z.number().int().positive().optional(),
    /** The vendor's published cut score, on the vendor's own scale. */
    passScore: z.number().optional(),
    passScoreScale: z.number().optional(),
    domains: z
      .array(
        z.object({
          id: z.string(),
          title: localizedText,
          questions: z.array(quizQuestion).default([]),
        }),
      )
      .default([]),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    level: z.enum(['101', '201', '301', 'meta']),
    tags: z.array(z.string()).default([]),
    status: z.enum(['published', 'draft']).default('published'),
    updatedAt: z.coerce.date().optional(),
    refs: z.array(reference).default([]),
  }),
});

const tracks = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/tracks' }),
  schema: z.object({
    id: z.string(),
    order: z.number().int().default(0),
    title: localizedText,
    subtitle: localizedText,
    description: localizedText,
    accent: z.enum(['accent', 'branch', 'cert']).default('accent'),
    tiers: z.array(
      z.object({
        id: z.string(),
        code: z.enum(['101', '201', '301', 'branch']),
        title: localizedText,
        modules: z.array(
          z.object({
            id: z.string(),
            title: localizedText,
            summary: localizedText,
            /**
             * The module contract. `summary` describes the subject; these three
             * describe what the reader gets, so a track page can say what the
             * next node is worth before they commit to it. Optional while the
             * owner fills them in: `scripts/content-gaps.mjs` lists what is empty.
             */
            outcome: z
              .object({
                /** What the reader can do when the module is done, one line. */
                can: localizedText,
                /** The artefact or project that proves it. */
                deliverable: localizedText.optional(),
                /** Rough time budget, e.g. "4-6 h". */
                effort: z.string().optional(),
              })
              .partial()
              .optional(),
            notes: z.array(z.string()).default([]),
            requires: z.array(z.string()).default([]),
            /**
             * The course's deliverable, in the shape the owner already writes in
             * the vault: a scenario, what to hand in, and the criteria that say
             * it is right. A course ends here, not on a badge.
             */
            project: z
              .object({
                title: localizedText,
                /** The scenario: what the situation is, in a paragraph. */
                summary: localizedText,
                /** What the reader hands in. */
                deliverable: localizedText.optional(),
                /** Short checks the reader can run against their own work. */
                criteria: z.array(localizedText).default([]),
              })
              .optional(),
            branchTag: localizedText.optional(),
          }),
        ),
      }),
    ),
    branches: z
      .array(
        z.object({
          fromTier: z.string(),
          toTrack: z.string(),
          label: localizedText,
          description: localizedText,
        }),
      )
      .default([]),
    relatedCerts: z.array(z.string()).default([]),
  }),
});

const certifications = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/certifications' }),
  schema: z.object({
    id: z.string(),
    provider: z.enum(['gcp', 'aws', 'azure']),
    code: z.string(),
    title: localizedText,
    summary: localizedText,
    /** The exam guide itself, usually a PDF from the vendor. */
    officialGuideUrl: z.string().url().optional(),
    /** The vendor's own page for the certification. */
    certificationUrl: z.string().url().optional(),
    /** Where the reader books the exam. */
    registrationUrl: z.string().url().optional(),
    /** The vendor's sample questions, usually a form. */
    sampleQuestionsUrl: z.string().url().optional(),
    /** The vendor's own learning path or specialization. */
    learningPathUrl: z.string().url().optional(),
    /** Facts a reader checks before paying: length, price, format, validity. */
    exam: z
      .object({
        length: z.string().optional(),
        price: z.string().optional(),
        format: z.string().optional(),
        validity: z.string().optional(),
        languages: z.string().optional(),
      })
      .optional(),
    status: z.enum(['active', 'planned']).default('active'),
    domains: z.array(
      z.object({
        id: z.string(),
        weight: z.string().optional(),
        title: localizedText,
        objectives: z.array(localizedText).default([]),
        notes: z.array(z.string()).default([]),
        officialDocs: z
          .array(
            z.object({
              title: z.string(),
              url: z.string().url(),
            }),
          )
          .default([]),
      }),
    ),
  }),
});

const study = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/content/study' }),
  schema: z.object({
    noteId: z.string().optional(),
    certId: z.string().optional(),
    flashcards: z
      .array(
        z.object({
          id: z.string(),
          front: localizedText,
          back: localizedText,
          difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
        }),
      )
      .default([]),
    quiz: quizBlock.optional(),
  }),
});

export const collections = { notes, tracks, certifications, study, lessons, exams };
