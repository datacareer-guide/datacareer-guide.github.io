# Data Career Guide

A free, community-driven data-career course. Tracks are the route, modules are the
courses, and lessons are what you actually study; atomic notes are the reference layer a lesson
cites. Inspired by [Learn to Cloud](https://learntocloud.guide) and
[LDEFF](https://ldeff.io), with the route drawn as a graph rather than a ladder.

> Curso gratuito e comunitário de carreira em dados. A trilha é a rota, o módulo é o curso e a
> lição é o que se estuda; as notas atômicas são a camada de referência que a lição cita. Conteúdo
> em português (padrão) e inglês.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | [Astro 7](https://astro.build) — static output, content collections |
| UI islands | [Svelte 5](https://svelte.dev) (runes) + [bits-ui](https://bits-ui.com) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) via `@tailwindcss/vite` |
| Search | [Pagefind](https://pagefind.app) (static, zero-JS until opened) |
| Content | Markdown/MDX + typed frontmatter schemas |
| Tooling | [Bun](https://bun.sh), TypeScript 5.9, Vitest, [Storybook 9](https://storybook.js.org) |
| Quality gates | `astro check` + `svelte-check`, Vitest, `axe-core` on 11 built pages |

## Local development

```bash
bun install          # install dependencies
bun run dev          # dev server at http://localhost:4321
bun run check        # astro sync + astro check + svelte-check
bun test             # vitest run
bun run build        # astro build + pagefind index over dist/
bun run preview      # preview the production build
bun run storybook    # component workshop at http://localhost:6006
bun run a11y         # axe-core over the built site; fails on any WCAG A/AA violation
bun run content:gaps # writes docs/content-todo.md with what the content still lacks
```

`bun run build` writes the static site to `dist/` and the search index to `dist/pagefind/`.

## Documentation

- [`DESIGN.md`](./DESIGN.md) — the visual contract: direction, tokens, components, states.
- [`docs/adr/`](./docs/adr) — architecture decisions, starting with the course and lesson model.
- [`docs/lesson-template.md`](./docs/lesson-template.md) — how to write a lesson.
- [`docs/decisions-needed.md`](./docs/decisions-needed.md) — the open questions waiting on the owner.
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — technical architecture: content schemas,
  wikilink graph, study store adapter, i18n routing, consent mode, and milestones.

## Contributing

Read [`CONTRIBUTING.md`](./CONTRIBUTING.md) and [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md).
Issue forms live in `.github/ISSUE_TEMPLATE/`.

## License

[`LICENSE`](./LICENSE).
