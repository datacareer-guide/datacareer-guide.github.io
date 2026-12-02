#!/usr/bin/env node
/**
 * Content gap report.
 *
 * The owner writes the curriculum; this script only says what is missing, so
 * no one has to diff 30 modules by hand. It reads the content collections as
 * plain YAML/Markdown (no Astro runtime) and writes `docs/content-todo.md`.
 *
 *   node scripts/content-gaps.mjs          # write the report
 *   node scripts/content-gaps.mjs --check  # exit 1 when a module has no outcome
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import yaml from 'js-yaml';

const TRACKS = 'src/content/tracks';
const NOTES = 'src/content/notes/pt';
const STUDY = 'src/content/study';
const REPORT = 'docs/content-todo.md';
const checkOnly = process.argv.includes('--check');

const readingTime = (body) => Math.max(1, Math.round(body.trim().split(/\s+/).length / 200));

const decks = new Set(
  readdirSync(STUDY)
    .filter((file) => file.endsWith('.yaml'))
    .map((file) => yaml.load(readFileSync(join(STUDY, file), 'utf8')))
    .map((doc) => doc?.noteId)
    .filter(Boolean),
);

const notes = readdirSync(NOTES)
  .filter((file) => file.endsWith('.md'))
  .map((file) => {
    const raw = readFileSync(join(NOTES, file), 'utf8');
    const slug = file.replace(/\.md$/, '');
    return {
      slug,
      minutes: readingTime(raw),
      hasDeck: decks.has(slug),
      links: (raw.match(/\[\[[^\]]+\]\]/g) ?? []).length,
    };
  });

const noteBySlug = new Map(notes.map((note) => [note.slug, note]));
const rows = [];
let missingOutcome = 0;

for (const file of readdirSync(TRACKS).filter((name) => name.endsWith('.yaml'))) {
  const track = yaml.load(readFileSync(join(TRACKS, file), 'utf8'));
  for (const tier of track.tiers ?? []) {
    for (const module of tier.modules ?? []) {
      const outcome = module.outcome ?? {};
      const moduleNotes = (module.notes ?? []).map((slug) => noteBySlug.get(slug));
      const gaps = [];
      if (!outcome.can) gaps.push('resultado (o que a pessoa sabe fazer)');
      if (!outcome.deliverable) gaps.push('entrega (artefato ou projeto)');
      if (!outcome.effort) gaps.push('tempo');
      if (!module.notes?.length) gaps.push('nenhuma nota ligada');
      for (const note of moduleNotes) {
        if (note && !note.hasDeck) gaps.push(`nota ${note.slug} sem baralho`);
        if (note && note.links < 2) gaps.push(`nota ${note.slug} com menos de 2 links`);
      }
      if (!outcome.can) missingOutcome += 1;
      rows.push({
        track: track.id,
        tier: tier.code,
        module: module.id,
        title: module.title?.pt ?? module.id,
        gaps,
      });
    }
  }
}

const orphans = notes.filter(
  (note) => !rows.some((row) => row.gaps.every((gap) => !gap.includes(note.slug))),
);

if (checkOnly) {
  if (missingOutcome > 0) {
    console.error(`${missingOutcome} module(s) without an outcome. See ${REPORT}.`);
    process.exit(1);
  }
  process.exit(0);
}

const total = rows.length;
const complete = rows.filter((row) => row.gaps.length === 0).length;
const lines = [
  '# Conteúdo: o que falta',
  '',
  `Gerado por \`scripts/content-gaps.mjs\` a partir de \`src/content\`. ${complete} de ${total} módulos com contrato completo.`,
  '',
  'Cada módulo ganha três campos em `src/content/tracks/*.yaml`:',
  '',
  '```yaml',
  'outcome:',
  '  can: "Escrever uma consulta com JOIN e agregação sem consultar a documentação."',
  '  deliverable: "Um relatório de vendas por região a partir de duas tabelas."',
  '  effort: "4-6 h"',
  '```',
  '',
  'Nenhum destes campos é escrito por agente: são o currículo, e o currículo é seu.',
  '',
  `## Módulos (${total - complete} com lacuna)`,
  '',
  '| trilha | nível | módulo | título | falta |',
  '| --- | --- | --- | --- | --- |',
  ...rows.map(
    (row) =>
      `| ${row.track} | ${row.tier} | \`${row.module}\` | ${row.title} | ${
        row.gaps.length ? row.gaps.join('; ') : 'completo'
      } |`,
  ),
  '',
  '## Notas',
  '',
  '| nota | minutos de leitura | baralho | links |',
  '| --- | --- | --- | --- |',
  ...notes.map(
    (note) =>
      `| \`${note.slug}\` | ${note.minutes} | ${note.hasDeck ? 'sim' : 'não'} | ${note.links} |`,
  ),
  '',
];

mkdirSync('docs', { recursive: true });
writeFileSync(REPORT, lines.join('\n'), 'utf8');
console.log(`${REPORT}: ${total - complete}/${total} modules with gaps, ${notes.length} notes audited.`);
