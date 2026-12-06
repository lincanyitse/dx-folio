# 独阋 Folio (duxi-folio)

> 个人简历 + 技术博客站点，构建期静态生成（SSG），内容与页面完全解耦。

[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![UnoCSS](https://img.shields.io/badge/UnoCSS-66.x-333333?logo=unocss&logoColor=white)](https://unocss.dev)
[![Node](https://img.shields.io/badge/node-%3E%3D22.12-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

独阋 Folio 是一个用 Markdown 与 JSON 驱动内容的个人站点。页面组件只依赖统一的 `ContentSource` 接口，因此可以在「本地文件」与「远程 API」两种数据源之间切换，而不改动任何页面代码。

构建时先把 `content/` 解析成虚拟模块，再由 `vite-react-ssg` 预渲染每个路由，产出可直接部署的静态 HTML：禁用 JavaScript 也能读到正文，社交平台与搜索引擎能拿到完整的标题、描述与结构化数据。

```text
content/*.md  ──►  Vite 插件（构建期解析）  ──►  virtual:content
                                                      │
                                              dataSource（local / api）
                                                      │
                                          React 路由 loader ──► 预渲染 HTML
```

## 特性

- **内容与渲染分离** — 简历存 JSON、文章存 Markdown，改内容不需要碰组件代码。
- **统一数据源接口** — `ContentSource` 抽象出 `getSiteConfig` / `getResume` / `getPosts` / `getPostBySlug`，通过环境变量切换实现。
- **构建期解析** — Markdown 由 Vite 插件在构建时解析为虚拟模块，`gray-matter` / `markdown-it` / `shiki` 全部留在 Node 侧，不进入客户端 bundle。
- **静态化 SEO** — 每个路由预渲染为静态 HTML；`<title>`、description、JSON-LD、OpenGraph 图片全部写进产物。
- **草稿过滤** — frontmatter 中 `draft: true` 的文章不出现在列表，直链也不可访问。
- **代码高亮** — 构建期用 Shiki 着色，输出内联样式；双主题（亮/暗）跟随页面主题切换。
- **暗黑模式** — 跟随系统偏好，支持手动切换并记住选择，首屏无闪白。
- **文章体验** — 自动生成目录（TOC）、上一篇/下一篇导航、标签页。
- **样式零框架** — UnoCSS 原子类 + shortcuts（`text-strong` / `text-body` / `text-muted` / `border-line` / `section-title` / `tag-chip` / `link-accent`）+ 少量 Markdown 排版样式，不引入 UI 库。
- **TypeScript 严格模式** — `strict` + `noUnusedLocals` + `verbatimModuleSyntax`，`tsc --noEmit` 全量校验。

## 技术栈

| 分层 | 选型 |
| --- | --- |
| 构建 | [Vite](https://vite.dev) 8 |
| 框架 | React 18.3 + TypeScript 7 |
| 路由 | [react-router-dom](https://reactrouter.com) v6（导出 `routes` 数组，供 SSG 复用） |
| 静态化 | [vite-react-ssg](https://github.com/Daydreamer-riri/vite-react-ssg)：构建期预渲染 + 客户端 hydration |
| 内容解析 | [gray-matter](https://github.com/jonschlinkert/gray-matter) + [markdown-it](https://github.com/markdown-it/markdown-it) + [markdown-it-anchor](https://github.com/valeriangalliat/markdown-it-anchor)（构建期，Node 侧） |
| 内容读取 | 自定义 Vite 插件 → 虚拟模块 `virtual:content` |
| 代码高亮 | [Shiki](https://shiki.style)（`vitesse-light` / `vitesse-dark` 双主题） |
| 社交图 | [satori](https://github.com/vercel/satori) + [@resvg/resvg-js](https://github.com/thx/resvg-js)（构建期生成 PNG） |
| 样式 | [UnoCSS](https://unocss.dev)（`presetWind3` + `presetAttributify` + `transformerDirectives`，含 shortcuts） |

## 快速开始

要求 Node.js `>= 22.12`。

```bash
git clone <repo-url> duxi-folio
cd duxi-folio
npm install
cp -r content.example content   # 仓库只含脱敏示例，这一步必须有
npm run dev
```

默认地址：<http://localhost:5173>

> `content/` 被 `.gitignore` 忽略，用于存放你自己的简历与文章。仓库里的 `content.example/` 是脱敏种子，可放心参考结构。

生产构建与预览：

```bash
npm run build     # 类型检查 + SSG 构建 + 生成 sitemap/robots/feed/404/OG 图
npm run preview   # serve dist
```

> `preview` 使用 `serve dist`（**不加 `-s`**）。SSG 产物是目录结构（`dist/blog/<slug>/index.html`），需要按文件系统解析；`serve -s dist` 会把所有路径回退到首页，导致深链显示错误内容。访问 `/blog/hello-world` 无需尾斜杠。

## npm scripts

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器（CSR，带 HMR） |
| `npm run build` | 类型检查 → SSG 构建 → 生成静态附属文件 |
| `npm run preview` | 用 `serve dist` 预览构建产物 |
| `npm run mock-api` | 启动本地 Mock API 服务器（端口 3001） |
| `npm run new` | 交互式创建新文章草稿 |
| `npm run pack-content` | 打包 `content/` 为 Base64，供 GitHub Secret 使用 |
| `npm run type-check` | `tsc --noEmit` 类型检查 |
| `npm run lint` | oxlint 静态检查 |
| `npm run format` | Prettier 格式化仓库 |
| `npm run format:check` | 检查格式，不写文件 |
| `npm test` | Vitest 单测（标签、站点配置、frontmatter、目录提取） |

## 目录结构

```text
duxi-folio/
├── content/                  # 你的真实内容（.gitignore 忽略，不入仓库）
│   ├── resume.json
│   └── posts/
├── content.example/          # 脱敏种子，复制为 content/ 后使用
│   ├── resume.json
│   └── posts/
│       ├── hello-world.md
│       └── draft-example.md  # draft: true，用于验证过滤
├── shared/                   # 前端、Vite 插件、构建脚本共用的 TypeScript 模块
│   ├── tag.ts                # tagSlug / collectTags
│   ├── tag-slugs.json        # 标签 → URL slug 映射
│   ├── frontmatter.ts        # 日期与 frontmatter 校验
│   ├── site.ts               # 站点配置的默认值、环境变量与合并
│   └── theme-boot.ts         # 首屏主题脚本（index.html 与 404.html 共用）
├── scripts/
│   ├── generate-static-files.ts  # sitemap / robots / feed / 404
│   ├── mock-api.ts               # 本地 Mock API 服务器
│   ├── new-post.ts               # 交互式文章脚手架
│   ├── new-post.sh               # curl 下载版脚手架（功能子集）
│   ├── pack-content.ts           # 打包 content 为 Base64（供 Secret）
│   └── og.ts                     # OpenGraph 图片生成
├── src/
│   ├── components/
│   │   ├── ErrorPage.tsx          # 根路由 errorElement
│   │   ├── Layout.tsx             # Header / Outlet / Footer / 主题切换
│   │   ├── PageTitle.tsx          # 页面标题
│   │   ├── PostList.tsx           # 文章列表
│   │   ├── SeoHead.tsx            # title / description / JSON-LD / OG
│   │   ├── TableOfContents.tsx    # 文章目录
│   │   ├── TagChip.tsx            # 标签胶囊
│   │   └── ThemeToggle.tsx
│   ├── data/
│   │   ├── types.ts               # Resume / Post / PostSummary / ContentSource
│   │   ├── localSource.ts         # 读取 virtual:content
│   │   ├── apiSource.ts           # 远程 API 实现
│   │   └── index.ts               # 按环境变量选择并导出 dataSource
│   ├── lib/
│   │   ├── extractToc.ts          # 从 HTML 提取 h2/h3
│   │   └── siteUrl.ts             # 站点根地址（构建期常量）
│   ├── pages/                     # 7 个页面组件（数据经 useLoaderData）
│   ├── router/
│   │   ├── index.tsx              # routes + loader / getStaticPaths
│   │   └── useSiteConfig.ts       # 读取根路由上的站点配置
│   ├── main.tsx                   # 入口：ViteReactSSG({ routes })
│   ├── markdown.css               # Markdown 正文排版（含暗色适配）
│   └── env.d.ts                   # ImportMetaEnv 与 virtual:content 类型
├── vite-plugin-content.ts    # 构建期解析 content/，暴露 virtual:content
├── docker/
│   └── nginx.conf            # 静态托管配置（目录解析、404、缓存、gzip）
├── .github/workflows/
│   ├── ci.yml                # lint、格式、测试、类型检查、构建、产物校验
│   ├── deploy.yml            # 手动触发：构建并推送阿里云 ACR 镜像
│   └── release.yml           # 打 tag 时创建 Release 并附带 tar 产物
├── Dockerfile                # 多阶段构建：node 构建 → nginx 托管（本地/自包含）
├── Dockerfile.runtime        # 仅运行时：拷贝 dist 到 nginx（CI 部署用）
├── docker-compose.yml
├── .dockerignore
├── uno.config.ts
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
├── .prettierrc.json
├── vercel.json
├── netlify.toml
└── package.json
```

## 构建产物

`npm run build` 生成：

```text
dist/
├── index.html                     # /
├── blog/index.html                # /blog
├── blog/<slug>/index.html         # /blog/:slug
├── about/index.html               # /about
├── tags/index.html                # /tags
├── tags/<slug>/index.html         # /tags/:slug（中文标签映射为 ASCII slug）
├── 404.html                       # 极简兜底页（无预渲染内容，客户端渲染 NotFoundPage）
├── sitemap.xml                    # 含首页、博客、文章、标签页
├── robots.txt                     # 指向 sitemap.xml
├── feed.xml                       # RSS 2.0，含 content:encoded 全文
├── og/                            # OpenGraph 分享图（每篇文章一张 + default.png）
├── static-loader-data/            # 各路由 loader 的序列化结果
└── assets/
```

`404` 通配路由不预渲染；`404.html` 只含 HTML 骨架与资源引用（约 0.5 KB），不含任何预渲染内容，因此不会闪现首页。客户端加载后按真实路径渲染 `NotFoundPage`。

## 路由

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/` | `HomePage` | 渲染简历：简介、技能、经历、项目、联系方式 |
| `/blog` | `BlogListPage` | 文章列表，仅显示非草稿，按日期倒序 |
| `/blog/:slug` | `BlogPostPage` | 文章详情：TOC、正文、上一篇/下一篇 |
| `/tags` | `TagsPage` | 标签云，显示每个标签的文章数 |
| `/tags/:slug` | `TagPostsPage` | 该标签下的文章列表 |
| `/about` | `AboutPage` | 静态文案 |
| `*` | `NotFoundPage` | 404 |

## 内容管线

`vite-plugin-content.ts` 在构建期（`buildStart`）读取 `content/`：

1. `content/resume.json` → 直接解析为对象；
2. `content/posts/*.md` → `gray-matter` 解析 frontmatter、`markdown-it` 渲染 HTML、`markdown-it-anchor` 给 h2/h3 加锚点、Shiki 着色代码块；
3. 过滤 `draft: true`，按 `date` 倒序；
4. 通过虚拟模块 `virtual:content` 导出 `{ resume, posts }`。

因此解析器只运行在 Node 侧，**不进入客户端 bundle**。开发模式下修改 `content/` 会触发整页刷新。

**体积对比**（把解析从客户端搬到构建期）：

| 指标 | 重构前 | 重构后 |
| --- | --- | --- |
| 客户端 JS | 551.6 KB | 214.8 KB |
| gzip | 169.8 KB | 70.7 KB |
| 打包模块数 | 103 | 32 |

## 数据源切换

数据访问统一经过 `src/data/index.ts` 导出的 `dataSource`：

```ts
export const dataSource: ContentSource =
  import.meta.env.VITE_DATA_SOURCE === 'api' ? apiSource : localSource
```

| 变量 | 行为 |
| --- | --- |
| `VITE_DATA_SOURCE=local`（默认） | 读取 `content/` 下的本地文件 |
| `VITE_DATA_SOURCE=api` | 运行时通过 `fetch` 请求 `VITE_API_BASE_URL` |

> 数据源通过 `import.meta.env` 在构建期注入，**切换后必须重新构建**（或重启 dev server）才会生效。

### 使用 API 数据源

```bash
VITE_DATA_SOURCE=api
VITE_API_BASE_URL=https://your-api.example.com
```

后端需提供这些端点，返回结构与 `src/data/types.ts`、`shared/site.ts` 一致：

| 方法 | 路径 | 返回 |
| --- | --- | --- |
| GET | `/site` | `Partial<SiteConfig>`，可省略；失败时页面继续使用环境变量 |
| GET | `/resume` | `Resume` |
| GET | `/posts` | `PostSummary[]` |
| GET | `/posts/:slug` | `Post`，不存在时返回 404 |

注意三点：

1. **构建期始终使用本地内容**。SSG 预渲染在 Node 中执行、没有 `window`，`dataSource` 会强制走 `localSource`，保证 `npm run build` 不依赖外部 API。
2. **客户端 hydration 后会切换到 API**。`vite-react-ssg` 默认把路由 loader 替换成「读取构建期快照」的版本，所以 `src/main.tsx` 在 API 模式下会按路由 `id` 把 loader 换回真实数据源，并在下一帧触发一次 `revalidate()`。
3. **简历或文章接口失败时不会白屏**。根路由的 `errorElement`（`ErrorPage`）会接管，展示错误详情与返回首页的入口。`GET /site` 例外：失败时静默回退，不进入错误页。

### API 契约

#### 端点

| 方法 | 路径 | 返回 | 说明 |
| --- | --- | --- | --- |
| GET | `/site` | `Partial<SiteConfig>` | 可选，覆盖环境变量；失败时前端静默回退 |
| GET | `/resume` | `Resume` | 简历 |
| GET | `/posts` | `PostSummary[]` | 文章列表（不含 html） |
| GET | `/posts/:slug` | `Post` | 文章详情，含 html；不存在返回 404 |

#### TypeScript 类型

```ts
// shared/site.ts
interface SiteConfig {
  siteName: string
  siteDescription: string
  footerText: string  // 支持 {year} 占位符
}

// src/data/types.ts
interface Resume {
  name: string
  title: string
  summary: string
  skills: string[]
  experience: Array<{ company: string; role: string; period: string; description: string }>
  projects: Array<{ name: string; description: string; link: string }>
  contacts: Record<string, string>
}

interface PostSummary {
  slug: string
  title: string
  date: string        // YYYY-MM-DD
  tags: string[]
  description: string
}

interface Post extends PostSummary {
  html: string        // 渲染后的 HTML
}
```

#### curl 示例

```bash
curl https://api.example.com/site
curl https://api.example.com/resume
curl https://api.example.com/posts
curl https://api.example.com/posts/hello-world
```

#### 响应示例

`GET /posts`：

```json
[
  {
    "slug": "hello-world",
    "title": "Hello World",
    "date": "2026-01-15",
    "tags": ["随笔", "工程"],
    "description": "第一篇文章"
  }
]
```

`GET /posts/hello-world`：

```json
{
  "slug": "hello-world",
  "title": "Hello World",
  "date": "2026-01-15",
  "tags": ["随笔", "工程"],
  "description": "第一篇文章",
  "html": "<p>这里是正文。</p>\n<h2 id=\"为什么要重写\">为什么要重写</h2>\n..."
}
```

#### 错误约定

- **404**：文章不存在（`/posts/:slug`），其他端点不应返回 404
- **500**：服务器错误，前端 `ErrorPage` 接管并展示错误详情
- **字段类型错误**：前端静默回退（如 `/site` 返回非字符串字段时忽略该字段）
- **CORS**：必须允许 `Access-Control-Allow-Origin: *` 或站点域名

#### Mock 服务器

本地验证 API 模式无需真实后端：

```bash
# 终端 1：启动 mock（返回 content.example 的数据）
npm run mock-api

# 终端 2：API 模式开发
VITE_DATA_SOURCE=api VITE_API_BASE_URL=http://localhost:3001 npm run dev
```

> Mock 服务器仅用于数据结构联调，代码高亮等富文本渲染以构建期为准。

## 内容创作

### 脚手架

新增文章无需手动创建文件和写 frontmatter：

```bash
npm run new
```

交互式提示：

```
标题：用 Java + WebFlux 重写 Lua 中间件
标签（逗号分隔）：Java, 响应式编程, 物联网
摘要：旧版 Lua 中间件绑定 Windows...
Slug（留空自动生成）：rewrite-lua-middleware
立即发布？(y/N)：n

✓ 已创建 content/posts/rewrite-lua-middleware.md
✓ 已登记标签映射：响应式编程 → reactive
✓ 草稿模式，发布时把 draft: true 改为 false
```

- 英文标题自动生成 slug，中文标题建议手动输入英文 slug
- 未登记的中文标签会提示输入映射，自动写入 `shared/tag-slugs.json`
- 文件冲突时自动追加 `-2`、`-3`

也可用 curl 下载简化版（功能子集，不自动登记标签映射）：

```bash
curl -fsSL https://raw.githubusercontent.com/lincanyitse/dx-folio/main/scripts/new-post.sh | bash
```

### 手动创建

在 `content/posts/` 下新建 `.md` 文件，文件名即 URL slug：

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

## 站点配置

站名、简介和页脚来自 `SiteConfig`，不写死在组件里。

| 字段 | 环境变量 | 默认值 |
| --- | --- | --- |
| `siteName` | `VITE_SITE_NAME` | `独阋 Folio` |
| `siteDescription` | `VITE_SITE_DESCRIPTION` | `个人简历与技术博客` |
| `footerText` | `VITE_FOOTER_TEXT` | `© {year} 独阋 Folio` |

`footerText` 里的 `{year}` 会替换成当前年份。空字符串视为未设置。

优先级：代码默认值 < 环境变量 < 远程接口。远程接口只在 `VITE_DATA_SOURCE=api` 时生效，`GET /site` 返回要覆盖的字段即可。

local 模式直接使用「默认值 + 环境变量」。api 模式在此基础上再合并 `/site`。根路由 loader 把结果交给布局、页头和各页面；构建脚本用同一套环境变量生成 RSS、404 和 OpenGraph 图。

构建期与运行时不一样。静态 HTML、RSS、OG 图、`404.html` 在构建时只能看到环境变量。api 模式下，远程配置在 hydration 之后更新页头和页脚，**配置在加载后生效**。这和现有 api 模式的内容切换一样，没有骨架屏或过渡动画。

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

**新增中文标签** — 标签会映射为 ASCII slug 作为 URL（中文目录在部分静态服务器上解析异常）。在 `shared/tag-slugs.json` 里补一条映射即可；未登记的中文标签会退化为稳定 hash。

> **Markdown 与 UnoCSS**：正文样式主要由 `src/markdown.css` 提供。若在 Markdown 里写 HTML 并带 UnoCSS 类（如 `<div class="bg-red-500">`），`uno.config.ts` 的 `content.filesystem: ['content/**/*.md']` 会提取并生成对应样式。注意 `markdown-it` 配置了 `html: false`，正文中的原始 HTML 标签会被转义而非渲染。

## SEO 与订阅

- **标题与描述** — 每个路由经 `<Head>` 注入唯一的 `<title>` 与 `meta[name=description]`。
- **JSON-LD** — 文章页输出 Schema.org `Article`（`headline` / `datePublished` / `description` / `author` / `mainEntityOfPage`）。
- **sitemap / robots** — 包含首页、博客列表、全部文章、标签页、关于页；草稿自动排除。
- **RSS 2.0** — `dist/feed.xml` 含 `content:encoded` 全文，每页 `<head>` 注入 `<link rel="alternate" type="application/rss+xml">`。
- **OpenGraph** — 构建期为每篇文章生成 1200×630 PNG（深色极简风格），输出 `og:image` 与 `twitter:card`；单张失败只记 warn，不阻断构建。
- **站点域名** — 通过 `VITE_SITE_URL` 配置，未配置时回退 `http://localhost:5173`。生成脚本用 Vite `loadEnv` 读取 `.env*`，shell 里的 `VITE_*` 覆盖文件中的值。RSS 标题和描述、404 标题、OG 图上的站名都来自站点配置。

## 部署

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

### 深链与 404

两个平台都默认把 `/blog/<slug>` 解析到 `dist/blog/<slug>/index.html`，**不需要 SPA fallback**。若添加 `/* → /index.html` 的重写，所有未知路径都会被当成首页渲染，反而破坏 404 语义。

未命中路由时平台会返回 `dist/404.html`（极简骨架，约 0.5 KB），客户端加载后渲染 404 页面。

### 内容与部署

仓库不含真实内容（`content/` 被忽略）。部署时有两种做法：

- 在构建环境中先准备 `content/`（例如私有子模块、CI 注入）；
- 或改用 `VITE_DATA_SOURCE=api` 从后端取数。

### 缓存策略

`/assets/*` 设置一年 immutable（文件名带哈希），`/og/*` 设置一天。HTML 不设长缓存，保证内容更新后能及时生效。

## Docker 部署

仓库提供多阶段构建的 `Dockerfile`：Node 构建静态产物 → nginx 托管，最终镜像约 94 MB。

```bash
# 构建（VITE_SITE_URL 必须在构建期注入，它会写进 sitemap / feed / og:image）
docker build -t duxi-folio:local \
  --build-arg VITE_SITE_URL=https://your-domain.com \
  --build-arg VITE_SITE_NAME='独阋 Folio' \
  --build-arg VITE_FOOTER_TEXT='© {year} 独阋 Folio' .

# 运行
docker run -d --name duxi-folio -p 8080:80 --restart unless-stopped duxi-folio:local
```

或用 compose：

```bash
VITE_SITE_URL=https://your-domain.com docker compose up -d
```

访问 <http://localhost:8080>。

### 关于内容

`.dockerignore` 默认排除 `content/`，构建时回退到 `content.example/`（脱敏示例）。要打包真实内容，注释掉 `.dockerignore` 里的 `content/` 再构建；构建日志会打印 `using provided content/` 或 `falling back to content.example/`，可据此确认。

### 关于镜像源

Dockerfile 的基础镜像可通过构建参数覆盖，便于在受限网络下改用加速地址：

```bash
docker build \
  --build-arg NODE_IMAGE=docker.1ms.run/library/node:22-alpine \
  --build-arg NGINX_IMAGE=nginx:alpine \
  --build-arg VITE_SITE_URL=https://your-domain.com \
  -t duxi-folio:local .
```

### nginx 行为

- `/blog/hello-world`（无尾斜杠）直接返回 200，不做 301 跳转（`try_files` 内部重写到 `index.html`）。
- 未命中路由返回 `404.html`，不做全站 SPA fallback。
- `/assets/*` 一年 immutable，`/og/*` 一天，HTML 与 sitemap/feed 不缓存。
- 已开启 gzip 与基础安全响应头。

## GitHub Actions

仓库带三条工作流：

### `ci.yml` — 每次 push / PR

1. `npm ci` → `npm run lint` → `npm run format:check` → `npm test` → `npm run type-check` → `npm run build`
2. 校验关键产物（`index.html`、`blog/`、`about/`、`tags/`、`404.html`、`sitemap.xml`、`robots.txt`、`feed.xml`）
3. 扫描个人敏感信息（`content/` 被忽略，仓库中任何位置出现手机号/邮箱都会让 CI 失败）
4. 上传 `dist` 为 artifact（保留 14 天）

**不构建镜像** —— 镜像构建与部署移至 `deploy.yml`，避免每次 push 消耗 Actions 分钟数。

### `deploy.yml` — 手动触发，部署到阿里云 ECS

`source_type` 选择 `zip` 或 `api`，详见上方「部署到阿里云 ECS」。

### `release.yml` — 打 tag 或手动触发

push `v*` 标签（或手动指定 tag）时：

1. 构建静态站点 → `duxi-folio-dist.tar.gz`
2. 构建并推送镜像（tag 与语义化版本）
3. 创建 GitHub Release，附带上述两个 tar 包

### 使用 Release 产物

```bash
# 静态站点
tar -xzf duxi-folio-dist.tar.gz -C public_html

# Docker 镜像
docker load -i duxi-folio-image.tar.gz
docker run -d -p 8080:80 ghcr.io/<owner>/<repo>:<tag>
```

> **CI 构建的是示例内容**。仓库不含 `content/`，工作流会回退到 `content.example/`。要发布真实内容，请本地构建镜像（见上一节），或把内容接入 CI（私有子模块 / Secrets 注入）。

## 部署到阿里云 ECS

`deploy.yml` 手动触发，构建静态站点 → 打成 runtime 镜像 → 推送到阿里云 ACR。ECS 拉取运行。

### 两种内容来源

| `source_type` | 内容从哪来 | 适用场景 |
| --- | --- | --- |
| `zip` | GitHub Secret `CONTENT_ZIP_BASE64` 注入 | 内容在本地，仓库保持公开 |
| `api` | 构建期从 `VITE_REMOTE_CONTENT_URL` 拉取 | 已有 Java 后端提供内容 |

### 1. 准备内容包（仅 zip 模式）

```bash
npm run pack-content
```

输出 `content.tar.gz` 与 `content.tar.gz.b64`，终端会打印后续步骤。

> 用 tar.gz 而非 zip：Windows 默认没有 `zip` 命令，`tar` 在 Git Bash / WSL / Linux / macOS 都可用。

**限制**：GitHub Secret 上限 48KB，Base64 会膨胀约 33%，内容需小于约 36KB。超出时改用 `api` 模式。

### 2. 配置 GitHub Secrets

| Secret | 必需 | 说明 |
| --- | --- | --- |
| `ALIYUN_ACR_REGISTRY` | 是 | 如 `registry.cn-hangzhou.aliyuncs.com`（不带 `https://`） |
| `ALIYUN_ACR_NAMESPACE` | 是 | ACR 命名空间 |
| `ALIYUN_ACR_USERNAME` | 是 | ACR 用户名 |
| `ALIYUN_ACR_PASSWORD` | 是 | ACR 密码 |
| `CONTENT_ZIP_BASE64` | zip 模式 | `npm run pack-content` 的 Base64 输出 |
| `VITE_REMOTE_CONTENT_URL` | api 模式 | 后端地址，需提供 `/resume` 与 `/raw-posts` |

> api 模式的后端地址也可在触发工作流时用 `remote_content_url` 输入临时覆盖，不必改 Secret。

可选 Repository Variables：`VITE_SITE_URL`、`VITE_SITE_NAME`、`VITE_SITE_DESCRIPTION`、`VITE_FOOTER_TEXT`。

> 要推送到第二个私有 ACR 仓库时，另建一组 `ALIYUN_ACR_PRIVATE_*` Secret，并在触发时用 `acr_registry` / `acr_namespace` 输入覆盖。

### 3. 触发部署

Actions → **Deploy to Aliyun ECS** → Run workflow：

| 输入 | 说明 |
| --- | --- |
| `source_type` | `zip` 或 `api` |
| `image_name` | 镜像名，默认 `duxi-folio` |
| `acr_registry` | 留空用 Secret `ALIYUN_ACR_REGISTRY` |
| `acr_namespace` | 留空用 Secret `ALIYUN_ACR_NAMESPACE` |
| `remote_content_url` | `api` 模式的后端地址；留空用 Secret `VITE_REMOTE_CONTENT_URL` |

> `source_type=api` 时若两处都没配后端地址，工作流会直接失败并提示，不会静默用示例内容构建。

**`source_type=api` 时后端地址的两种来源**：触发时填 `remote_content_url`，或预先在 Secrets 里配 `VITE_REMOTE_CONTENT_URL`。前者优先，适合临时切换环境。

### 4. 在 ECS 上运行

```bash
# 私有 ACR 需先登录
docker login registry.cn-hangzhou.aliyuncs.com

docker pull registry.cn-hangzhou.aliyuncs.com/<namespace>/duxi-folio:latest
docker run -d --name duxi-folio -p 80:80 --restart unless-stopped \
  registry.cn-hangzhou.aliyuncs.com/<namespace>/duxi-folio:latest
```

### 5. 自动更新（Watchtower）

```bash
docker run -d --name watchtower \
  -v /var/run/docker.sock:/var/run/docker.sock \
  --restart unless-stopped \
  containrrr/watchtower --interval 300 duxi-folio
```

Watchtower 每 5 分钟检查一次镜像更新，有新 `latest` 时自动重启容器。

### 运行时镜像

`Dockerfile.runtime` 不做构建，只把 `dist` 拷进 nginx。CI 中先用极简上下文（仅 `dist` + `nginx.conf`，约 700KB）传给 Docker，避免上传整个仓库。

## 上线检查清单

- [ ] 设置真实域名：`.env.production` 或托管平台环境变量中写入 `VITE_SITE_URL=https://<真实域名>`
- [ ] 确认 `VITE_DATA_SOURCE`（`local` / `api`）；若为 `api`，同时设置 `VITE_API_BASE_URL`
- [ ] `npm run build` 后检查 `dist/sitemap.xml`、`dist/robots.txt`、`dist/feed.xml` 中的 URL 均为真实域名
- [ ] 确认 `dist/404.html` 存在，且托管平台已配置 404 回退
- [ ] 在 [Rich Results Test](https://search.google.com/test/rich-results) 验证文章页 JSON-LD
- [ ] 把 `sitemap.xml` 提交到 Google Search Console / Bing Webmaster
- [ ] 本地用 `npm run preview` 过一遍所有路由（含 404、标签页、暗色模式）

## 路线图

- [x] `ContentSource` 接口 + `localSource`
- [x] 路由与页面组件
- [x] 构建期内容管线（`virtual:content`）
- [x] 接入 `vite-react-ssg`，预渲染所有路由
- [x] sitemap / robots / JSON-LD
- [x] `apiSource` 实现 + 错误边界
- [x] Shiki 代码高亮（双主题）
- [x] RSS 2.0（含全文）
- [x] 极简 404 页
- [x] 标签页
- [x] OpenGraph 分享图自动生成
- [x] 文章目录（TOC）与上一篇/下一篇
- [x] 暗黑模式
- [ ] 文章分页
- [ ] TOC 滚动高亮（scrollspy）
- [ ] 三态主题（跟随系统 / 亮 / 暗）

## 已知限制

- `dev` 走客户端渲染（CSR）；SSG 只作用于 `build`。这是为了保留简单的 HMR。
- 部分托管平台需要额外配置才能对深层路径返回 `404.html`；未配置时可能回退到根 `index.html`。
- `VITE_DATA_SOURCE=api` 时，静态 HTML 仍是构建期的本地内容；接口数据在 hydration 后接管，因此首屏可能与最终内容不同。站点配置同样如此：页头和页脚先显示环境变量（或默认值），`GET /site` 成功后再更新。接口失败时保持构建期的值，不会变成错误页。
- 动态路由依赖 `getStaticPaths`，新增文章或标签后需重新构建才会生成对应静态页。

## License

代码以 [MIT](./LICENSE) 协议开源；`content/` 下的简历与文章内容版权归作者所有，未经许可请勿转载。
