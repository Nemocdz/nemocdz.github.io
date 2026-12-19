// 仅统计读者主动提交的公开实践反馈。只取 PR 标识与标题，不拉正文或联系方式。
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

const { articles } = JSON.parse(await readFile('dist/articles.json', 'utf8'));
const count = new Map(articles.map(a => [decodeURIComponent(new URL(a.url).pathname.split('/')[2]), 0]));
const titles = execFileSync('gh', [
  'api', 'repos/Nemocdz/nemocdz.github.io/issues?state=all&per_page=100',
  '--paginate', '--jq', '.[] | select(.pull_request == null) | .title',
], { encoding: 'utf8' });
for (const title of titles.split('\n')) {
  const slug = title.match(/^\[practice:([^\]]+)\]/)?.[1];
  if (slug && count.has(slug)) count.set(slug, count.get(slug) + 1);
}
const byPost = Object.fromEntries([...count].filter(([, n]) => n));
console.log(JSON.stringify({
  readAt: new Date().toISOString(), publicReports: Object.values(byPost).reduce((a, b) => a + b, 0), byPost,
  note: '只计公开且保留文章标记的 Issue，包含反例。不能推算读者人数、引用量或成功采用次数。',
}, null, 2));
