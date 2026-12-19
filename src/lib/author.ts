// 索引只引用公开原文。没有正式发表的条目不会进入作者页或机器版。
import { fmtDate, postUrl, type Post } from './site';
import { englishTitles, markdownPath } from './agent-index';

export const authorNotes = [
  {
    id: 'agent-brain',
    zh: '我把 Claude Code、Codex 和个人助理接到同一个私有 Git 仓库，自己用 Obsidian 读和批注。一个 Agent 的建议被另一个当成决定后，我改了记录决定的方式。',
    en: 'I share a private Git repository between Claude Code, Codex and a personal assistant. I read and annotate the notes in Obsidian. When one agent treated another’s proposal as a decision, I changed how I record approvals.',
  },
  {
    id: 'dev-toolchain-speedup',
    zh: '在一个有上万个 JS 和 TS 文件的单仓里，Agent 经常跳过跑不动的检查。我和它们一起测时间、看内存，再对照新旧工具各自查到了什么。',
    en: 'Coding agents kept skipping expensive checks in a monorepo with over ten thousand JS and TS files. I worked with them to measure time, memory and differences in what the tools reported.',
  },
  {
    id: 'proraw-的拍摄与处理',
    zh: '做移动端时，我也在研究相机。这篇记录了如何用 AVFoundation 拍摄 Apple ProRAW，再用 Core Image 处理图像。',
    en: 'My work on mobile apps overlapped with an interest in cameras. These notes cover capturing Apple ProRAW with AVFoundation and processing the image with Core Image.',
  },
  {
    id: 'ios-设置代理proxy方案总结',
    zh: '有个项目只想在打开特定网址时设置 HTTP 代理。我整理了几种方案，也记下了 WKWebView 的特殊处理。',
    en: 'A project needed an HTTP proxy for particular URLs. I compared approaches and documented what was different about WKWebView.',
  },
];

export function authorStories(posts: Post[], site: URL) {
  return authorNotes.flatMap(note => {
    const post = posts.find(p => p.id === note.id);
    if (!post) return [];
    const md = markdownPath(post);
    return [{
      ...note, date: fmtDate(post.data.date), title: post.data.title,
      titleEn: englishTitles[note.id] ?? post.data.title, path: postUrl(post),
      url: new URL(postUrl(post), site).href, markdown: md ? new URL(md, site).href : null,
    }];
  });
}
