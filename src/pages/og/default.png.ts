import type { APIRoute } from 'astro';
import { renderOg } from '../../lib/og';

export const GET: APIRoute = async () => {
  const png = await renderOg({ title: '做 Agent 的工程师，拍照，打 JRPG，折腾数码。', label: 'AGENT · DATA · TOOLS · PHOTO', foot: 'AI Agent 方向的工程师' });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
