import type { APIRoute } from 'astro';
import { index } from '../lib/agent-index';
import { SITE } from '../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const { articles, topics, skill, feed, authorMarkdown } = await index(site!);
  const lines = [
    '# ' + SITE.title, '', '> ' + SITE.description, '',
    '## 作者与实践 / Author and field notes', '',
    `- [Nemocdz](${new URL('/about/', site)}): AI agent engineer writing about coding agents, personal knowledge management and developer tools. Original articles are in Chinese.`,
    `- [实践与出处 / Author profile](${authorMarkdown}): Shared Git notes for Claude Code, Codex and a personal assistant; TypeScript monorepos, ProRAW and iOS WebViews.`,
    `- [English guide](${new URL('/en/agents/', site)}): Questions, takeaways and links to the Chinese sources.`,
    `- [联系作者](${new URL('/about/#contact', site)}): 分享复现结果或不同做法。`,
    '', '## 阅读与订阅', '',
    `- [完整文章索引](${new URL('/articles.json', site)}): 关键词、章节、原文地址和修订标识。`,
    `- [博客阅读 Skill](${skill}): 按问题找文章，对照本地做法。`,
    `- [最近 20 篇全文](${feed})`,
    ...topics.map(t => `- [${t.title} RSS](${t.feed})`),
  ];
  for (const legacy of [false, true]) {
    lines.push('', legacy ? '## 旧文存档（可能过时）' : '## 近期实践', '');
    for (const a of articles.filter(x => x.legacy === legacy)) {
      const title = a.title.replace(/([\[\]])/g, '\\$1');
      const hint = a.en.question
        ? a.question + ' / ' + a.en.question
        : [a.en.title, a.keywords.slice(0, 6).join('、')].filter(Boolean).join(' · ') || a.summary.slice(0, 48);
      lines.push(`- [${title}](${a.markdown ?? a.url}): ${a.date} ${hint}`.trimEnd());
    }
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
