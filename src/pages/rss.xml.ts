import type { APIContext } from 'astro';
import { published } from '../lib/agent-index';
import { feed } from '../lib/feed';

export async function GET({ site }: APIContext) {
  return feed(site!, await published());
}
