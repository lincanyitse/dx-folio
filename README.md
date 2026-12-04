# dx-folio

> 个人简历 + 技术博客站点，SEO 友好，内容与页面完全解耦。

[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![UnoCSS](https://img.shields.io/badge/UnoCSS-66.x-333333?logo=unocss&logoColor=white)](https://unocss.dev)
[![Node](https://img.shields.io/badge/node-%3E%3D22.12-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

dx-folio 是一个用 Markdown 与 JSON 驱动内容的个人站点骨架。页面组件只依赖统一的 `ContentSource` 接口，因此可以在「本地文件」与「远程 API」两种数据源之间切换，而不改动任何页面代码。

当前处于 **骨架阶段**：路由、数据层、SEO 基础与静态化（SSG）已就位，每个路由在构建期预渲染为静态 HTML。

---

## 特性

- **内容与渲染分离** — 简历存 JSON、文章存 Markdown，改内容不需要碰组件代码。
- **统一数据源接口** — `ContentSource` 抽象出 `getResume` / `getPosts` / `getPostBySlug`，通过环境变量切换实现。
- **草稿过滤** — frontmatter 中 `draft: true` 的文章不会出现在列表，直链也不可访问。
- **构建期解析** — Markdown 在构建时由 Vite 插件解析为虚拟模块，解析器不进客户端 bundle。
- **静态化 SEO** — 每个路由预渲染为静态 HTML，`<title>` 与 description 直接写入产物，禁用 JS 仍可阅读。
- **样式零框架** — UnoCSS 原子类 + 少量 Markdown 排版样式，不引入 UI 库。
- **TypeScript 严格模式** — `strict` + `noUnusedLocals` + `verbatimModuleSyntax`，`tsc --noEmit` 全量校验。

## 技术栈

| 分层 | 选型 |
| --- | --- |
| 构建 | [Vite](https://vite.dev) 8 |
| 框架 | React 18.3 + TypeScript 7 |
| 路由 | [react-router-dom](https://reactrouter.com) v6（导出 `routes` 数组，供 SSG 复用） |
| 内容解析 | [gray-matter](https://github.com/jonschlinkert/gray-matter) + [markdown-it](https://github.com/markdown-it/markdown-it)（构建期，Node 侧） |
| 内容读取 | 自定义 Vite 插件 → 虚拟模块 `virtual:content` |
| 样式 | [UnoCSS](https://unocss.dev)（`presetWind3` + `presetAttributify` + `transformerDirectives`） |
| 静态化 | [vite-react-ssg](https://github.com/Daydreamer-riri/vite-react-ssg)（构建期预渲染 + 客户端 hydration） |

## 快速开始

要求 Node.js `>= 22.12`。

```bash
git clone <repo-url> dx-folio
cd dx-folio
npm install
cp -r content.example content   # 仓库只含脱敏示例，这一步必须有
npm run dev
```

默认地址：<http://localhost:5173>

> `content/` 被 `.gitignore` 忽略，用于存放你自己的简历与文章。仓库里的 `content.example/` 是脱敏种子，可放心参考结构。

生产构建：

```bash
npm run build     # tsc --noEmit && vite-react-ssg build（预渲染所有路由）
npm run preview   # serve dist
```

> `preview` 使用 `serve dist`（**不加 `-s`**）。SSG 产出的 `dist/blog/index.html` 等目录结构需要按文件系统解析；`serve -s dist` 会把所有路径回退到首页，导致深链显示错误内容。访问 `/blog/hello-world` 无需尾斜杠。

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
├── content/                  # 你的真实内容（.gitignore 忽略，不入仓库）
│   ├── resume.json
│   └── posts/
├── content.example/          # 脱敏种子，复制为 content/ 后使用
│   ├── resume.json
│   └── posts/
│       ├── hello-world.md
│       └── draft-example.md  # draft: true，用于验证过滤
├── src/
│   ├── components/
│   │   ├── Layout.tsx        # Header / Outlet / Footer
│   │   └── SeoHead.tsx       # 通过 <Head> 写入 title / meta description
│   ├── data/                 # 数据访问层
│   │   ├── types.ts          # Resume / Post / PostSummary / ContentSource
│   │   ├── localSource.ts    # 读取 virtual:content
│   │   ├── apiSource.ts      # 远程 API 实现（占位）
│   │   └── index.ts          # 按环境变量选择并导出 dataSource
│   ├── pages/                # 5 个页面组件（数据经 useLoaderData 获取）
│   ├── router/index.tsx      # routes 数组 + 各路由 loader / getStaticPaths
│   ├── main.tsx              # 入口：ViteReactSSG({ routes })
│   ├── markdown.css          # Markdown 正文排版
│   └── env.d.ts              # ImportMetaEnv 与 virtual:content 类型
├── vite-plugin-content.ts    # 构建期解析 content/，暴露 virtual:content
├── uno.config.ts
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 构建产物

`npm run build` 生成：

```text
dist/
├── index.html                     # /
├── blog/index.html                # /blog
├── blog/hello-world/index.html    # /blog/hello-world
├── about/index.html               # /about
├── tags/index.html                # /tags
├── tags/<slug>/index.html         # /tags/:slug（中文标签映射为 ASCII slug）
├── 404.html                       # 极简兜底页（无预渲染内容，客户端渲染 NotFoundPage）
├── sitemap.xml                    # 由 scripts/generate-static-files.mjs 生成
├── robots.txt                     # 指向 sitemap.xml
├── feed.xml                       # RSS 2.0 订阅源
├── og/                            # OpenGraph 分享图（每篇文章一张 + default.png）
├── static-loader-data/            # 各路由 loader 的序列化结果
└── assets/
```

`404` 通配路由不预渲染；`404.html` 只含 HTML 骨架与资源引用（约 0.5 KB），不含任何预渲染内容，因此不会闪现首页。客户端加载后按真实路径渲染 `NotFoundPage`。

## SEO

- **静态标题与描述** — 每个路由经 `<Head>` 注入唯一的 `<title>` 与 `meta[name=description]`。
- **JSON-LD** — 文章页输出 Schema.org `Article` 结构化数据（`headline` / `datePublished` / `description` / `author` / `mainEntityOfPage`）。
- **sitemap / robots** — 构建后由 `scripts/generate-static-files.mjs` 生成，包含首页、博客列表、关于页与全部已发布文章（草稿自动排除）。
- **RSS 2.0** — 同一脚本生成 `dist/feed.xml`，每页 `<head>` 注入 `<link rel="alternate" type="application/rss+xml">`。条目使用 frontmatter 的 `description` 作摘要，不内嵌全文。
- **代码高亮** — 构建期用 Shiki（`vitesse-dark`）着色，输出内联样式，客户端零负担。支持 `ts/js/tsx/jsx/vue/css/html/json/bash/shell/markdown/yaml/diff/text` 以及 `java/python/go/rust/sql/toml`，未知语言回退纯文本。
- **OpenGraph 分享图** — 构建期用 satori + resvg 为每篇文章生成 1200×630 的 PNG（深色极简风格），输出 `dist/og/{slug}.png` 与 `default.png`；页面输出 `og:image` 与 `twitter:card`。单张生成失败只记 warn，不阻断构建。
- **站点域名** — 通过 `VITE_SITE_URL` 配置，未配置时回退 `http://localhost:5173`。生成脚本会依次读取 shell 环境变量、`.env.local`、`.env.production`、`.env`。

## 路由

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/` | `HomePage` | 渲染简历：简介、技能、经历、项目、联系方式 |
| `/blog` | `BlogListPage` | 文章列表，仅显示非草稿，按日期倒序 |
| `/blog/:slug` | `BlogPostPage` | 文章详情，Markdown 渲染为 HTML |
| `/tags` | `TagsPage` | 标签云，显示每个标签的文章数 |
| `/tags/:slug` | `TagPostsPage` | 该标签下的文章列表 |
| `/about` | `AboutPage` | 静态文案 |
| `*` | `NotFoundPage` | 404 |

## 内容管线

`vite-plugin-content.ts` 在构建期（`buildStart`）读取 `content/`：

1. `content/resume.json` → 直接解析为对象；
2. `content/posts/*.md` → `gray-matter` 解析 frontmatter、`markdown-it` 渲染 HTML；
3. 过滤 `draft: true`，按 `date` 倒序；
4. 通过虚拟模块 `virtual:content` 导出 `{ resume, posts }`。

因此 `gray-matter` / `markdown-it` 只运行在 Node 侧，**不进入客户端 bundle**，也不需要 Buffer 垫片。开发模式下修改 `content/` 会触发整页刷新。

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
| `VITE_DATA_SOURCE=api` | 运行时通过 `fetch` 请求 `VITE_API_BASE_URL` |

> 数据源通过 `import.meta.env` 在构建期注入，**切换后必须重新构建**（或重启 dev server）才会生效。

### 切换 API 数据源

```bash
VITE_DATA_SOURCE=api
VITE_API_BASE_URL=https://your-api.example.com
```

后端需提供三个端点，返回结构与 `src/data/types.ts` 一致：

| 方法 | 路径 | 返回 |
| --- | --- | --- |
| GET | `/resume` | `Resume` |
| GET | `/posts` | `PostSummary[]` |
| GET | `/posts/:slug` | `Post`，不存在时返回 404 |

注意两点：

1. **构建期始终使用本地内容**。SSG 预渲染在 Node 中执行、没有 `window`，`dataSource` 会强制走 `localSource`，保证 `npm run build` 不依赖外部 API。
2. **客户端 hydration 后会切换到 API**。`vite-react-ssg` 默认会把路由 loader 替换成「读取构建期快照」的版本，因此 `src/main.tsx` 在 API 模式下会把 loader 换回真实数据源并触发一次 `revalidate()`。接口不可用时由 `ErrorPage`（根路由 `errorElement`）接管，不会白屏。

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

> **Markdown 与 UnoCSS**：`markdown-it` 输出的 HTML 不带 class，正文样式主要由 `src/markdown.css` 提供。若在 Markdown 里写 HTML 并带 UnoCSS 类（如 `<div class="bg-red-500">`），`uno.config.ts` 的 `content.filesystem: ['content/**/*.md']` 会提取并生成对应样式。注意 `markdown-it` 配置了 `html: false`，正文中的原始 HTML 标签会被转义而非渲染。

## 路线图

- [x] ContentSource 接口 + localSource
- [x] 路由与五个页面
- [x] SeoHead（title / meta description）
- [x] UnoCSS 接入
- [x] 构建期内容管线（`virtual:content`）
- [x] 接入 `vite-react-ssg`，预渲染所有路由
- [x] sitemap 与 robots
- [x] 文章页 JSON-LD 结构化数据
- [x] 实现 `apiSource`（`fetch(VITE_API_BASE_URL)`）+ 错误边界
- [x] 代码高亮（Shiki，构建期）
- [x] RSS 2.0 订阅源
- [x] 极简 404 页
- [ ] 全文 RSS（`content:encoded`）
- [x] 标签页（`/tags` 与 `/tags/:slug`）
- [ ] 文章分页
- [ ] 标签页加入 sitemap
- [x] Markdown 内 UnoCSS 类名提取（`content.filesystem`）
- [ ] 404 页预渲染策略

## 已知限制

- `dev` 走客户端渲染（CSR）；SSG 只作用于 `build`。这是为了保留简单的 HMR。
- 部分托管平台需要额外配置才能对深层路径返回 `404.html`；未配置时可能回退到根 `index.html`。
- `VITE_DATA_SOURCE=api` 时，静态 HTML 仍是构建期的本地内容；接口数据在 hydration 后接管，因此首屏可能与最终内容不同。
- 动态路由依赖 `getStaticPaths`，新增文章后需重新构建才会生成对应静态页。

## 部署指南

仓库自带 `vercel.json` 与 `netlify.toml`，两个平台都可以直接导入仓库构建。

### Vercel

1. 导入仓库，Framework Preset 选 **Vite**。
2. Build Command 与 Output Directory 由 `vercel.json` 提供（`npm run build` / `dist`），无需手动填写。
3. 在 *Settings → Environment Variables* 添加：
   - `VITE_SITE_URL=https://<你的域名>`
   - `VITE_DATA_SOURCE=local`（或 `api`，配合 `VITE_API_BASE_URL`）
4. 绑定自定义域名后，把 `VITE_SITE_URL` 改为该域名并重新部署。

### Netlify

1. 导入仓库，`netlify.toml` 已声明构建命令与发布目录。
2. 在 *Site settings → Environment variables* 添加同样的变量。
3. 绑定域名后同样需要更新 `VITE_SITE_URL` 并重新部署。

### 关于深链与 404

两个平台都默认把 `/blog/<slug>` 解析到 `dist/blog/<slug>/index.html`，**不需要 SPA fallback**。若添加 `/* → /index.html` 的重写，所有未知路径都会被当成首页渲染，反而破坏 404 语义。

未命中路由时平台会返回 `dist/404.html`（极简骨架，约 0.5 KB），客户端加载后渲染 404 页面。

### 首次部署注意

仓库不含真实内容。若你在本地已填好 `content/`，直接部署即可；若从仓库全新构建，需要在构建前准备内容（可选：把内容放到私有位置并在 CI 中注入，或改用 `VITE_DATA_SOURCE=api` 从后端取数）。

### 缓存策略

`/assets/*` 设置一年 immutable（文件名带哈希），`/og/*` 设置一天。HTML 不设长缓存，保证内容更新后能及时生效。

## 上线检查清单

- [ ] 设置真实域名：`.env.production` 或托管平台环境变量中写入 `VITE_SITE_URL=https://<真实域名>`
- [ ] 确认 `VITE_DATA_SOURCE`（`local` / `api`）；若为 `api`，同时设置 `VITE_API_BASE_URL`
- [ ] `npm run build` 后检查 `dist/sitemap.xml`、`dist/robots.txt`、`dist/feed.xml` 中的 URL 均为真实域名
- [ ] 确认 `dist/404.html` 存在，且托管平台已配置 404 回退（Netlify / Vercel 自动，GitHub Pages 自动）
- [ ] 在 [Rich Results Test](https://search.google.com/test/rich-results) 验证文章页 JSON-LD
- [ ] 把 `sitemap.xml` 提交到 Google Search Console / Bing Webmaster
- [ ] 本地用 `npm run preview` 过一遍所有路由（含 404）

## License

代码以 [MIT](./LICENSE) 协议开源；`content/` 下的简历与文章内容版权归作者所有，未经许可请勿转载。
