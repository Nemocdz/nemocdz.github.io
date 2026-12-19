import type { APIRoute } from 'astro';
import { markdown, markdownPath, published } from '../../../lib/agent-index';

export async function getStaticPaths() {
  return (await published()).filter(markdownPath).map(post => ({ params: { slug: post.id }, props: { post } }));
}

export const GET: APIRoute = ({ props, site }) =>
  new Response(markdown(props.post, site!), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
