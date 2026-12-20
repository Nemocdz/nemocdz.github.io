// 只检查静态产物，不把通过的用例数当作外部检索或真人访问量。
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, glob } from 'node:fs/promises';
import { parse } from 'parse5';

const read = path => readFile('dist' + path, 'utf8');
const sha = value => 'sha256:' + createHash('sha256').update(value).digest('hex');
const { site, author, authorMarkdown, articles, topics, skill } = JSON.parse(await read('/articles.json'));
const pathname = url => {
  const u = new URL(url);
  assert.equal(u.origin, new URL(site).origin);
  return decodeURIComponent(u.pathname);
};
const publicCount = (await Array.fromAsync(glob('src/content/post/published/**/*.{md,mdx}'))).length;
assert.ok(publicCount > 0);
assert.equal(articles.length, publicCount, '公开目录与索引篇数不一致');
assert.equal(new Set(articles.map(a => a.url)).size, publicCount);
assert.equal(author.name, 'Koukou');
assert.equal(author.image, new URL('/images/koukou.png', site).href);
const avatar = await readFile('dist' + pathname(author.image));
assert.equal(avatar.readUInt32BE(16), 400);
assert.equal(avatar.readUInt32BE(20), 400);
for (const path of ['/about/', '/agents/', '/en/agents/']) {
  const html = await read(path + 'index.html');
  assert.ok(html.includes('src="' + pathname(author.image) + '"'), path + ' 缺少作者头像');
  assert.ok(html.includes(author.image), path + ' 缺少结构化头像地址');
}
const sitemap = await read('/sitemap-0.xml');
const destinations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const postLinks = destinations.filter(url => new URL(url).pathname.startsWith('/post/'));
assert.deepEqual(postLinks.sort(), articles.map(a => a.url).sort(), '站点地图应仅收录正式文章地址');
const text = await read('/llms.txt');
assert.ok(text.startsWith('# ' + author.name + '\n') && text.includes(authorMarkdown));
const profile = await read(pathname(authorMarkdown));
assert.ok(profile.includes(author.name) && profile.includes(author.url + '#contact'));
const evidence = [...profile.matchAll(/^### .+?\]\((https:\/\/[^)]+)\)/gm)].map(m => m[1]);
assert.ok(evidence.length > 0);
for (const url of evidence) assert.ok(articles.some(a => a.url === url), '作者页引用了未发表的文章');
let headings = 0, markdown = 0;
function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}
for (const entry of articles) {
  const path = pathname(entry.url);
  const html = await read(path + 'index.html');
  let hasAuthor = false;
  const ids = new Set();
  const links = new Map();
  for (const tag of elements(parse(html))) {
    const attrs = Object.fromEntries(tag.attrs.map(a => [a.name, a.value]));
    if (attrs.id) ids.add(attrs.id);
    if (tag.tagName === 'a' && attrs.rel === 'author') {
      hasAuthor = true;
      assert.equal(tag.childNodes[0]?.value, author.name, path);
      assert.equal(new URL(attrs.href, site).href, author['@id'], path);
    }
    if (tag.tagName === 'link') links.set(attrs.type || attrs.rel, attrs.href);
  }
  assert.equal(links.get('canonical'), entry.url);
  assert.ok(hasAuthor && html.includes('id="main"'), '文章应有作者和正文入口');
  assert.doesNotMatch(html, /name="robots" content="noindex"/);
  assert.ok(text.includes('](' + (entry.markdown ?? entry.url) + ')'), path);
  if (entry.markdown) {
    const raw = await read(pathname(entry.markdown));
    assert.equal(sha(raw), entry.revision, path);
    assert.ok(raw.includes(`[${author.name}](${author.url})`), path + ' 的 Markdown 署名不一致');
    assert.ok(raw.startsWith('# ' + entry.title + '\n') && raw.includes(entry.url), path);
    assert.equal(links.get('text/markdown'), pathname(entry.markdown));
    assert.doesNotMatch(raw, /<!--more-->|^draft: true$/m);
    markdown++;
  }
  for (const h of entry.headings) {
    assert.equal(pathname(h.url), path);
    assert.ok(ids.has(decodeURIComponent(new URL(h.url).hash.slice(1))), h.url);
    headings++;
  }
}
const rss = await read('/rss.xml');
assert.equal(await read('/index.xml'), rss);
const sources = [[rss, articles], ...await Promise.all(topics.map(async topic => [
  await read(pathname(topic.feed)), articles.filter(a => a.categories.includes(topic.id)),
]))];
for (const [feed, items] of sources) {
  assert.ok(feed.includes('<channel><title>' + author.name), 'RSS 标题未使用当前站名');
  const links = [...feed.matchAll(/<item>.*?<link>(.*?)<\/link>/gs)].map(m => m[1]);
  assert.deepEqual(links.map(pathname), items.slice(0, 20).map(a => pathname(a.url)));
}
const manifest = JSON.parse(await read('/.well-known/agent-skills/index.json'));
const s = manifest.skills.find(s => s.url === skill);
const body = await read(pathname(skill));
assert.equal(s.type, 'skill-md');
assert.equal(s.name, 'nemocdz-blog', '已发布的技能 ID 应保持兼容');
assert.equal(pathname(skill), '/skills/nemocdz-blog/SKILL.md');
assert.ok(s.description.includes(author.name));
assert.equal(s.digest, sha(body));
assert.ok(body.includes('name: ' + s.name + '\n') && body.includes('description: ' + s.description + '\n'));
for (const [lang, path] of [['zh-CN', '/agents/'], ['en', '/en/agents/']]) {
  const html = await read(path + 'index.html');
  assert.ok(html.includes('lang="' + lang + '"') && html.includes('hreflang="en"') && html.includes('hreflang="zh-CN"'));
  for (const a of articles.filter(x => x.en.question)) assert.ok(html.includes(pathname(a.url)));
}
const cases = [
  [['多 Agent', '草稿', '决定'], '/post/agent-brain/'],
  [['knowledge base', 'coding agents', 'decision'], '/post/agent-brain/'],
  [['type checking', 'monorepo'], '/post/dev-toolchain-speedup/'],
  [['Agent', 'CLI', 'MCP'], '/post/agent-cli-moat/'],
  [['proxy', 'WebView', 'iOS'], '/post/ios-设置代理proxy方案总结/'],
  [['compression', 'Android', 'iOS'], '/post/浅谈移动端图片压缩/'],
  [['thread safety', 'Objective-C'], '/post/从一道网易面试题浅谈-objective-c-线程安全/'],
  [['WebView', '代理', 'iOS'], '/post/ios-设置代理proxy方案总结/'],
];
for (const [terms, expected] of cases) {
  const matches = articles.filter(a => {
    const fields = [a.title, a.en.title, a.question, a.en.question, ...a.keywords].join(' ').toLowerCase();
    return terms.every(t => fields.includes(t.toLowerCase()));
  });
  assert.ok(matches.some(a => pathname(a.url) === expected), terms.join(' '));
}
console.log(JSON.stringify({ articles: publicCount, markdown, headings, topics: topics.length, authorSources: evidence.length,
  englishTitles: articles.filter(a => a.en.title).length, englishSummaries: articles.filter(a => a.en.question).length, keywordChecks: cases.length, skills: manifest.skills.length }));
