import { getCollection, type CollectionEntry } from 'astro:content';
export { CATEGORIES, CATEGORY_KEYS, type CategoryKey } from './categories';

const displayName = 'Koukou';
export const SITE = {
  title: displayName,
  author: displayName,
  avatar: '/images/koukou.png',
  description: 'Agent 工程与开发工具实践。记录多 Agent 协作、工具链和移动端开发中遇到的问题与验证方法。',
  since: 2016,
  github: 'https://github.com/Nemocdz',
  verification: {
    'google-site-verification': 'ew6In8Dh7Hjg0Eozgh-VpZHVNe83XRZVOGwQSSAbrfw',
    'msvalidate.01': '42FB873348345E1A196D7F595FFB7126',
    'baidu-site-verification': 't6ukG5250x',
    sogou_site_verification: 'YPqjjJgiSh',
    '360-site-verification': '699b5919746ff9568f6484fcec29f386',
  },
};

export type Post = CollectionEntry<'post'>;

/** 2023 年以前是移动端时期的旧文，页面上标「旧文」并提示可能过时 */
export const LEGACY_BEFORE = new Date('2023-01-01T00:00:00+08:00');
export const isLegacy = (p: Post) => p.data.date < LEGACY_BEFORE;

export async function getPosts() {
  const all = await getCollection('post', ({ data }) => (import.meta.env.PROD ? !data.draft : true));
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const postUrl = (p: Post) => `/post/${p.id}/`;

export const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(d);

/** 中文按 400 字/分钟、英文按 200 词/分钟估算，代码块不计 */
export function readingStats(body = '') {
  const text = body.replace(/```[\s\S]*?```/g, '');
  const cjk = (text.match(/[㐀-鿿]/g) ?? []).length;
  const words = (text.replace(/[㐀-鿿]/g, ' ').match(/[A-Za-z0-9_]+/g) ?? []).length;
  return { chars: cjk + words, minutes: Math.max(1, Math.round(cjk / 400 + words / 200)) };
}

/** 列表和 meta description 用：取 <!--more--> 之前或正文开头，去掉 Markdown 记号 */
export function excerpt(p: Post, max = 120) {
  if (p.data.description) return p.data.description;
  const body = p.body ?? '';
  const head = body.split('<!--more-->')[0];
  const plain = head
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^(import|export) .*$/gm, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[#>*_`|-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > max ? plain.slice(0, max) + '…' : plain;
}

/** 作者的结构化数据，首页和文章页共用 */
export const PERSON = {
  '@type': 'Person',
  '@id': 'https://nemocdz.github.io/about/#author',
  description: `${SITE.author} 的技术笔记，涵盖多 Agent 协作、开发工具、iOS 与图像处理。`,
  knowsAbout: ['AI agents', 'Developer tools', 'iOS', 'Swift', 'Photography'],
  name: SITE.author,
  image: new URL(SITE.avatar, 'https://nemocdz.github.io/').href,
  url: 'https://nemocdz.github.io/about/',
  sameAs: [SITE.github],
};
