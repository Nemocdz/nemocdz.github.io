# 博客仓库 · Agent 使用说明

陈丹子的个人博客 <https://nemocdz.github.io/>。Astro 7 + MDX，推到 `master` 后由 GitHub Actions（`.github/workflows/deploy.yml`）构建并发布到 GitHub Pages。这个仓库自己就是图床。

## 1. 发布要本人点头（必须）

推到 `master` 就是公开发布。流程固定为：

1. 起稿：在 agent-brain 里写，或者从内部文档抽成可以公开的方法稿。
2. 进草稿：按第 2 节的格式整理成 `src/content/post/drafts/<slug>.md`，带 `draft: true`。进了博客草稿之后，以博客仓库里的这份为准，Brain 里的原稿不再同步改正文。
   草稿保留 `draft: true` 和 `drafts/` 目录时，可以提交并推送到 `master`；构建不会公开草稿页面，但公开仓库里的 Markdown 源码可见（陈丹子 2026-12-05 确认）。
3. 评审润色：陈丹子在 Obsidian 的博客库里用 Margin Comments 批注。他说「已评论」时，按 agent-brain `AGENTS.md` 的「批注」一节处理，来回几轮，直到没有未解决的批注。
4. 预览：本地 `pnpm dev`，把预览地址和桌面、手机截图交给陈丹子。草稿里还有未解决的批注时不交。
5. 发布：他说「发」之后，才把文件连同配图文件夹从 `drafts/` 移到 `published/`，删掉 `draft`，提交并推送。没得到这句话就不正式发布。
6. 推送后按第 6 节核对线上结果，再回报；然后在 Brain 原稿里补一行发布链接。

只改样式、修错字、修链接这类不新增内容的改动，也要先说明改了什么再推。

## 2. 写文章

- 草稿位置：`src/content/post/drafts/<英文-kebab-slug>.md`，要嵌组件就用 `.mdx`。文件名就是预览及发布后的链接 `/post/<slug>/`，目录名不进链接，发布后不改文件名。
- 陈丹子在 Obsidian 里把 `src/content/post` 单独作为一个库打开，用 Margin Comments 插件批注。批注存在 `src/content/post/.margin-comments/`，和 `.obsidian/` 一样只留本机，已写进 `.gitignore`。
- 正式发布时把文件移到 `src/content/post/published/<英文-kebab-slug>.md`，同时删掉 `draft: true`；MDX 里的相对组件导入也要随目录调整。
- front matter：

  ```yaml
  ---
  title: "标题"
  date: 2026-12-05T20:00:00+08:00
  categories: ["agent"]   # 只能是 agent / data / tools / photo 之一
  draft: true
  ---
  ```

- 四个栏目：`agent` Agent 工程，`data` 数据与口径，`tools` 工具与工作流，`photo` 摄影与数码。栏目定义在 `src/lib/categories.ts`。
- 摘要：Markdown 用 `<!--more-->` 分隔；MDX 不支持 HTML 注释，写 `description`。
- 连载文章加 `toBeContinued: true`，结尾显示「To Be Continued」。
- 每篇文章构建时自动生成分享卡片 `/og/<slug>.png`（`src/lib/og.ts`）。卡片字体是思源宋体子集（`src/assets/fonts/og-serif-sc.ttf`，GB2312 加现有标题用字），标题里有子集外的生僻字时卡片上会缺字：先看一眼 `dist/og/<slug>.png`，缺字就用 fontTools 从 Noto Serif SC 重新截子集，把新字加进去。
- 稿子来自 agent-brain 时，以 Brain 里陈丹子确认过可以公开的版本为准，不自行补充内部名称、未公开的数字或别人的信息。

### 从 Brain 或内部文档抽稿

陈丹子 2026-12-12 定：抽稿先找作者自己的判断，不先归纳通用方法。按 Agent 归纳的「九条做法」抽出来的稿子读着像手册，作者只能靠一张会话原话对照表出场。

- **主线是作者的判断**：动笔前先列出陈丹子在这件事里定了什么，包括问题怎么定义、立了哪些原则、纠正过什么，文章按这些判断展开。拿不准哪些是他定的，先问他，不从会话记录里自行推断。
- **每个判断配实测证据**：数字和事故取自原档。会话原话最多留一两句当现场感，不做「我定的 / 原话 / 对应第几条」这类对照表。
- **Agent 写成经历**：一段带过它做了什么、提出了什么、错在哪、后来怎么调整。不写「会话记录里没找到我提出的，因此归为 Agent」这类归属审计。
- **按主线取舍**：和主线无关的细节删掉或压成一句；结尾不再复述一遍正文的清单，最后落回作者最关键的那个判断，不停在遗留事项或未知数上。
- **口述不补数字**：作者口述、原档里没有的经历可以写，没有数据的写成定性描述。

### 审稿标准

审稿先看事实和逻辑，再看语言，不把「去 AI 感」理解为套文风模板或一味缩短句子。

- **真实**：分清实测、既有经验、推断和虚构示例。虚构示例必须明说；没有证据的数字删掉，不为润色补造案例。
- **专业**：标题和结论不超过正文证据；指标准确命名，代理指标不能写成真实正确率；实验结论不超出样本和实际测试范围。
- **独家**：保留真实数字、失败过程、个人判断和未解决问题，不磨成没有作者经历的通用教程。
- **中文**：无语病，不留审稿备注式的正文自指，少用口号、生硬比喻和模板化总结；语言自然不能凌驾于意思准确之上。
- **同步**：每处实质修改都检查摘要、正文、表格和结尾清单是否一致；修改相关规则时，把其他章节的旧说法一起更新。

改完先看完整 diff。只改错字和措辞时自审即可；涉及技术结论、数字、标题口径或结构性改写时，交另一个模型独立审核。阻断问题修完后复审，通过前不交付发布。独立审核只读，不直接改稿；审核意见也要按上述标准判断，不机械照收。

## 3. 图片

- 放进仓库，不用外部图床。新文章的图放在文章旁边，例如发布后是 `src/content/post/published/<slug>/xxx.jpg`，正文写 `![说明](./<slug>/xxx.jpg)`，构建时会转成 WebP 并加懒加载。草稿发布时，配图文件夹跟着文章一起从 `drafts/` 移到 `published/`。
- 照片先导出成长边 2400 像素以内的 JPG 再放，不放相机原片。仓库和 Pages 站点都要控制在 1 GB 以内。不用 Git LFS。
- `public/images/blog/` 是 2026-12-05 从腾讯云 COS 迁回来的旧文图片，原样提供，不要改名或移动。

## 4. 不能动的东西

- 旧文（2023 年以前，52 篇）front matter 里的 `slug` 和 `aliases`：用来保住 Hugo 时代的链接，改了外链就断。
- `astro.config.mjs` 里的 `redirects`、`src/pages/index.xml.ts`（旧 RSS 地址）、`public/service-worker.js`（让老访客的浏览器注销旧站缓存）。
- `src/lib/site.ts` 里的搜索引擎站点验证码。

## 5. 设计与替身元素

- 设计是「规格单」：纸白底、衬线标题、等宽元信息、只有朱红一个点缀色，暗色跟随系统。陈丹子 2026-12-05 从三版样稿里选定。
- JOJO 元素只用南方公园画风的白金之星头像（`src/assets/stand/`），只出现在页脚、栏目页头、关于页和 404，不进正文，不加动画彩蛋。陈丹子 2026-12-05 的要求是「不要入侵性很强」。
- 对外只放白金之星，不放黄金体验等其他角色；不写「那组 Agent 统称白金之星」这类归纳（陈丹子 2026-12-05 纠正）。
- 不用 JOJO 官方立绘、logo 或截图。
- 交互组件（three.js 等）按 `src/components/StandPanel3D.astro` 的做法：默认静态兜底，进入视口才动态加载，尊重「减少动态效果」。

## 6. 验证

改完至少跑：

```sh
pnpm build        # astro build + pagefind，必须通过
pnpm astro check  # 0 errors
```

发布后在线上核对：

- 新页面 200，栏目页和首页出现了新文章。
- 新文章的图片逐张 200。
- 任取一个旧链接（如 `/post/afnetworking的漂亮细节/`）仍跳到新地址。
- `/rss.xml` 有新条目（全文输出，最近 20 篇）；搜索页能搜到新文章的标题词（索引加载需要几秒）。
- `/og/<slug>.png` 能打开，标题不缺字。
- Actions 运行成功：`gh run list --limit 1`。

## 7. 常用命令

```sh
pnpm install
pnpm dev          # 写作预览，含草稿
pnpm build && pnpm preview   # 预览生产构建，搜索只在这里可用
```

依赖：pnpm 版本固定在 `package.json` 的 `packageManager`；`astro check` 需要 TypeScript 6（7 暂不支持）。
