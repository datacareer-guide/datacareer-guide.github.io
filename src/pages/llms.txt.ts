/**
 * `/llms.txt` — the index a language model reads before fetching anything else.
 *
 * Generated from the content at build time, so it never drifts: adding a track,
 * a certification or a note changes this file on the next build. The format is
 * the one the spec describes: a title, a one-line summary, then sections of
 * `- [name](url): what it is`.
 */
import type { APIRoute } from 'astro';

import { listLessons, loadSiteData } from '@/lib/content-loader';
import { certHref, noteHref, trackHref } from '@/lib/graph';
import { pickLocalized } from '@/lib/i18n';
import { SITE_ORIGIN } from '@/lib/structured-data';

export const prerender = true;

const line = (name: string, href: string, description: string): string =>
  `- [${name}](${SITE_ORIGIN}${href}): ${description.replace(/\s+/g, ' ').trim()}`;

export const GET: APIRoute = async () => {
  const data = await loadSiteData();
  const lessons = await listLessons('pt');

  const out: string[] = [];

  out.push('# Linhagem');
  out.push('');
  out.push(
    '> A career guide for data work, in Portuguese and English. Tracks list their modules in order; each module says what it requires first, which note explains it, and which exam domain it prepares. Notes are short reference entries; courses end on a project or on a mock exam.',
  );
  out.push('');
  out.push(
    'Portuguese lives at the root, English under `/en/`. Every page declares its counterpart with hreflang, so the two versions are translations of the same content, not duplicates.',
  );
  out.push('');

  out.push('## Tracks');
  out.push('');
  for (const [id, record] of data.trackRecords) {
    const track = record.track;
    out.push(
      line(
        pickLocalized(track.title, 'pt'),
        trackHref('pt', id),
        pickLocalized(track.description ?? track.title, 'pt'),
      ),
    );
  }
  out.push('');

  out.push('## Certifications');
  out.push('');
  for (const [id, record] of data.certRecords) {
    const cert = record.cert;
    out.push(
      line(
        `${cert.code}: ${pickLocalized(cert.title, 'pt')}`,
        certHref('pt', id),
        cert.summary ? pickLocalized(cert.summary, 'pt') : pickLocalized(cert.title, 'pt'),
      ),
    );
  }
  out.push('');

  out.push('## Notes');
  out.push('');
  for (const [key, note] of data.graph.nodes) {
    if (!key.startsWith('pt/')) continue;
    out.push(line(note.title, noteHref('pt', note.slug), note.summary));
  }
  out.push('');

  out.push('## Lessons');
  out.push('');
  for (const { slug, entry } of lessons) {
    out.push(line(entry.data.title, `/lessons/${slug}`, entry.data.goal));
  }
  out.push('');

  out.push('## Optional');
  out.push('');
  out.push(line('Flashcards', '/flashcards', 'A deck per note, studied one card at a time.'));
  out.push(line('Mock exams', '/certifications', 'Timed practice graded by exam domain.'));
  out.push(line('About', '/sobre', 'Why the site exists, who writes it, and what stays free.'));
  out.push(line('How to contribute', '/contributing', 'The shapes the content layer accepts.'));
  out.push(line('Privacy', '/privacy', 'What the site measures and what it stores.'));
  out.push('');

  return new Response(`${out.join('\n')}\n`, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
};
