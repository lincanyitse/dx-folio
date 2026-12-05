import { posts, resume } from 'virtual:content'
import { resolveSiteConfig } from '../../shared/site.ts'
import type { ContentSource, Post, PostSummary, Resume, SiteConfig } from './types'

function toSummary({ html: _html, ...summary }: Post): PostSummary {
  return summary
}

export const localSource: ContentSource = {
  async getSiteConfig(): Promise<SiteConfig> {
    return resolveSiteConfig(import.meta.env)
  },

  async getResume(): Promise<Resume> {
    return resume
  },

  async getPosts(): Promise<PostSummary[]> {
    return posts.map(toSummary)
  },

  async getPostBySlug(slug: string): Promise<Post | null> {
    return posts.find((post) => post.slug === slug) ?? null
  },
}
