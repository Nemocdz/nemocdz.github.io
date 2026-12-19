import type { APIContext } from 'astro';
import { published } from '../../../lib/agent-index';
import { CATEGORY_KEYS, type CategoryKey } from '../../../lib/site';
import { feed } from '../../../lib/feed';

export async function getStaticPaths() {
  const posts = await published();
  return CATEGORY_KEYS.filter(cat => posts.some(p => p.data.categories.includes(cat)))
    .map(cat => ({ params: { cat } }));
}

export async function GET({ site, params }: APIContext) {
  const cat = params.cat as CategoryKey;
  return feed(site!, (await published()).filter(p => p.data.categories.includes(cat)), cat);
}
