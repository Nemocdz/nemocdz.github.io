import rss from '@astrojs/rss';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { render } from 'astro:content';
import { getContainerRenderer as getMDXRenderer } from '@astrojs/mdx/container-renderer';
import { CATEGORIES, SITE, excerpt, postUrl, type CategoryKey, type Post } from './site';

/** 输出全文：用容器 API 渲染正文（Markdown 和 MDX 都行），再把站内路径改成绝对地址，阅读器才能加载图片 */
export async function feed(site: URL, entries: Post[], category?: CategoryKey) {
  const container = await AstroContainer.create({ renderers: await loadRenderers([getMDXRenderer()]) });
  // 全文输出体积大，只放最近 20 篇
  const posts = entries.slice(0, 20);
  const items = await Promise.all(
    posts.map(async (p) => {
      const { Content } = await render(p);
      const html = (await container.renderToString(Content))
        .replace(/<script[\s\S]*?<\/script>/g, '')
        .replace(/<style[\s\S]*?<\/style>/g, '')
        .replace(/(src|href)="\/(?!\/)/g, `$1="${site.origin}/`);
      return {
        title: p.data.title,
        pubDate: p.data.date,
        description: excerpt(p, 200),
        link: postUrl(p),
        content: html,
        categories: p.data.categories,
      };
    }),
  );
  return rss({
    title: category ? SITE.title + ' · ' + CATEGORIES[category].title : SITE.title,
    description: category ? CATEGORIES[category].description : SITE.description,
    site,
    items,
    customData: '<language>zh-CN</language>',
  });
}
