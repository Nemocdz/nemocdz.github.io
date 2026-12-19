import type { APIRoute } from 'astro';
import { published } from '../../lib/agent-index';
import { authorStories } from '../../lib/author';
import { PERSON, SITE } from '../../lib/site';

export const GET: APIRoute = async ({ site }) => {
  const stories = authorStories(await published(), site!);
  const lines = [
    '# ' + PERSON.name, '', '> ' + PERSON.description, '',
    'I started in mobile development and now work on AI agents and workflow automation. These are my own field notes. The original articles are in Chinese; the older mobile articles describe the tools of their time.',
    '', '## 公开实践 / Selected work', '',
    ...stories.flatMap(s => [
      `### ${s.date} · [${s.title}](${s.url})`, '', s.zh, '',
      `**${s.titleEn}** — ${s.en}`, '', ...(s.markdown ? [`[Markdown](${s.markdown})`, ''] : []),
    ]),
    '## 作者与联系 / Author and contact', '',
    `- [Nemocdz · 作者页](${PERSON.url})`,
    `- [GitHub](${SITE.github})`,
    `- [X](${SITE.x})`,
    `- [联系作者 / Contact the author](${PERSON.url}#contact)`,
    `- [English guide](${new URL('/en/agents/', site)})`,
  ];
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
