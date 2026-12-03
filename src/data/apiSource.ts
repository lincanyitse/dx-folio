import type { ContentSource, Post, PostSummary, Resume } from './types'

// TODO: 接入后端时用 fetch(`${import.meta.env.VITE_API_BASE_URL}/...`) 实现，
// 返回值需与 ContentSource 接口保持一致，页面代码无需改动即可切换。
const NOT_IMPLEMENTED = 'apiSource not implemented in initial commit'

export const apiSource: ContentSource = {
  async getResume(): Promise<Resume> {
    throw new Error(NOT_IMPLEMENTED)
  },

  async getPosts(): Promise<PostSummary[]> {
    throw new Error(NOT_IMPLEMENTED)
  },

  async getPostBySlug(_slug: string): Promise<Post | null> {
    throw new Error(NOT_IMPLEMENTED)
  },
}
