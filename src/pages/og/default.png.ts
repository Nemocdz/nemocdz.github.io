import type { APIRoute } from 'astro';
import { renderOg } from '../../lib/og';

export const GET: APIRoute = async () => {
  const png = await renderOg({ title: '和 Agent 一起写代码，把踩过的坑记下来。', label: 'AGENT · DATA · TOOLS · PHOTO', foot: '工程实践笔记' });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
