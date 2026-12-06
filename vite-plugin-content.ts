import { readdir, readFile } from 'node:fs/promises'
import { isAbsolute, join, relative, resolve } from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import anchor from 'markdown-it-anchor'
import { createHighlighter, type Highlighter } from 'shiki'
import type { ModuleNode, Plugin, ViteDevServer } from 'vite'
import { normalizeFrontmatter } from './shared/frontmatter.ts'
import type { Post, Resume } from './src/data/types'

const VIRTUAL_ID = 'virtual:content'
const RESOLVED_ID = '\0' + VIRTUAL_ID

const SHIKI_THEME_LIGHT = 'vitesse-light'
const SHIKI_THEME_DARK = 'vitesse-dark'
const SHIKI_LANGS = [
  'ts',
  'js',
  'tsx',
  'jsx',
  'vue',
  'css',
  'html',
  'json',
  'bash',
  'shell',
  'markdown',
  'yaml',
  'diff',
  'text',
  'java',
  'python',
  'go',
  'rust',
  'sql',
  'toml',
]

let highlighter: Highlighter | null = null

/**
 * 标题锚点保留中文：锚点只用于页内跳转，不进 sitemap，
 * 可读性比 ASCII hash 更好；浏览器会自动编码 location.hash。
 */
function slugifyHeading(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function createMd(): InstanceType<typeof MarkdownIt> {
  const instance = new MarkdownIt({
    html: false,
    linkify: true,
    typographer: true,
    highlight(code, lang) {
      if (!highlighter) return ''
      if (!code.trim()) return ''

      const language = lang && highlighter.getLoadedLanguages().includes(lang) ? lang : 'text'
      return highlighter.codeToHtml(code, {
        lang: language,
        // 双主题：亮色内联输出，暗色以 --shiki-dark* 变量输出，由 CSS 切换
        themes: { light: SHIKI_THEME_LIGHT, dark: SHIKI_THEME_DARK },
      })
    },
  })

  instance.use(anchor, {
    level: 2,
    slugify: slugifyHeading,
  })

  return instance
}

const md = createMd()

interface ParsedPost extends Post {
  draft: boolean
}

function slugFromFile(file: string): string {
  return file.replace(/\.md$/, '')
}

function parsePost(file: string, raw: string): ParsedPost {
  const { data, content } = matter(raw)
  const slug = slugFromFile(file)
  const frontmatter = normalizeFrontmatter(data as Record<string, unknown>, slug)

  return {
    slug,
    title: frontmatter.title,
    date: frontmatter.date,
    tags: frontmatter.tags,
    description: frontmatter.description,
    html: md.render(content),
    draft: frontmatter.draft,
  }
}

async function ensureHighlighter(): Promise<void> {
  if (highlighter) return
  highlighter = await createHighlighter({
    themes: [SHIKI_THEME_LIGHT, SHIKI_THEME_DARK],
    langs: SHIKI_LANGS,
  })
}

async function readContent(root: string): Promise<{ resume: Resume; posts: Post[] }> {
  const contentDir = join(root, 'content')
  const postsDir = join(contentDir, 'posts')

  let resumeRaw: string
  try {
    resumeRaw = await readFile(join(contentDir, 'resume.json'), 'utf-8')
  } catch {
    throw new Error(
      `未找到 ${join(contentDir, 'resume.json')}。\n` +
        `仓库只包含脱敏示例，请先执行：cp -r content.example content，再填入你自己的内容。`,
    )
  }

  await ensureHighlighter()

  const resume = JSON.parse(resumeRaw) as Resume

  const files = (await readdir(postsDir)).filter((file) => file.endsWith('.md'))
  const parsed = await Promise.all(
    files.map(async (file) => parsePost(file, await readFile(join(postsDir, file), 'utf-8'))),
  )

  const posts: Post[] = parsed
    .filter((post) => !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(({ draft: _draft, ...post }) => post)

  return { resume, posts }
}

function toModuleSource(data: { resume: Resume; posts: Post[] }): string {
  return [
    `export const resume = ${JSON.stringify(data.resume)}`,
    `export const posts = ${JSON.stringify(data.posts)}`,
  ].join('\n')
}

/** 后端 /raw-posts 返回的每项：slug 与原始 Markdown 全文（含 frontmatter）。 */
interface RemotePost {
  slug: string
  rawMarkdown: string
}

/**
 * 从远程后端拉取内容并在构建期渲染。
 * 任何一步失败都必须抛错阻断构建 —— 静默回退会产出空站点。
 */
async function readRemoteContent(baseUrl: string): Promise<{ resume: Resume; posts: Post[] }> {
  const base = baseUrl.replace(/\/+$/, '')

  const [resumeRes, postsRes] = await Promise.all([
    fetch(`${base}/resume`),
    fetch(`${base}/raw-posts`),
  ])

  if (!resumeRes.ok) {
    throw new Error(
      `[content] 拉取 ${base}/resume 失败：${resumeRes.status} ${resumeRes.statusText}`,
    )
  }
  if (!postsRes.ok) {
    throw new Error(
      `[content] 拉取 ${base}/raw-posts 失败：${postsRes.status} ${postsRes.statusText}`,
    )
  }

  const resume = (await resumeRes.json()) as Resume
  const rawPosts = (await postsRes.json()) as RemotePost[]

  if (!Array.isArray(rawPosts)) {
    throw new Error('[content] /raw-posts 返回值不是数组')
  }

  await ensureHighlighter()

  const parsed = rawPosts.map(({ slug, rawMarkdown }) => {
    if (!slug || typeof rawMarkdown !== 'string') {
      throw new Error(`[content] /raw-posts 中存在无效条目：${JSON.stringify(slug)}`)
    }
    // 复用 parsePost：传入 "<slug>.md" 让其按现有逻辑提取 slug 并渲染
    return parsePost(`${slug}.md`, rawMarkdown)
  })

  const posts: Post[] = parsed
    .filter((post) => !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(({ draft: _draft, ...post }) => post)

  if (posts.length === 0 && rawPosts.length > 0) {
    console.warn('[content] 远程内容全部为草稿，站点将没有文章')
  }

  return { resume, posts }
}

export default function contentPlugin(): Plugin {
  let root = process.cwd()
  let cached: string | null = null

  async function getModuleSource(): Promise<string> {
    if (cached) return cached

    // VITE_CONTENT_SOURCE=remote 时构建期从后端拉取，用于 CI 不含真实 content/ 的场景。
    // 未设置或为 local 时读本地文件系统（npm run dev 默认走这条）。
    const source = process.env.VITE_CONTENT_SOURCE ?? 'local'

    if (source === 'remote') {
      const baseUrl = process.env.VITE_REMOTE_CONTENT_URL
      if (!baseUrl) {
        throw new Error('[content] VITE_CONTENT_SOURCE=remote 时必须设置 VITE_REMOTE_CONTENT_URL')
      }
      cached = toModuleSource(await readRemoteContent(baseUrl))
    } else {
      cached = toModuleSource(await readContent(root))
    }

    return cached
  }

  function invalidate(): void {
    cached = null
  }

  function isContentFile(file: string): boolean {
    const rel = relative(resolve(root, 'content'), resolve(file))
    return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
  }

  async function handleContentChange(server: ViteDevServer): Promise<void> {
    invalidate()

    const mod = server.moduleGraph.getModuleById(RESOLVED_ID) as ModuleNode | undefined
    if (mod) {
      server.moduleGraph.invalidateModule(mod)
    }
    server.ws.send({ type: 'full-reload' })
  }

  return {
    name: 'duxi-folio:content',
    configResolved(config) {
      root = config.root
    },
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return null
    },
    async load(id) {
      if (id !== RESOLVED_ID) return null
      return getModuleSource()
    },
    buildStart() {
      invalidate()
    },
    async handleHotUpdate({ file, server }) {
      if (!isContentFile(file)) return
      await handleContentChange(server)
    },
  }
}
