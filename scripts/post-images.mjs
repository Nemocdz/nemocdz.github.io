// 兼容旧 Markdown 里的手写 <img>，保留外链依赖的原图和原始 HTML 其余部分。
import { glob, mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { createHash } from 'node:crypto';
import { parse, serializeOuter } from 'parse5';
import sharp from 'sharp';

const output = 'dist/images/reading';
await mkdir(output, { recursive: true });
const processed = new Map();
async function variants(name) {
  const input = await readFile(join('public/images/blog', name));
  const { width, height, format, pages } = await sharp(input).metadata();
  const attrs = { width, height };
  if (format === 'gif' || pages > 1) return attrs;
  const key = createHash('sha256').update(input).digest('hex').slice(0, 16);
  const sources = [];
  for (const w of new Set([400, 720, 1080, 1440].map(n => Math.min(n, width)))) {
    const file = key + '-' + w + '.webp';
    await sharp(input).resize({ width: w }).webp({ quality: 86 }).toFile(join(output, file));
    sources.push('/images/reading/' + file + ' ' + w + 'w');
  }
  return { ...attrs, srcset: sources.join(', '), sizes: "(max-width: 712px) calc(100vw - 2.5rem), 42rem" };
}

function* images(node) {
  if (node.tagName === 'img') yield node;
  for (const child of node.childNodes ?? []) yield* images(child);
}

for await (const file of glob('dist/post/**/index.html')) {
  let html = await readFile(file, 'utf8');
  if (!html.includes('/images/blog/')) continue;
  const edits = [];
  for (const node of images(parse(html, { sourceCodeLocationInfo: true }))) {
    const src = node.attrs.find(a => a.name === 'src')?.value;
    if (!src?.startsWith('/images/blog/')) continue;
    const name = decodeURIComponent(src.slice('/images/blog/'.length));
    if (basename(name) !== name || !/\.(png|jpe?g|gif)$/i.test(name)) continue;
    if (!processed.has(name)) processed.set(name, await variants(name));
    const attrs = { ...processed.get(name), loading: edits.length ? 'lazy' : 'eager', decoding: 'async' };
    for (const [name, value] of Object.entries(attrs)) {
      if (!node.attrs.some(a => a.name === name)) node.attrs.push({ name, value: String(value) });
    }
    const { startOffset, endOffset } = node.sourceCodeLocation;
    edits.push({ startOffset, endOffset, tag: serializeOuter(node) });
  }
  for (const { startOffset, endOffset, tag } of edits.reverse()) {
    html = html.slice(0, startOffset) + tag + html.slice(endOffset);
  }
  if (edits.length) await writeFile(file, html);
}
console.log('已处理旧文配图', processed.size);
