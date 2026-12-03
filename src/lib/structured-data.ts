/**
 * JSON-LD structured data builders.
 *
 * Pure and framework-free (only a type-only import from `./i18n`), so it is
 * unit-testable under Vitest and reusable from every server-rendered page.
 * Each builder returns a plain object; `BaseLayout` wraps the page's nodes
 * into a single `@graph` under `@context: "https://schema.org"`.
 *
 * Honesty rules: nothing here invents ratings, prices, dates, authors or
 * reviews. `dateModified` and `timeRequired` come only from data that exists.
 */

import type { Locale } from './i18n';

/** The public origin; every `@id` is stable and absolute against it. */
export const SITE_ORIGIN = 'https://linhagem.dev.br';
export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const BREADCRUMB_ID = `${SITE_ORIGIN}/#breadcrumb`;

const languageTag = (locale: Locale): string => (locale === 'en' ? 'en' : 'pt-BR');

/** Resolve a path to an absolute URL against the site origin. */
function absolute(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `${SITE_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;
}

/** Whole minutes -> ISO 8601 duration (`PT45M`, `PT1H30M`). */
export function isoDuration(minutes: number): string {
  const total = Math.max(0, Math.floor(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `PT${rest}M`;
  return rest === 0 ? `PT${hours}H` : `PT${hours}H${rest}M`;
}

/** ISO date string from a Date or parseable string; undefined when absent. */
function isoDate(value: Date | string | null | undefined): string | undefined {
  if (value === null || value === undefined) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function organizationNode(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: 'Linhagem',
    url: SITE_ORIGIN,
    logo: '/brand/linhagem-mark.svg',
  };
}

export function websiteNode(locale: Locale): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'Linhagem',
    url: locale === 'en' ? `${SITE_ORIGIN}/en/` : `${SITE_ORIGIN}/`,
    inLanguage: languageTag(locale),
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function breadcrumbNode(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    '@id': BREADCRUMB_ID,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absolute(item.url),
    })),
  };
}

export interface CourseNodeInput {
  name: string;
  description: string;
  url: string;
  locale: Locale;
  /** Organization `@id` that provides the course; defaults to Linhagem. */
  provider?: string;
}

export function courseNode(input: CourseNodeInput): Record<string, unknown> {
  const url = absolute(input.url);
  return {
    '@type': 'Course',
    '@id': url,
    name: input.name,
    description: input.description,
    url,
    inLanguage: languageTag(input.locale),
    provider: { '@id': input.provider ?? ORGANIZATION_ID },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'online',
    },
  };
}

export interface NoteNodeInput {
  name: string;
  description: string;
  url: string;
  locale: Locale;
  dateModified?: Date | string | null;
}

export function noteNode(input: NoteNodeInput): Record<string, unknown> {
  const url = absolute(input.url);
  const node: Record<string, unknown> = {
    '@type': 'Article',
    '@id': url,
    name: input.name,
    description: input.description,
    url,
    inLanguage: languageTag(input.locale),
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
  };
  const dateModified = isoDate(input.dateModified);
  if (dateModified !== undefined) node.dateModified = dateModified;
  return node;
}

export interface LearningResourceNodeInput {
  name: string;
  description: string;
  url: string;
  locale: Locale;
  /** Minutes. */
  timeRequired: number;
  /** The course node's `@id` this lesson is part of. */
  isPartOf: string;
}

export function learningResourceNode(input: LearningResourceNodeInput): Record<string, unknown> {
  const url = absolute(input.url);
  return {
    '@type': 'LearningResource',
    '@id': url,
    name: input.name,
    description: input.description,
    url,
    inLanguage: languageTag(input.locale),
    timeRequired: isoDuration(input.timeRequired),
    isPartOf: { '@id': absolute(input.isPartOf) },
  };
}
