import type { APIRoute } from 'astro';
import { index } from '../lib/agent-index';

export const GET: APIRoute = async ({ site }) => Response.json(await index(site!));
