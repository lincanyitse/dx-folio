/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DATA_SOURCE?: 'local' | 'api'
  readonly VITE_API_BASE_URL?: string
  readonly VITE_SITE_URL?: string
  readonly VITE_SITE_NAME?: string
  readonly VITE_SITE_DESCRIPTION?: string
  readonly VITE_FOOTER_TEXT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module 'virtual:content' {
  import type { Post, Resume } from './data/types'

  /** 来自 content/resume.json */
  export const resume: Resume
  /** 已解析 frontmatter、已渲染 html、已过滤草稿、按日期倒序 */
  export const posts: Post[]
}
