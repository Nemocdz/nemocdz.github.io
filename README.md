# Nemocdz 的博客

Astro + MDX，推到 `master` 后由 GitHub Actions 构建并发布到 <https://nemocdz.github.io/>。

```sh
pnpm install
pnpm dev        # 本地写作，草稿（draft: true）只在这里可见
pnpm build      # 生产构建 + Pagefind 搜索索引
pnpm check:agents  # 构建后校验 Agent 阅读入口及章节锚点
pnpm stats:feedback  # 构建后用已登录的 gh 读取公开实践反馈数量
pnpm preview    # 预览生产构建（搜索只在这里可用）
```

## 写文章

新文章在 `src/content/post/drafts/` 新建 `<英文-slug>.md`（要嵌组件就用 `.mdx`），文件名就是链接；正式发布时移到 `src/content/post/published/`：

```yaml
---
title: "标题"
date: 2026-12-05T20:00:00+08:00
categories: ["agent"]   # agent / data / tools / photo
draft: true             # 写完删掉这行
---
```

- Markdown 里用 `<!--more-->` 分隔摘要；MDX 里不支持，改写 `description`。
- 连载文章加 `toBeContinued: true`，结尾会出现「To Be Continued」。
- 旧文 front matter 里的 `slug` 和 `aliases` 是为了保住 Hugo 时代的链接，不要改。

## 让 Agent 找到并引用文章

核对作者经历时读 `/about/index.md`，从中返回具体日期和文章。引用来源在 `src/lib/author.ts` 维护，只引用正式发表的文章。

在 `/agents/` 或 `/en/agents/` 选问题。程序先读 `/llms.txt` 或 `/articles.json`，按需取文章的 `index.md`，引用时使用原网页及其章节链接。JSON 的 `revision` 可比较正文版本，`legacy` 提醒旧文的适用年代。MDX 文章回到渲染后的网页，避免将组件源码当正文。

- 全文 RSS 用 `/rss.xml`，旧的 `/index.xml` 保留。主题源见 JSON 的 `topics`，只输出已有正式文章的栏目。每个源最多 20 篇。
- 新文随正式发布自动进索引。英文检索标题见 `src/lib/english-titles.json`。中英文问题和导读由 `src/lib/agent-index.ts` 的 `examples` 维护，按实际内容选择，不自动翻译。改动摘要时对照正文确认适用边界。
- Skill 位于 `public/skills/nemocdz-blog/SKILL.md`。发现清单 `/.well-known/agent-skills/index.json` 在构建时从它生成，修改后重新构建和运行上面的校验命令。
- 校验统计文章、正文、章节、主题源和固定样例，不能据此推算站外引用或实际使用。网站不回传读者的提问和本地项目内容。

每篇文章末尾的反馈入口只打开邮件或 GitHub Issue 草稿。只有读者自己发送、且保留标题标记的公开 Issue 才会被统计。邮件、私有项目、复制提问和页面打开均不回传。
