import { readFile } from 'node:fs/promises';
import type { APIRoute } from 'astro';
import { digest, skillPath } from '../../../lib/agent-index';

export const GET: APIRoute = async ({ site }) => {
  const skill = await readFile('public' + skillPath, 'utf8');
  const description = skill.match(/^description: (.+)$/m)?.[1];
  if (!description) throw new Error('博客阅读技能缺少 description');
  return Response.json({
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [{ name: 'nemocdz-blog', description, type: 'skill-md', url: new URL(skillPath, site).href, digest: digest(skill) }],
  });
};
