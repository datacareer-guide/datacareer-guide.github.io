# Data Career Guide

A free, community-driven guide to data careers — not a course, not a book. Inspired by
[Learn to Cloud](https://learntocloud.guide), it maps the skills actually used across data roles
and points to the resources worth your time.

> Guia gratuito e comunitário para carreiras na área de dados. Não é um curso nem um livro:
> mapeia as habilidades realmente usadas nas carreiras de dados e aponta os recursos que valem
> o seu tempo. Conteúdo em português (padrão) e inglês.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | [Astro 7](https://astro.build) — static output, content collections |
| UI islands | [Svelte 5](https://svelte.dev) (runes) + [bits-ui](https://bits-ui.com) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) via `@tailwindcss/vite` |
| Search | [Pagefind](https://pagefind.app) (static, zero-JS until opened) |
| Content | Markdown/MDX + typed frontmatter schemas |
| Tooling | [Bun](https://bun.sh), TypeScript 5.9, Vitest |

## Local development

```bash
bun install          # install dependencies
bun run dev          # dev server at http://localhost:4321
bun run check        # astro sync + astro check + svelte-check
bun test             # vitest run
bun run build        # astro build + pagefind index over dist/
bun run preview      # preview the production build
```

`bun run build` writes the static site to `dist/` and the search index to `dist/pagefind/`.

## Documentation

- [`DESIGN.md`](./DESIGN.md) — product design, IA, and UX decisions.
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — technical architecture: content schemas,
  wikilink graph, study store adapter, i18n routing, consent mode, and milestones.

## Contributing

Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md).
Issue forms live in `.github/ISSUE_TEMPLATE/`.

## License

[`LICENSE`](./LICENSE).
