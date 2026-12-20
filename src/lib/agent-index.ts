import { createHash } from 'node:crypto';
import titles from './english-titles.json';
import { render } from 'astro:content';
import { CATEGORIES, CATEGORY_KEYS, PERSON, excerpt, fmtDate, getPosts, isLegacy, postUrl, type Post } from './site';

export const digest = (text: string) => 'sha256:' + createHash('sha256').update(text).digest('hex');
export const englishTitles: Readonly<Record<string, string | undefined>> = titles;

export const skillPath = '/skills/nemocdz-blog/SKILL.md';
export const discoveryPath = '/.well-known/agent-skills/index.json';
export const feedPath = (category: string) => `/categories/${category}/rss.xml`;

// 用读者会提的问题补足标题里没有的检索词。文章、日期和目录仍由内容集合生成。
export const examples = [
  {
    id: 'agent-brain',
    question: '多个 Agent 接手同一个项目，怎么区分草稿和已经做出的决定？',
    en: 'How can multiple coding agents share a knowledge base without mistaking a proposal for a decision?',
    takeaway: '一个文档里可能同时有决定和建议。把确认日期或已合入的 PR 写在具体决定旁边，换一个 Agent 才能看出哪些前提可以沿用。',
    takeawayEn: 'A draft can contain both proposals and decisions. Record approval dates or merged pull requests next to the claims they support, so the next agent knows which assumptions it can reuse.',
    terms: ['多 Agent 协作', '共享知识库', 'Obsidian', '交接', '决策记录', 'multi-agent memory', 'handoff', 'shared knowledge base'],
  },
  {
    id: 'dev-toolchain-speedup',
    question: 'TypeScript 单仓的检查太慢，怎样换工具又不漏报？',
    en: 'How do you speed up lint and type checks in a TypeScript monorepo without losing coverage?',
    takeaway: '先分别测耗时和峰值内存，再用同一份代码对照两套工具的结果。更快的检查也可能只是少查了文件。',
    takeawayEn: 'Measure time and peak memory separately. Compare both tools on the same revision and check which files each one actually examined.',
    terms: ['monorepo', 'lint', '类型检查', '内存', 'CI', 'type checking'],
  },
  {
    id: 'agent-cli-moat',
    question: '想让 Agent 调用自己的产品，什么时候该做 CLI 或 MCP？',
    en: 'When should a product expose a CLI or MCP interface to coding agents?',
    takeaway: '先看客户希望委托给 Agent 的任务。优先开放其中有独特价值的能力，再验证 Agent 能否发现并调用它。',
    takeawayEn: 'Start with a task a customer wants to delegate. Expose the capability that makes your product valuable, then check whether their agent can find and use it.',
    terms: ['工具选择', '接口设计', 'MCP', 'CLI', 'agent tool discovery'],
  },
];

// 开发预览会包含草稿，机器入口在任何环境都只给已发布内容。
export async function published() {
  return (await getPosts()).filter(p => !p.data.draft && p.filePath?.replaceAll('\\', '/').includes('post/published/'));
}

// MDX 的导入和组件表达式不是给读者看的正文，遇到时改用渲染后的网页。
export const markdownPath = (p: Post) =>
  p.filePath?.endsWith('.md') && !p.data.draft && p.body ? postUrl(p) + 'index.md' : null;

export function markdown(p: Post, site: URL) {
  const canonical = new URL(postUrl(p), site);
  const body = (p.body ?? '').replace(/<!--[\s\S]*?-->/g, '')
    .replace(/(\]\(|(?:src|href)=["'])\/(?!\/)/g, `$1${site.origin}/`);
  return [
    '# ' + p.data.title,
    `${fmtDate(p.data.date)} · [${PERSON.name}](${new URL('/about/', site)}) · [原文](${canonical.href})`,
    ...(englishTitles[p.id] ? ['English title · ' + englishTitles[p.id]] : []),
    ...(isLegacy(p) ? ['> 旧文存档。请按发表时的系统和工具版本理解。'] : []),
    body.trim(),
  ].join('\n\n') + '\n';
}

export async function index(site: URL) {
  const posts = await published();
  const href = (path: string) => new URL(path, site).href;
  const topics = CATEGORY_KEYS.filter(k => posts.some(p => p.data.categories.includes(k))).map(k => ({
    id: k, title: CATEGORIES[k].title, feed: href(feedPath(k)),
  }));
  const articles = await Promise.all(posts.map(async p => {
    const url = href(postUrl(p));
    const md = markdownPath(p);
    const example = examples.find(e => e.id === p.id);
    const { headings } = await render(p);
    return {
      title: p.data.title, url, markdown: md ? href(md) : null,
      date: fmtDate(p.data.date), legacy: isLegacy(p), categories: p.data.categories,
      summary: excerpt(p, 145), question: example?.question,
      takeaway: example?.takeaway,
      en: { title: englishTitles[p.id], question: example?.en, takeaway: example?.takeawayEn },
      keywords: [...new Set([...(p.data.keywords ?? []), ...(example?.terms ?? [])])],
      headings: headings.filter(h => h.depth === 2 || h.depth === 3)
        .map(h => ({ title: h.text, url: url + '#' + encodeURIComponent(h.slug) })),
      revision: digest(md ? markdown(p, site) : p.body ?? ''),
    };
  }));
  return {
    site: site.href, author: PERSON, authorMarkdown: href('/about/index.md'), language: 'zh-CN', contact: href('/about/#contact'),
    guide: href('/agents/'), englishGuide: href('/en/agents/'), feed: href('/rss.xml'),
    topics, skill: href(skillPath), articles,
  };
}
