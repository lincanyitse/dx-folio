import { mergeSiteConfig, resolveSiteConfig, type SiteConfig } from '../../shared/site.ts'
import type { ContentSource, Post, PostSummary, Resume } from './types'

// 后端接口约定：GET /resume、GET /posts、GET /posts/:slug
// 返回结构与 src/data/types.ts 中的 Resume / PostSummary[] / Post 一致。

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

function endpoint(path: string): string {
  if (!BASE_URL) {
    throw new Error('VITE_API_BASE_URL 未配置，无法使用 api 数据源')
  }
  return `${BASE_URL}${path}`
}

async function request<T>(path: string): Promise<{ status: number; data: T | null }> {
  const url = endpoint(path)
  let response: Response

  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } })
  } catch (error) {
    throw new Error(`请求 ${url} 失败：${error instanceof Error ? error.message : String(error)}`)
  }

  if (response.status === 404) {
    return { status: 404, data: null }
  }

  if (!response.ok) {
    throw new Error(`请求 ${url} 失败：${response.status} ${response.statusText}`)
  }

  return { status: response.status, data: (await response.json()) as T }
}

async function requireData<T>(path: string): Promise<T> {
  const { data } = await request<T>(path)
  if (data === null) {
    throw new Error(`请求 ${endpoint(path)} 返回空数据`)
  }
  return data
}

function isSiteConfigPatch(value: unknown): value is Partial<SiteConfig> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  return (['siteName', 'siteDescription', 'footerText'] as const).every(
    (key) => record[key] === undefined || typeof record[key] === 'string',
  )
}

// SSG 构建期根 loader 会对每个路由执行一次，缓存避免重复请求 /site。
let siteConfigCache: Promise<SiteConfig> | null = null

export const apiSource: ContentSource = {
  getSiteConfig(): Promise<SiteConfig> {
    siteConfigCache ??= (async () => {
      const base = resolveSiteConfig(import.meta.env)
      if (!BASE_URL) return base

      try {
        const { data } = await request<unknown>('/site')
        if (!isSiteConfigPatch(data)) {
          console.warn('[duxi-folio] /site 返回的字段类型不正确，已回退到环境变量')
          return base
        }
        return mergeSiteConfig(base, data)
      } catch (error) {
        console.warn(
          `[duxi-folio] /site 不可用，已回退到环境变量：${error instanceof Error ? error.message : String(error)}`,
        )
        return base
      }
    })()
    return siteConfigCache
  },

  async getResume(): Promise<Resume> {
    return requireData<Resume>('/resume')
  },

  async getPosts(): Promise<PostSummary[]> {
    return requireData<PostSummary[]>('/posts')
  },

  async getPostBySlug(slug: string): Promise<Post | null> {
    const { data } = await request<Post>(`/posts/${encodeURIComponent(slug)}`)
    return data
  },
}
