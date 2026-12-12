import { isLegacy, type Post } from './site';

// 按展示顺序维护，草稿和不存在的文章自动略过。
export const featuredIds = ['agent-cli-moat', 'dev-toolchain-speedup'];

export function relatedPosts(post: Post, posts: Post[]) {
  const keywords = new Set(post.data.keywords?.map(k => k.toLowerCase()));
  const terms = new Set(post.data.title.toLowerCase().match(/[a-z][a-z0-9+#.]+/g));
  return posts.filter(p => p.id !== post.id && !p.data.draft)
    .map(p => {
      const category = p.data.categories.some(c => post.data.categories.includes(c));
      const matches = p.data.keywords?.filter(k => keywords.has(k.toLowerCase())).length ?? 0;
      const title = p.data.title.toLowerCase().match(/[a-z][a-z0-9+#.]+/g)?.some(t => terms.has(t));
      return { p, score: (category ? 4 : 0) + matches * 2 + (title && isLegacy(p) === isLegacy(post) ? 1 : 0) };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score).slice(0, 3).map(item => item.p);
}
