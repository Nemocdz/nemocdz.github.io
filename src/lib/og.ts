import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { SITE } from './site';
import { Resvg } from '@resvg/resvg-js';

/**
 * 分享卡片（1200×630）：规格单风格，纸白底、衬线标题、朱红点。
 * 字体是思源宋体 600 字重的子集（GB2312 + 现有标题用字，见 src/assets/fonts/），
 * 构建机上没有中文字体，所以随仓库提供；子集外的生僻字会显示成空白。
 */
// 构建时代码会被打包到 dist/.prerender，import.meta.url 不再指向源码目录，所以按项目根目录取
const font = readFile(join(process.cwd(), 'src/assets/fonts/og-serif-sc.ttf'));

const PAPER = '#f7f6f2';
const INK = '#26221f';
const MUTE = '#7a736c';
const RULE = '#dcd7cf';
const RED = '#c4371f';

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children },
});

export async function renderOg({ title, label, foot }: { title: string; label: string; foot: string }) {
  const len = [...title].length;
  const size = len <= 16 ? 76 : len <= 28 ? 64 : len <= 40 ? 54 : 46;
  const tree = h('div', { width: 1200, height: 630, boxSizing: 'border-box', flexDirection: 'column', justifyContent: 'space-between', padding: '72px 80px', background: PAPER, color: INK, fontFamily: 'Serif' }, [
    h('div', { justifyContent: 'space-between', alignItems: 'center' }, [
      h('div', { alignItems: 'center', gap: 16, fontSize: 34 }, [
        h('div', { width: 18, height: 18, borderRadius: 9, background: RED }),
        h('div', {}, SITE.title),
      ]),
      h('div', { fontSize: 26, color: MUTE, letterSpacing: 2 }, label),
    ]),
    h('div', { fontSize: size, lineHeight: 1.3, maxWidth: 1000 }, title),
    h('div', { justifyContent: 'space-between', paddingTop: 28, borderTop: `2px solid ${RULE}`, fontSize: 26, color: MUTE }, [
      h('div', {}, foot),
      h('div', {}, 'nemocdz.github.io'),
    ]),
  ]);
  const svg = await satori(tree as never, {
    width: 1200,
    height: 630,
    fonts: [{ name: 'Serif', data: await font, weight: 600, style: 'normal' }],
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
