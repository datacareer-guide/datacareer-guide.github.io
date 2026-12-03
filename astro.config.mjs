// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import svelte from '@astrojs/svelte';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';

import { wikilinkMdastPlugin } from './src/lib/wikilinks.ts';

export default defineConfig({
  site: 'https://linhagem.dev.br',
  // Static by default: every page builds to a file. A route that sets
  // `prerender = false` runs on the Worker instead (the waitlist is the first).
  output: 'static',
  // Sessions are backed by the `SESSION` KV binding (see wrangler.jsonc); the
  // Cloudflare adapter wires that driver in. The login session lives 30 days.
  session: {
    ttl: 60 * 60 * 24 * 30,
  },
  adapter: cloudflare({ imageService: 'compile' }),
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
