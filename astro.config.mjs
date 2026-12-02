// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';

import { wikilinkMdastPlugin } from './src/lib/wikilinks.ts';

export default defineConfig({
  site: 'https://datacareer.guide',
  output: 'static',
  i18n: {
    defaultLocale: 'pt',
    locales: ['pt', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [svelte(), mdx(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    // Astro 7 renders Markdown with Sätteri; wikilinks are an mdast plugin on
    // that pipeline (`.mdx` inherits this processor from the MDX integration).
    processor: satteri({ mdastPlugins: [wikilinkMdastPlugin] }),
    shikiConfig: {
      theme: 'github-dark-default',
    },
  },
});
