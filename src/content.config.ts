import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_KEYS } from './lib/categories';

const post = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/post',
    // 旧文在 front matter 里写死了 Hugo 时代的 slug，保证链接不变；新文章用文件名
    generateId: ({ entry, data }) =>
      typeof data.slug === 'string' ? data.slug : entry.replace(/\.mdx?$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    draft: z.boolean().default(false),
    description: z.string().optional(),
    categories: z.array(z.enum(CATEGORY_KEYS)).default([]),
    keywords: z.array(z.string()).optional(),
    aliases: z.array(z.string()).default([]),
    toBeContinued: z.boolean().default(false),
  }),
});

export const collections = { post };
