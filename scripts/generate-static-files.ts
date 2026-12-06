import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import { loadEnv } from 'vite'
import { normalizeFrontmatter } from '../shared/frontmatter.ts'
import { normalizeSiteUrl, resolveSiteConfig } from '../shared/site.ts'
import { collectTags } from '../shared/tag.ts'
import { THEME_BOOT_SCRIPT } from '../shared/theme-boot.ts'
import { generateOgImages } from './og.ts'

const ROOT = process.cwd()
const DIST = join(ROOT, 'dist')
const CONTENT = join(ROOT, 'content')
const POSTS = join(CONTENT, 'posts')

// RSS 全文用纯 markdown-it 渲染，不接 Shiki：阅读器会剥离样式，高亮没有意义。
const md = new MarkdownIt({ html: false, linkify: true, typographer: true })

interface FeedPost {
  slug: string
  date: string
  title: string
  description: string
  tags: string[]
  html: string
}

interface SitemapUrl {
  loc: string
  lastmod?: string
  changefreq?: string
  priority?: string
}

/** shell 环境变量优先，其次是 Vite 按 production 模式加载的 .env 文件。 */
function readBuildEnv(): Record<string, string> {
  const fromFiles = loadEnv('production', ROOT, '')
  const merged: Record<string, string> = { ...fromFiles }
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith('VITE_') && value !== undefined) merged[key] = value
  }
  return merged
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

async function readPosts(): Promise<FeedPost[]> {
  // 与 vite-plugin-content 保持一致：remote 模式下从后端拉原始 Markdown，保证 sitemap/feed 与页面一致
  if ((process.env.VITE_CONTENT_SOURCE ?? 'local') === 'remote') {
    const baseUrl = process.env.VITE_REMOTE_CONTENT_URL
    if (!baseUrl) {
      throw new Error(
        '[static-files] VITE_CONTENT_SOURCE=remote 时必须设置 VITE_REMOTE_CONTENT_URL',
      )
    }
    const base = baseUrl.replace(/\/+$/, '')
    const res = await fetch(`${base}/raw-posts`)
    if (!res.ok) {
      throw new Error(`[static-files] 拉取 ${base}/raw-posts 失败：${res.status} ${res.statusText}`)
    }
    const rawPosts = (await res.json()) as { slug: string; rawMarkdown: string }[]
    if (!Array.isArray(rawPosts)) {
      throw new Error('[static-files] /raw-posts 返回值不是数组')
    }
    return toFeedPosts(rawPosts.map(({ slug, rawMarkdown }) => ({ slug, raw: rawMarkdown })))
  }

  const files = (await readdir(POSTS)).filter((file) => file.endsWith('.md'))
  const sources = await Promise.all(
    files.map(async (file) => ({
      slug: file.replace(/\.md$/, ''),
      raw: await readFile(join(POSTS, file), 'utf-8'),
    })),
  )
  return toFeedPosts(sources)
}

function toFeedPosts(sources: { slug: string; raw: string }[]): FeedPost[] {
  const posts = sources.map(({ slug, raw }) => {
    const { data, content } = matter(raw)
    const frontmatter = normalizeFrontmatter(data as Record<string, unknown>, slug)
    if (frontmatter.draft) return null
    return {
      slug,
      date: frontmatter.date,
      title: frontmatter.title,
      description: frontmatter.description,
      tags: frontmatter.tags,
      html: md.render(content),
    }
  })

  return posts
    .filter((post): post is FeedPost => post !== null)
    .sort((a, b) => b.date.localeCompare(a.date))
}

function buildSitemap(siteUrl: string, posts: FeedPost[]): string {
  const tags = collectTags(posts)
  const urls: SitemapUrl[] = [
    { loc: `${siteUrl}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${siteUrl}/blog`, changefreq: 'weekly', priority: '0.8' },
    ...posts.map((post) => ({
      loc: `${siteUrl}/blog/${post.slug}`,
      lastmod: post.date,
      changefreq: 'monthly',
      priority: '0.7',
    })),
    { loc: `${siteUrl}/tags`, changefreq: 'weekly', priority: '0.6' },
    ...tags.map(({ slug }) => ({
      loc: `${siteUrl}/tags/${slug}`,
      changefreq: 'weekly',
      priority: '0.5',
    })),
    { loc: `${siteUrl}/about`, changefreq: 'monthly', priority: '0.5' },
  ]

  const entries = urls
    .map(({ loc, lastmod, changefreq, priority }) => {
      const parts = [`    <loc>${escapeXml(loc)}</loc>`]
      if (lastmod) parts.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`)
      if (changefreq) parts.push(`    <changefreq>${changefreq}</changefreq>`)
      if (priority) parts.push(`    <priority>${priority}</priority>`)
      return `  <url>\n${parts.join('\n')}\n  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`
}

function buildRobots(siteUrl: string): string {
  return `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`
}

/** CDATA 中出现 ]]> 会提前闭合，拆成两段 CDATA 拼回等价的文本。 */
function cdata(value: string): string {
  return `<![CDATA[${value.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`
}

function toRfc822(isoDate: string): string {
  if (!isoDate) return ''
  const date = new Date(`${isoDate}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? '' : date.toUTCString()
}

function buildFeed(
  siteUrl: string,
  posts: FeedPost[],
  siteName: string,
  siteDescription: string,
): string {
  const latest = posts[0]?.date
  const lastBuild = toRfc822(latest ?? '') || new Date().toUTCString()

  const items = posts
    .map((post) => {
      const link = `${siteUrl}/blog/${post.slug}`
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${toRfc822(post.date)}</pubDate>
      <description>${cdata(post.description)}</description>
      <content:encoded>${cdata(post.html)}</content:encoded>
    </item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${escapeXml(siteUrl)}/</link>
    <description>${escapeXml(siteDescription)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${escapeXml(siteUrl)}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`
}

/**
 * 极简 404：只保留 html 骨架 + 资源引用，不含预渲染内容与 loaderData。
 * 资源路径从构建好的 index.html 提取，哈希自动跟随构建结果。
 */
async function build404(htmlEntry: string, siteName: string): Promise<string> {
  const indexHtml = await readFile(htmlEntry, 'utf-8')
  const sourceHtml = await readFile(join(ROOT, 'index.html'), 'utf-8')
  if (!sourceHtml.includes(THEME_BOOT_SCRIPT)) {
    throw new Error('index.html 的主题初始化脚本与 shared/theme-boot.ts 不一致，请同步两边。')
  }

  const scripts =
    indexHtml.match(/<script[^>]*type="module"[^>]*src="[^"]*"[^>]*><\/script>/g) ?? []
  const stylesheets = indexHtml.match(/<link[^>]*rel="stylesheet"[^>]*>/g) ?? []
  const hashMatch = indexHtml.match(/__VITE_REACT_SSG_HASH__\s*=\s*'([^']+)'/)

  const hashScript = hashMatch
    ? `    <script>window.__VITE_REACT_SSG_HASH__ = '${hashMatch[1]}'</script>\n`
    : ''

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>404 · ${escapeXml(siteName)}</title>
    <script>
      ${THEME_BOOT_SCRIPT}
    </script>
    <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#0f0f10" media="(prefers-color-scheme: dark)" />
${stylesheets.map((tag) => `    ${tag.trim()}`).join('\n')}
  </head>
  <body>
    <div id="root"></div>
${scripts.map((tag) => `    ${tag.trim()}`).join('\n')}
${hashScript}  </body>
</html>
`
}

async function main(): Promise<void> {
  const env = readBuildEnv()
  const siteUrl = normalizeSiteUrl(env.VITE_SITE_URL)
  const site = resolveSiteConfig(env)

  const posts = await readPosts()

  const ogTask = generateOgImages({
    posts,
    siteName: site.siteName,
    siteUrl,
    outDir: DIST,
  }).catch((error: unknown) => {
    console.warn(
      '[og] 生成过程异常，跳过：',
      error instanceof Error ? error.message : String(error),
    )
  })

  await Promise.all([
    writeFile(join(DIST, 'sitemap.xml'), buildSitemap(siteUrl, posts), 'utf-8'),
    writeFile(join(DIST, 'robots.txt'), buildRobots(siteUrl), 'utf-8'),
    writeFile(
      join(DIST, 'feed.xml'),
      buildFeed(siteUrl, posts, site.siteName, site.siteDescription),
      'utf-8',
    ),
    build404(join(DIST, 'index.html'), site.siteName).then((html) =>
      writeFile(join(DIST, '404.html'), html, 'utf-8'),
    ),
  ])

  console.log(
    `[static-files] sitemap.xml, robots.txt, feed.xml, 404.html generated (site: ${siteUrl}, posts: ${posts.length})`,
  )

  await ogTask
}

main().catch((error: unknown) => {
  console.error('[static-files] failed:', error)
  process.exit(1)
})
