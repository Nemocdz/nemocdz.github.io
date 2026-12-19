// @ts-check
import { readFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// 别名保留跳转，但不把 noindex 的旧地址交给抓取方。
/** @type {Set<string>} */
const canonicalPosts = new Set();
/** @type {import('astro').AstroIntegration} */
const loadCanonicalPosts = {
  name: 'published-posts-for-sitemap',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const { articles } = JSON.parse(await readFile(new URL('articles.json', dir), 'utf8'));
      canonicalPosts.clear();
      for (const article of articles) canonicalPosts.add(article.url);
    },
  },
};

export default defineConfig({
  site: 'https://nemocdz.github.io',
  trailingSlash: 'always',
  image: { layout: 'constrained', breakpoints: [400, 720, 1080, 1440] },
  // 旧站的列表页
  redirects: {
    '/post/': '/archives/',
    '/tags/': '/categories/',
  },
  integrations: [
    mdx(),
    loadCanonicalPosts,
    sitemap({
      filter: url => !new URL(url).pathname.startsWith('/post/') || canonicalPosts.has(url),
    }),
  ],
  // three.js 单独成块、只在用到的页面按需加载，体积提示没有意义
  vite: { build: { chunkSizeWarningLimit: 800 } },
  markdown: {
    shikiConfig: { theme: 'github-dark', langAlias: { objectivec: 'objective-c' } },
  },
});
