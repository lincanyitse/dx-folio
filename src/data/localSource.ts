import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import type { ContentSource, Post, PostSummary, Resume } from './types'
import resumeData from '../../content/resume.json'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
})

interface PostFrontmatter {
  title?: string
  date?: string
  tags?: string[]
  description?: string
  draft?: boolean
}

const rawPosts = import.meta.glob('../../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

interface ParsedPost extends Post {
  draft: boolean
}

function toIsoDate(value: unknown): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(String(value))
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString().slice(0, 10)
}

function parsePost(path: string, raw: string): ParsedPost {
  const { data, content } = matter(raw)
  const frontmatter = data as PostFrontmatter
  const slug = path.slice(path.lastIndexOf('/') + 1).replace(/\.md$/, '')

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

const allPosts: ParsedPost[] = Object.entries(rawPosts).map(([path, raw]) => parsePost(path, raw))

const publishedPosts: ParsedPost[] = allPosts
  .filter((post) => !post.draft)
  .sort((a, b) => b.date.localeCompare(a.date))

function toSummary({ html: _html, draft: _draft, ...summary }: ParsedPost): PostSummary {
  return summary
}

function toPost({ draft: _draft, ...post }: ParsedPost): Post {
  return post
}

export const localSource: ContentSource = {
  async getResume(): Promise<Resume> {
    return resumeData as Resume
  },

  async getPosts(): Promise<PostSummary[]> {
    return publishedPosts.map(toSummary)
  },

  async getPostBySlug(slug: string): Promise<Post | null> {
    const post = allPosts.find((item) => item.slug === slug)
    return post && !post.draft ? toPost(post) : null
  },
}
