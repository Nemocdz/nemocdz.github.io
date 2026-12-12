// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://nemocdz.github.io',
  trailingSlash: 'always',
  image: { layout: 'constrained', breakpoints: [400, 720, 1080, 1440] },
  // 旧站的列表页
  redirects: {
    '/post/': '/archives/',
    '/tags/': '/categories/',
  },
  integrations: [mdx(), sitemap()],
  // three.js 单独成块、只在用到的页面按需加载，体积提示没有意义
  vite: { build: { chunkSizeWarningLimit: 800 } },
  markdown: {
    shikiConfig: { theme: 'github-dark', langAlias: { objectivec: 'objective-c' } },
  },
});
