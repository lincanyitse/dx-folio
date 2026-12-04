import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import matter from 'gray-matter'
import { generateOgImages } from './og.mjs'

const ROOT = process.cwd()
const DIST = join(ROOT, 'dist')
const CONTENT = join(ROOT, 'content')
const POSTS = join(CONTENT, 'posts')

const FALLBACK_SITE_URL = 'http://localhost:5173'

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
    const { data } = matter(raw)
    if (data.draft === true) continue
    const slug = file.replace(/\.md$/, '')
    posts.push({
      slug,
      date: toIsoDate(data.date),
      title: data.title ?? slug,
      description: data.description ?? '',
    })
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date))
}

function buildSitemap(siteUrl, posts) {
  const urls = [
    { loc: `${siteUrl}/`, changefreq: 'weekly', priority: '1.0' },
    { loc: `${siteUrl}/blog`, changefreq: 'weekly', priority: '0.8' },
    ...posts.map((post) => ({
      loc: `${siteUrl}/blog/${post.slug}`,
      lastmod: post.date,
      changefreq: 'monthly',
      priority: '0.7',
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
    </item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>dx-folio</title>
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

  const scripts = indexHtml.match(/<script[^>]*type="module"[^>]*src="[^"]*"[^>]*><\/script>/g) ?? []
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
    <title>404 · dx-folio</title>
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

  console.log(`[static-files] sitemap.xml, robots.txt, feed.xml, 404.html generated (site: ${siteUrl}, posts: ${posts.length})`)

  try {
    await generateOgImages({
      posts,
      siteName: 'dx-folio',
      siteUrl,
      outDir: DIST,
    })
  } catch (error) {
    console.warn('[og] 生成过程异常，跳过：', error instanceof Error ? error.message : String(error))
  }
}

main().catch((error) => {
  console.error('[static-files] failed:', error)
  process.exit(1)
})
