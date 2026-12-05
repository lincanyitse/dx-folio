import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import { generateOgImages } from './og.mjs'

const ROOT = process.cwd()
const DIST = join(ROOT, 'dist')
const CONTENT = join(ROOT, 'content')
const POSTS = join(CONTENT, 'posts')
const TAG_SLUGS_FILE = join(ROOT, 'shared', 'tag-slugs.json')

const FALLBACK_SITE_URL = 'http://localhost:5173'

// RSS 全文用纯 markdown-it 渲染，不接 Shiki：阅读器会剥离样式，高亮没有意义。
const md = new MarkdownIt({ html: false, linkify: true, typographer: true })

const TAG_SLUGS = JSON.parse(await readFile(TAG_SLUGS_FILE, 'utf-8'))

/** 与 src/data/tagSlug.ts 保持一致 */
function tagSlug(tag) {
  if (TAG_SLUGS[tag]) return TAG_SLUGS[tag]
  if (/^[\w.-]+$/.test(tag)) return tag.toLowerCase()

  const ascii = tag
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  if (!ascii) {
    let hash = 0
    for (let i = 0; i < tag.length; i++) hash = (hash * 31 + tag.charCodeAt(i)) >>> 0
    return `tag-${hash.toString(36)}`
  }
  return ascii
}

async function readEnvVar(name) {
  if (process.env[name]) return process.env[name]

  for (const file of ['.env.local', '.env.production', '.env']) {
    try {
      const raw = await readFile(join(ROOT, file), 'utf-8')
      for (const line of raw.split(/\r?\n/)) {
        const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
        if (match && match[1] === name) {
          return match[2].replace(/^["']|["']$/g, '').trim()
        }
      }
    } catch {
      // 文件不存在，继续找下一个
    }
  }
  return undefined
}

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function toIsoDate(value) {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(String(value))
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString().slice(0, 10)
}

async function readPosts() {
  const files = (await readdir(POSTS)).filter((file) => file.endsWith('.md'))
  const posts = []

  for (const file of files) {
    const raw = await readFile(join(POSTS, file), 'utf-8')
    const { data, content } = matter(raw)
    if (data.draft === true) continue
    const slug = file.replace(/\.md$/, '')
    posts.push({
      slug,
      date: toIsoDate(data.date),
      title: data.title ?? slug,
      description: data.description ?? '',
      tags: Array.isArray(data.tags) ? data.tags : [],
      html: md.render(content),
    })
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date))
}

function collectTagSlugs(posts) {
  const counts = new Map()
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, slug: tagSlug(tag), count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

function buildSitemap(siteUrl, posts) {
  const tags = collectTagSlugs(posts)
  const urls = [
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

function buildRobots(siteUrl) {
  return `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`
}

/** CDATA 中出现 ]]> 会提前闭合，拆成两段 CDATA 拼回等价的文本。 */
function cdata(value) {
  return `<![CDATA[${String(value).replace(/]]>/g, ']]]]><![CDATA[>')}]]>`
}

function toRfc822(isoDate) {
  if (!isoDate) return ''
  const date = new Date(`${isoDate}T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? '' : date.toUTCString()
}

function buildFeed(siteUrl, posts) {
  const latest = posts[0]?.date
  const lastBuild = toRfc822(latest) || new Date().toUTCString()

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
    <title>独阋 Folio</title>
    <link>${escapeXml(siteUrl)}/</link>
    <description>个人简历与技术博客</description>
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
async function build404(htmlEntry) {
  const indexHtml = await readFile(htmlEntry, 'utf-8')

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
    <title>404 · 独阋 Folio</title>
    <script>
      ;(function () {
        try {
          var saved = localStorage.getItem('theme')
          var dark = saved
            ? saved === 'dark'
            : window.matchMedia('(prefers-color-scheme: dark)').matches
          if (dark) document.documentElement.classList.add('dark')
        } catch (e) {}
      })()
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

async function main() {
  const rawSiteUrl = await readEnvVar('VITE_SITE_URL')
  const siteUrl = (rawSiteUrl || FALLBACK_SITE_URL).replace(/\/+$/, '')

  const posts = await readPosts()

  await writeFile(join(DIST, 'sitemap.xml'), buildSitemap(siteUrl, posts), 'utf-8')
  await writeFile(join(DIST, 'robots.txt'), buildRobots(siteUrl), 'utf-8')
  await writeFile(join(DIST, 'feed.xml'), buildFeed(siteUrl, posts), 'utf-8')
  await writeFile(join(DIST, '404.html'), await build404(join(DIST, 'index.html')), 'utf-8')

  console.log(
    `[static-files] sitemap.xml, robots.txt, feed.xml, 404.html generated (site: ${siteUrl}, posts: ${posts.length})`,
  )

  try {
    await generateOgImages({
      posts,
      siteName: '独阋 Folio',
      siteUrl,
      outDir: DIST,
    })
  } catch (error) {
    console.warn(
      '[og] 生成过程异常，跳过：',
      error instanceof Error ? error.message : String(error),
    )
  }
}

main().catch((error) => {
  console.error('[static-files] failed:', error)
  process.exit(1)
})
