---
title: Hello World
date: 2026-01-15
tags:
  - 随笔
  - 工程
description: 第一篇文章，聊聊这个站点为什么要重写，以及接下来的技术路线。
draft: false
---

这里是 dx-folio 的第一篇文章。

## 为什么要重写

原来的站点是用模板拼出来的，改一个布局要翻半天 HTML。这次干脆自己写一套骨架：

- 内容与渲染分离，Markdown 与 JSON 放在 `content/`
- 页面组件只通过 `dataSource` 取数据
- 未来接入后端时只需要实现 `apiSource`

## 代码示例

```ts
interface ContentSource {
  getResume(): Promise<Resume>
  getPosts(): Promise<PostSummary[]>
  getPostBySlug(slug: string): Promise<Post | null>
}
```

接口定下来之后，本地模式和 API 模式就能共用同一套页面代码。

## 接下来

1. 接入 SSG，做真正的静态化
2. 生成 sitemap 与 RSS
3. 给文章补上 JSON-LD 结构化数据
