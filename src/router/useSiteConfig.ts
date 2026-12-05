import { useRouteLoaderData } from 'react-router-dom'
import { DEFAULT_SITE_CONFIG } from '../../shared/site.ts'
import type { SiteConfig } from '../data/types'

/** 读取根路由 loader 的站点配置。loader 尚未完成或失败时回退到代码默认值。 */
export function useSiteConfig(): SiteConfig {
  return (useRouteLoaderData('root') as SiteConfig | undefined) ?? DEFAULT_SITE_CONFIG
}
