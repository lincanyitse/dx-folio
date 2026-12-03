# dx-folio

个人简历 + 技术博客站点，SEO 友好。内容与页面解耦，支持后续通过环境变量在本地内容与后端接口之间切换数据来源。

## 技术栈

- Vite
- React 18.3 + TypeScript
- React Router (`react-router-dom` v6)
- gray-matter + markdown-it
- UnoCSS (`presetUno` + `presetAttributify` + `transformerDirectives`)
- `import.meta.glob` 读取本地 Markdown
- vite-react-ssg（仅安装预留，尚未接入）

## 目录结构

```text
dx-folio/
├── content/
│   ├── resume.json
│   └── posts/
│       ├── hello-world.md
│       └── draft-example.md
├── src/
│   ├── components/
│   │   ├── Layout.tsx
│   │   └── SeoHead.tsx
│   ├── data/
│   │   ├── apiSource.ts
│   │   ├── index.ts
│   │   ├── localSource.ts
│   │   └── types.ts
│   ├── pages/
│   │   ├── AboutPage.tsx
│   │   ├── BlogListPage.tsx
│   │   ├── BlogPostPage.tsx
│   │   ├── HomePage.tsx
│   │   └── NotFoundPage.tsx
│   ├── router/
│   │   └── index.tsx
│   ├── App.tsx
│   ├── env.d.ts
│   └── main.tsx
├── .env.example
├── .env.development
├── index.html
├── package.json
├── tsconfig.json
├── uno.config.ts
├── vite.config.ts
└── README.md
```

## npm scripts

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 类型检查 + 生产构建 |
| `npm run preview` | 预览构建产物 |
| `npm run type-check` | `tsc --noEmit` 类型检查 |
| `npm run lint` | oxlint 静态检查 |

## 数据源切换

数据访问统一通过 `src/data/index.ts` 导出的 `dataSource`，页面组件只依赖 `ContentSource` 接口。

- `VITE_DATA_SOURCE=local`（默认）：读取 `content/` 下的本地文件。
- `VITE_DATA_SOURCE=api`：使用 `apiSource`，当前所有方法均为占位，会抛出 `apiSource not implemented in initial commit`。

> 数据源在构建期通过 `import.meta.env` 注入，切换后需**重新构建**（或重启 dev server）才生效。

复制 `.env.example` 为 `.env.local` 并按需修改即可。

## 当前 commit 范围

- Vite + React + TS 骨架；
- `ContentSource` 接口与 `localSource` 实现；
- 路由：首页 / 博客列表 / 文章详情 / 关于 / 404；
- SeoHead 组件（`document.title` 与 `meta[name=description]`）；
- UnoCSS 全局配置；
- 示例简历与两篇 Markdown（含一篇 draft 用于验证过滤）。

## TODO

- [ ] 接入 `vite-react-ssg`，输出静态 HTML
- [ ] 生成 sitemap 与 robots
- [ ] 文章页补充 JSON-LD 结构化数据
- [ ] 实现 `apiSource`（`fetch(VITE_API_BASE_URL)`）
- [ ] 为 Markdown 正文中可能使用的 UnoCSS 类补充 safelist
