import { normalizeSiteUrl } from '../../shared/site.ts'

/**
 * 构建期解析出的站点根地址。模块加载时计算一次，供 SeoHead、BlogPostPage 等
 * 需要拼接绝对 URL 的地方共用，避免各自重复 normalizeSiteUrl(import.meta.env...)。
 */
export const SITE_URL = normalizeSiteUrl(import.meta.env.VITE_SITE_URL)
