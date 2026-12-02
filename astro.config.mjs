// @ts-check
import { defineConfig } from 'astro/config';

import vue from '@astrojs/vue';
import { satteri } from '@astrojs/markdown-satteri';

import tailwindcss from '@tailwindcss/vite';
import { projectMarkdownFeatures, projectMarkdownPlugins } from './src/lib/markdown/index.ts';

export default defineConfig({
  site: 'https://notoldbutbald.com',
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  markdown: {
    processor: satteri({
      features: projectMarkdownFeatures,
      mdastPlugins: projectMarkdownPlugins,
    }),
  },
  integrations: [vue()],
  vite: {
    plugins: [tailwindcss()],
  },
});
