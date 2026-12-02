import type { StorybookConfig } from '@storybook/svelte-vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|ts|svelte)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: { name: '@storybook/svelte-vite', options: { docgen: false } },
  viteFinal: async (viteConfig) => {
    viteConfig.resolve ??= {};
    viteConfig.resolve.alias = {
      ...viteConfig.resolve.alias,
      '@': fileURLToPath(new URL('../src', import.meta.url)),
    };
    // Astro's own Vite config never reaches Storybook, so the Svelte plugin has
    // to be added here; without it the .svelte files in storybook's renderer are
    // treated as JavaScript.
    viteConfig.plugins = [...(viteConfig.plugins ?? []), tailwindcss(), svelte()];
    return viteConfig;
  },
};

export default config;
