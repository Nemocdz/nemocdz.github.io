# Nemocdz 的博客

Astro + MDX，推到 `master` 后由 GitHub Actions 构建并发布到 <https://nemocdz.github.io/>。

```sh
pnpm install
pnpm dev        # 本地写作，草稿（draft: true）只在这里可见
pnpm build      # 生产构建 + Pagefind 搜索索引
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
