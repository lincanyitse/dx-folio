import { createServer } from 'node:http'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import { normalizeFrontmatter } from '../shared/frontmatter.ts'
import { DEFAULT_SITE_CONFIG } from '../shared/site.ts'

const ROOT = process.cwd()
const EXAMPLE = join(ROOT, 'content.example')
const POSTS = join(EXAMPLE, 'posts')
const PORT = Number(process.env.PORT) || 3001

const md = new MarkdownIt({ html: false, linkify: true, typographer: true })

interface Post {
  slug: string
  title: string
  date: string
  tags: string[]
  description: string
  html: string
}

async function readPosts(): Promise<Post[]> {
  const files = (await readdir(POSTS)).filter((f) => f.endsWith('.md'))
  const posts = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(join(POSTS, file), 'utf-8')
      const { data, content } = matter(raw)
      const slug = file.replace(/\.md$/, '')
      const fm = normalizeFrontmatter(data as Record<string, unknown>, slug)
      if (fm.draft) return null
      return {
        slug,
        title: fm.title,
        date: fm.date,
        tags: fm.tags,
        description: fm.description,
        html: md.render(content),
      }
    }),
  )
  return posts.filter((p): p is Post => p !== null).sort((a, b) => b.date.localeCompare(a.date))
}

function toSummary(post: Post): Omit<Post, 'html'> {
  const { html: _html, ...summary } = post
  return summary
}

/**
 * 供 vite-plugin-content 的 remote 模式使用：返回原始 Markdown 全文（含 frontmatter），
 * 由构建期自行解析渲染。与 /posts（已渲染 html）语义不同。
 */
async function readRawPosts(): Promise<{ slug: string; rawMarkdown: string }[]> {
  const files = (await readdir(POSTS)).filter((f) => f.endsWith('.md'))
  return Promise.all(
    files.map(async (file) => ({
      slug: file.replace(/\.md$/, ''),
      rawMarkdown: await readFile(join(POSTS, file), 'utf-8'),
    })),
  )
}

function json(res: import('node:http').ServerResponse, status: number, data: unknown): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  })
  res.end(JSON.stringify(data))
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`)
  const path = url.pathname

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    res.end()
    return
  }

  if (path === '/site') {
    json(res, 200, DEFAULT_SITE_CONFIG)
    return
  }

  if (path === '/resume') {
    const raw = await readFile(join(EXAMPLE, 'resume.json'), 'utf-8')
    json(res, 200, JSON.parse(raw))
    return
  }

  if (path === '/posts') {
    const posts = await readPosts()
    json(res, 200, posts.map(toSummary))
    return
  }

  if (path === '/raw-posts') {
    json(res, 200, await readRawPosts())
    return
  }

  const postMatch = path.match(/^\/posts\/(.+)$/)
  if (postMatch) {
    const slug = decodeURIComponent(postMatch[1])
    const posts = await readPosts()
    const post = posts.find((p) => p.slug === slug)
    if (!post) {
      json(res, 404, { error: 'not found' })
      return
    }
    json(res, 200, post)
    return
  }

  json(res, 404, { error: 'not found' })
})

server.listen(PORT, () => {
  console.log(`[mock-api] listening on http://localhost:${PORT}`)
  console.log('  GET /site')
  console.log('  GET /resume')
  console.log('  GET /posts')
  console.log('  GET /raw-posts')
  console.log('  GET /posts/:slug')
})
