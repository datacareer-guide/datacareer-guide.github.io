/**
 * Vitest configuration.
 *
 * The tested modules (`src/lib/*`) are deliberately free of `astro:content`
 * and every other Astro virtual module, so a plain Node environment is enough
 * — no Astro container, no JSDOM, no build step before `vitest run`.
 */

import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // Mirrors the `@/*` -> `./src/*` path mapping in tsconfig.json.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
