---
title: "个人项目技术栈：TypeScript 选用 oxc 工具链，Python 统一用 uv"
date: 2026-12-05T20:39:32+08:00
categories: ["tools"]
draft: true
---

<!--
来源：agent-brain/life/openclaw-infra/personal-fullstack.md
删掉的内容：个人仓库名、跨机部署路径、服务拓扑、内部项目例外、凭证与机器访问细节、与公司技术栈的对照。
发布前请确认：
- Node 26、TypeScript 7、pnpm 12 等版本判断以 2026-11 底为准，发布前需确认仍符合作者当下环境。
- 性能数字来自个人小仓库，不代表大型 monorepo。
- Vite+ 判断只基于依赖清单与文档，当时未在个人项目实测，正文已保留未验证。
-->

我的个人 TypeScript CLI 和脚本项目，现在统一使用一条很短的工具链：Node 原生运行 `.ts`，TypeScript 只负责类型检查，oxfmt 负责格式化，oxlint 负责检查，node:test 负责测试，pnpm 管理依赖；只有需要单文件产物时才使用 esbuild。

Python 项目则统一使用 uv、ruff、ty 和 pytest。依赖写固定版本，新依赖至少要发布满 7 天。

选型原则是少背历史包袱：在版本已经发布满 7 天的前提下及时升级，旧运行时的兼容分支直接删除。

<!--more-->

## TypeScript 选型

| 环节 | 选用 | 不选什么，为什么 |
| --- | --- | --- |
| 运行时 | Node 26，直接 `node x.ts` | Bun：设备上的定时任务、SSH 调用和 `node:sqlite` 都依赖 Node；tsx：Node 已能原生剥类型，多一个依赖 |
| 类型检查 | TypeScript 7 的 `tsc` | 已足够快，小仓库两个工程检查约 0.5 秒 |
| 格式化 | oxfmt | Prettier：同一仓库 197 个文件约 1.9 秒，oxfmt 约 20 毫秒；差异主要是长联合类型换行 |
| Lint | oxlint，`--deny-warnings` | ESLint：慢且配置重；类型感知规则先不默认开，实测噪音多 |
| 测试 | node:test | Vitest：未选用；测试慢先排查用例里的真实等待 |
| 打包 | 需要时用 esbuild | tsdown / Rolldown：没有实际提速空间；有些部署路径还要求逐文件产物 |
| 包管理 | pnpm 12，`minimumReleaseAge: 10080` | npm：没有内置发布时间门槛；不依赖 Node 新版本不再自带的 corepack |

对我的这些个人 CLI 项目来说，暂时不需要一体化框架。它多出来的开发服务器、任务缓存和打包层，在这类命令行项目里只是额外重量；项目形态变了，这个判断也要重估。

Web 前端或游戏类新项目可以重新评估一体化方案。我当时只看过依赖清单和文档，没有在自己的项目实测，所以这条仍标未验证。

## 配置基线

`.oxfmtrc.json`：

```json
{ "printWidth": 100, "sortPackageJson": false, "sortImports": true }
```

`.oxlintrc.json`：

```json
{ "plugins": ["typescript", "unicorn", "oxc"] }
```

有 React 或 Preact 前端时再加对应插件，并关掉和自己代码风格冲突的规则。

`tsconfig.json` 的关键点：

- target/lib 用 `ES2024`；
- `module` 和 `moduleResolution` 用 `nodenext`；
- 开 `erasableSyntaxOnly`、`verbatimModuleSyntax`、`allowImportingTsExtensions`、`noEmit`、`strict`；
- 源码不写 enum、namespace、构造函数参数属性；
- 相对导入写 `.ts` 后缀。

`package.json` 至少有这些脚本：`typecheck`、`lint`、`format`、`format:check`、`test`，以及串起它们的 `check`。

## Python 选型

| 环节 | 选用 |
| --- | --- |
| 环境与锁文件 | uv，`exclude-newer` 设为 7 天前 |
| lint 和格式化 | ruff，line-length 100 |
| 类型检查 | ty |
| 测试 | pytest |

统一检查命令写在项目说明里：

```bash
uv run ruff format --check . && uv run ruff check . && uv run ty check && uv run pytest
```

注意两点：

- ty 仍是早期版本，但我选择把它作为门槛。误报逐条 `# ty: ignore[规则]` 并写理由，不整 rule 关闭。
- ty 必须在项目环境里跑，即 `uv run ty`；在环境外跑会因为找不到依赖报一堆 import 错误。

单文件脚本用 PEP 723 内联依赖，通过 `uv run script.py` 执行。仓库根的 `pyproject.toml` 仍统一管 ruff、ty、pytest 配置。

## 升级原则

### 1. 新依赖至少发布满 7 天

pnpm 用 `minimumReleaseAge`，uv 用 `exclude-newer`。依赖写固定版本，新加的版本要发布满 7 天。

### 2. 生产服务先旁路验证

有持续服务的项目，不直接替换。做法是在同机另一个端口起旁路实例，用固定评测集对比，达标后切换，旧环境改名保留作回滚。

我升级一个本地语音服务时用了这个做法；另一个图像项目升级 Python 时，用固定照片集比较特征、质量分和分组结果，确认一致才切换。

### 3. 测试慢先找真实等待

一个仓库的全量测试从 67 秒降到 11 秒。做法是把超时、退避、锁轮询做成可注入参数；测试传短值，生产不传，行为不变。

### 4. 验证语义，不只验证文件一致

全量格式化 Python 前后，我用 `ast.dump` 逐文件比对，确认语法树一致。计算类项目还要用同一输入新旧各跑一遍。

比对的是数据，不一定是文件哈希。一个音频项目重跑后 WAV 采样逐一相同，但文件哈希不同，因为文件头里带写入时间戳。

## 部署和同步

个人项目也尽量用 Git 做同步源。其他机器放 checkout，用 `git pull --ff-only` 更新，不用 scp 或 rsync 复制源码目录。机器本地配置、令牌、运行时和备份由 `.gitignore` 挡住。

## 踩过的坑

- 包管理器升级要全局一致。只升仓库声明，不升机器上的全局工具，会造成自动切换失败。
- 不要把 Node 路径写死到某个版本管理器目录。版本管理器删掉后，远端调用会全部变成命令不存在。
- 非交互 SSH 的 PATH 很短。远端脚本里显式补路径，比假设交互 shell 的环境稳定。
- 卸载系统包管理器里的工具时小心连带自动清理。一次卸载把 Node 一起带走，服务中断了几分钟。
- 迁移脚本已经在运行时，第一次拉取自己的变更，可能仍按旧逻辑提前退出。部署脚本改完后要再跑一次确认。

## 配置和升级时的检查清单

1. CLI 项目先用裸工具链，不默认引入一体化框架。
2. 依赖固定版本，新包至少发布满 7 天。
3. `check` 一条命令串起格式、lint、类型和测试。
4. 测试慢先按文件计时找等待，不先换框架。
5. 格式化迁移和 lint 清理分开提交。
6. 计算类项目升级后用同一输入对比输出。
7. 生产服务先旁路实例验证，旧环境留作回滚。
8. 多机器同步用 Git checkout，不复制目录。
