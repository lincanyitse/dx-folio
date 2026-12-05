import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import anchor from 'markdown-it-anchor'
import { createHighlighter, type Highlighter } from 'shiki'
import type { ModuleNode, Plugin, ViteDevServer } from 'vite'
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

interface Frontmatter {
  title?: string
  date?: string | Date
  tags?: string[]
  description?: string
  draft?: boolean
}

function toIsoDate(value: unknown): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(String(value))
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString().slice(0, 10)
}

function slugFromFile(file: string): string {
  return file.replace(/\.md$/, '')
}

function parsePost(file: string, raw: string): ParsedPost {
  const { data, content } = matter(raw)
  const frontmatter = data as Frontmatter
  const slug = slugFromFile(file)

  return {
    slug,
    title: frontmatter.title ?? slug,
    date: toIsoDate(frontmatter.date),
    tags: frontmatter.tags ?? [],
    description: frontmatter.description ?? '',
    html: md.render(content),
    draft: frontmatter.draft === true,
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

  try {
    await readFile(join(contentDir, 'resume.json'), 'utf-8')
  } catch {
    throw new Error(
      `未找到 ${join(contentDir, 'resume.json')}。\n` +
        `仓库只包含脱敏示例，请先执行：cp -r content.example content，再填入你自己的内容。`,
    )
  }

  await ensureHighlighter()

  const resumeRaw = await readFile(join(contentDir, 'resume.json'), 'utf-8')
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

export default function contentPlugin(): Plugin {
  let root = process.cwd()
  let cached: string | null = null

  async function getModuleSource(): Promise<string> {
    if (!cached) {
      const data = await readContent(root)
      cached = toModuleSource(data)
    }
    return cached
  }

  function invalidate(): void {
    cached = null
  }

  function isContentFile(file: string): boolean {
    return resolve(file).startsWith(resolve(root, 'content'))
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
