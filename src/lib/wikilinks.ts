/**
 * Obsidian-style wikilinks: `[[slug]]` and `[[slug|Label]]`.
 *
 * Pure parsing helpers plus a small remark plugin. The plugin never resolves
 * links against content (that would couple markdown compilation to the
 * Content Layer); it only rewrites matched text into anchors with the
 * canonical note URL for the document's locale, keeping the raw slug in
 * `data-wikilink` so the build-time link checker can assert it exists.
 */

import type { Link, LinkData, Parent, PhrasingContent, Root, Text } from 'mdast';
import type { MdastPluginDefinition } from 'satteri';
import { visit } from 'unist-util-visit';

import { DEFAULT_LOCALE, type Locale } from './i18n';

const WIKILINK_PATTERN = /\[\[([^\]|\n]+?)(?:\|([^\]\n]*))?\]\]/g;

/** `scd-type-2`, `pt/scd-type-2`, `pt/scd-type-2.md` all normalize the slug. */
export function normalizeSlug(input: string): string {
  return input
    .trim()
    .replace(/^\.?\//, '')
    .replace(/\.(md|mdx)$/i, '')
    .replace(/\s+/g, '-')
    .toLowerCase()
    .replace(/\/+$/, '');
}

/** Drops a locale or `notes/` prefix so wikilinks stay locale-relative. */
function stripTargetPrefix(input: string): string {
  return input.trim().replace(/^(?:(?:pt|en)\/|notes\/)+/i, '');
}

/**
 * Parses a Content Layer entry id (`pt/scd-type-2`, `pt/scd-type-2.md`) or a
 * bare slug. Bare slugs belong to the default locale.
 */
export function parseNoteEntryId(id: string): { locale: Locale; slug: string } {
  const raw = (id ?? '').trim();
  const match = /^(pt|en)\/(.+)$/i.exec(raw);
  if (match) {
    return { locale: match[1].toLowerCase() as Locale, slug: normalizeSlug(match[2]) };
  }
  return { locale: DEFAULT_LOCALE, slug: normalizeSlug(raw) };
}

/**
 * Removes fenced code blocks and inline code spans so `[[slug]]` written as an
 * example (in docs, or in a code sample) never becomes a graph edge.
 */
export function stripCode(markdown: string): string {
  const out: string[] = [];
  let fence: string | null = null;

  for (const line of markdown.split('\n')) {
    const opener = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (opener && opener[1][0] === fence[0] && opener[1].length >= fence.length) {
        fence = null;
      }
      out.push('');
      continue;
    }
    if (opener) {
      fence = opener[1];
      out.push('');
      continue;
    }
    out.push(line);
  }

  return out.join('\n').replace(/``[^`\n]*``/g, '').replace(/`[^`\n]*`/g, '');
}

/** Deduplicated outgoing wikilink slugs, in document order. */
export function extractWikilinks(markdown: string): string[] {
  const source = stripCode(markdown ?? '');
  const seen = new Set<string>();
  const slugs: string[] = [];

  for (const match of source.matchAll(WIKILINK_PATTERN)) {
    const slug = normalizeSlug(stripTargetPrefix(match[1] ?? ''));
    if (slug === '' || seen.has(slug)) continue;
    seen.add(slug);
    slugs.push(slug);
  }

  return slugs;
}

/** `scd-type-2` -> `Scd Type 2`, used when no title or label is available. */
export function formatSlugLabel(slug: string): string {
  const cleaned = parseNoteEntryId(slug).slug.replace(/[/_-]+/g, ' ').trim();
  if (cleaned === '') return slug;
  return cleaned
    .split(/\s+/)
    .map((word) => (word.length === 0 ? word : word[0].toUpperCase() + word.slice(1)))
    .join(' ');
}

export function noteUrl(locale: Locale, slug: string): string {
  return locale === 'en' ? `/en/notes/${slug}` : `/notes/${slug}`;
}

type WikilinkPart =
  | { type: 'text'; value: string }
  | { type: 'wikilink'; slug: string; label: string | undefined };

function splitWikilinks(value: string): WikilinkPart[] {
  const parts: WikilinkPart[] = [];
  let cursor = 0;

  for (const match of value.matchAll(WIKILINK_PATTERN)) {
    const start = match.index ?? 0;
    if (start > cursor) parts.push({ type: 'text', value: value.slice(cursor, start) });

    const rawLabel = match[2];
    parts.push({
      type: 'wikilink',
      slug: normalizeSlug(stripTargetPrefix(match[1] ?? '')),
      label: rawLabel === undefined ? undefined : rawLabel.trim(),
    });
    cursor = start + match[0].length;
  }

  if (cursor < value.length) parts.push({ type: 'text', value: value.slice(cursor) });
  return parts;
}

function detectLocale(filePath: string): Locale {
  return /(^|[\\/])notes[\\/]en[\\/]/.test(filePath) ? 'en' : DEFAULT_LOCALE;
}

function labelFor(slug: string, rawLabel: string | undefined, titles: Record<string, string>): string {
  if (rawLabel !== undefined && rawLabel !== '') return rawLabel;
  return titles[slug] ?? formatSlugLabel(slug);
}

/** The anchor node every pipeline variant emits for one wikilink. */
function buildLinkNode(locale: Locale, slug: string, label: string): Link {
  return {
    type: 'link',
    url: noteUrl(locale, slug),
    title: null,
    children: [{ type: 'text', value: label }],
    data: {
      hProperties: {
        className: ['wikilink'],
        'data-wikilink': slug,
      },
    } as LinkData,
  };
}

function toPhrasing(
  parts: WikilinkPart[],
  locale: Locale,
  titles: Record<string, string>,
): PhrasingContent[] {
  return parts.flatMap((part): PhrasingContent[] => {
    if (part.type === 'text') {
      return part.value === '' ? [] : [{ type: 'text' as const, value: part.value }];
    }
    if (part.slug === '') return [];
    return [buildLinkNode(locale, part.slug, labelFor(part.slug, part.label, titles))];
  });
}

export interface RemarkWikilinksOptions {
  /** Optional `slug -> title` maps per locale; labels win over these. */
  titles?: Record<string, Record<string, string>>;
}

/**
 * Remark transformer factory: rewrites wikilinks inside `text` nodes into
 * anchors, skipping `code`, `inlineCode` and existing `link` content.
 */
export function remarkWikilinks(options: RemarkWikilinksOptions = {}) {
  const titles = options.titles ?? {};

  return (tree: Root, file?: { path?: string }): void => {
    const locale = detectLocale(typeof file?.path === 'string' ? file.path : '');
    const titleMap = titles[locale] ?? {};

    visit(tree, 'text', (node: Text, index, parent: Parent | undefined) => {
      if (!parent || index === undefined || index === null) return;
      if (parent.type === 'link' || parent.type === 'linkReference') return;
      if (!node.value.includes('[[')) return;

      const parts = splitWikilinks(node.value);
      if (parts.every((part) => part.type === 'text')) return;

      const replacement = toPhrasing(parts, locale, titleMap);

      parent.children.splice(index, 1, ...replacement);
      // Continue after the injected nodes instead of re-visiting them.
      return index + replacement.length;
    });
  };
}

/**
 * Sätteri variant of the same transform.
 *
 * Astro 7's default Markdown processor is Sätteri, not `unified`; its mdast
 * plugins are visitor objects rather than unified transformers. This is the
 * exact same rewrite expressed for that pipeline, so the site keeps working
 * without pulling `@astrojs/markdown-remark` in as a second Markdown engine.
 */
export function createWikilinkMdastPlugin(
  options: RemarkWikilinksOptions = {},
): MdastPluginDefinition {
  const titles = options.titles ?? {};

  return {
    name: 'dcg-wikilinks',
    text(node, context) {
      if (!node.value.includes('[[')) return;

      const parent = context.parent(node);
      if (parent !== undefined && (parent.type === 'link' || parent.type === 'linkReference')) {
        return;
      }

      const parts = splitWikilinks(node.value);
      if (parts.every((part) => part.type === 'text')) return;

      const locale = detectLocale(context.fileURL?.pathname ?? '');
      const replacement = toPhrasing(parts, locale, titles[locale] ?? {});
      if (replacement.length === 0) return;

      context.replaceNode(node, replacement);
    },
  };
}

/** Ready-made plugin instance for `satteri({ mdastPlugins: [...] })`. */
export const wikilinkMdastPlugin = createWikilinkMdastPlugin();

export default remarkWikilinks;
