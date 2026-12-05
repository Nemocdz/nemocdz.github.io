import type { APIRoute, GetStaticPaths } from 'astro';
import { CATEGORIES, fmtDate, getPosts, isLegacy, type Post } from '../../lib/site';
import { renderOg } from '../../lib/og';

export const getStaticPaths = (async () => {
  const posts = await getPosts();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = async ({ props: { post } }) => {
  const cat = post.data.categories[0];
  const label = cat ? `${CATEGORIES[cat].num} · ${CATEGORIES[cat].title}` : isLegacy(post) ? '旧文存档' : '随笔';
  const png = await renderOg({ title: post.data.title, label, foot: fmtDate(post.data.date) });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
