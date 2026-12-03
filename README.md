# dx-folio

> 个人简历 + 技术博客站点，SEO 友好，内容与页面完全解耦。

[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![UnoCSS](https://img.shields.io/badge/UnoCSS-66.x-333333?logo=unocss&logoColor=white)](https://unocss.dev)
[![Node](https://img.shields.io/badge/node-%3E%3D22.12-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

dx-folio 是一个用 Markdown 与 JSON 驱动内容的个人站点骨架。页面组件只依赖统一的 `ContentSource` 接口，因此可以在「本地文件」与「远程 API」两种数据源之间切换，而不改动任何页面代码。

当前处于 **骨架阶段**：路由、数据层、SEO 基础能力已就位，静态化（SSG）尚在规划中。

---

## 特性

- **内容与渲染分离** — 简历存 JSON、文章存 Markdown，改内容不需要碰组件代码。
- **统一数据源接口** — `ContentSource` 抽象出 `getResume` / `getPosts` / `getPostBySlug`，通过环境变量切换实现。
- **草稿过滤** — frontmatter 中 `draft: true` 的文章不会出现在列表，直链也不可访问。
- **SEO 基础** — 每个页面独立设置 `document.title` 与 `meta[name=description]`。
- **样式零框架** — UnoCSS 原子类 + 少量 Markdown 排版样式，不引入 UI 库。
- **TypeScript 严格模式** — `strict` + `noUnusedLocals` + `verbatimModuleSyntax`，`tsc --noEmit` 全量校验。

## 技术栈

| 分层 | 选型 |
| --- | --- |
| 构建 | [Vite](https://vite.dev) 8 |
| 框架 | React 18.3 + TypeScript 7 |
| 路由 | [react-router-dom](https://reactrouter.com) v6（导出 `routes` 数组，便于接入 SSG） |
| 内容解析 | [gray-matter](https://github.com/jonschlinkert/gray-matter) + [markdown-it](https://github.com/markdown-it/markdown-it) |
| 内容读取 | `import.meta.glob` |
| 样式 | [UnoCSS](https://unocss.dev)（`presetUno` + `presetAttributify` + `transformerDirectives`） |
| 静态化 | [vite-react-ssg](https://github.com/Daydreamer-riri/vite-react-ssg)（已安装，尚未启用） |

## 快速开始

要求 Node.js `>= 22.12`。

```bash
git clone <repo-url> dx-folio
cd dx-folio
npm install
npm run dev
```

默认地址：<http://localhost:5173>

生产构建：

```bash
npm run build     # tsc --noEmit && vite build
npm run preview   # 预览 dist/
```

## npm scripts

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 类型检查 + 生产构建 |
| `npm run preview` | 预览构建产物 |
| `npm run type-check` | `tsc --noEmit` 类型检查 |
| `npm run lint` | oxlint 静态检查 |

## 目录结构

```text
dx-folio/
├── content/                  # 内容源（不参与构建逻辑，只被 data 层读取）
│   ├── resume.json           # 简历数据
│   └── posts/
│       ├── hello-world.md
│       └── draft-example.md  # draft: true，用于验证过滤
├── src/
│   ├── components/
│   │   ├── Layout.tsx        # Header / Outlet / Footer
│   │   └── SeoHead.tsx       # title + meta description
│   ├── data/                 # 数据访问层
│   │   ├── types.ts          # Resume / Post / PostSummary / ContentSource
│   │   ├── localSource.ts    # 本地文件实现
│   │   ├── apiSource.ts      # 远程 API 实现（占位）
│   │   └── index.ts          # 按环境变量选择并导出 dataSource
│   ├── pages/                # 5 个页面组件
│   ├── router/index.tsx      # routes 数组
│   ├── App.tsx               # RouterProvider
│   ├── main.tsx              # 入口
│   ├── buffer-polyfill.ts    # 浏览器端 Buffer 垫片（gray-matter 依赖）
│   ├── markdown.css          # Markdown 正文排版
│   └── env.d.ts              # ImportMetaEnv 类型
├── uno.config.ts
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 路由

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/` | `HomePage` | 渲染简历：简介、技能、经历、项目、联系方式 |
| `/blog` | `BlogListPage` | 文章列表，仅显示非草稿，按日期倒序 |
| `/blog/:slug` | `BlogPostPage` | 文章详情，Markdown 渲染为 HTML |
| `/about` | `AboutPage` | 静态文案 |
| `*` | `NotFoundPage` | 404 |

## 数据源切换

数据访问统一经过 `src/data/index.ts` 导出的 `dataSource`：

```ts
// src/data/index.ts
export const dataSource: ContentSource =
  import.meta.env.VITE_DATA_SOURCE === 'api' ? apiSource : localSource
```

| 变量 | 行为 |
| --- | --- |
| `VITE_DATA_SOURCE=local`（默认） | 读取 `content/` 下的本地文件 |
| `VITE_DATA_SOURCE=api` | 使用 `apiSource`，当前所有方法直接抛错（占位） |

> 数据源通过 `import.meta.env` 在构建期注入，**切换后必须重新构建**（或重启 dev server）才会生效。

配置方式：复制 `.env.example` 为 `.env.local`，按需修改：

```bash
VITE_DATA_SOURCE=local
VITE_API_BASE_URL=https://api.example.com
```

## 写内容

**新增文章** — 在 `content/posts/` 下新建 `.md` 文件，文件名即 URL slug：

```markdown
---
title: 文章标题
date: 2026-03-01
tags: [工程, 随笔]
description: 用于列表页与 meta description 的摘要。
draft: false
---

正文使用 Markdown 编写。
```

**修改简历** — 编辑 `content/resume.json`，字段结构见 `src/data/types.ts` 中的 `Resume`。

页面组件不允许直接 `import` 内容文件，所有读取都走 `dataSource`。

## 路线图

- [x] ContentSource 接口 + localSource
- [x] 路由与五个页面
- [x] SeoHead（title / meta description）
- [x] UnoCSS 接入
- [ ] 接入 `vite-react-ssg`，输出静态 HTML（配合 `routes` 数组）
- [ ] sitemap 与 robots
- [ ] 文章页 JSON-LD 结构化数据
- [ ] 实现 `apiSource`（`fetch(VITE_API_BASE_URL)`）
- [ ] Markdown 内 UnoCSS 类名 safelist
- [ ] 构建体积优化（gray-matter 目前为主要体积来源）

## 已知限制

- 当前为纯 CSR，首屏依赖 JS 执行；SEO 需要后续 SSG 补齐。
- `gray-matter` 在浏览器端依赖 Node 的 `Buffer`，已通过 `src/buffer-polyfill.ts` 注入 `buffer` 包垫片。
- 构建时会出现两条来自 `gray-matter` 自身的警告（`eval` 使用、chunk 体积），不影响产物运行。

## License

代码以 [MIT](./LICENSE) 协议开源；`content/` 下的简历与文章内容版权归作者所有，未经许可请勿转载。
