import { copyFile, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import matter from 'gray-matter'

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
    posts.push({
      slug: file.replace(/\.md$/, ''),
      date: toIsoDate(data.date),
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

async function main() {
  const rawSiteUrl = await readEnvVar('VITE_SITE_URL')
  const siteUrl = (rawSiteUrl || FALLBACK_SITE_URL).replace(/\/+$/, '')

  const posts = await readPosts()

  await writeFile(join(DIST, 'sitemap.xml'), buildSitemap(siteUrl, posts), 'utf-8')
  await writeFile(join(DIST, 'robots.txt'), buildRobots(siteUrl), 'utf-8')
  await copyFile(join(DIST, 'index.html'), join(DIST, '404.html'))

  console.log(`[static-files] sitemap.xml, robots.txt, 404.html generated (site: ${siteUrl}, posts: ${posts.length})`)
}

main().catch((error) => {
  console.error('[static-files] failed:', error)
  process.exit(1)
})
