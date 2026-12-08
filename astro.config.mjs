// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import rehypeTables from './src/lib/rehypeTables.mjs';

export default defineConfig({
  site: 'https://ltr8.io',
  markdown: {
    processor: unified({ rehypePlugins: [rehypeTables] }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
