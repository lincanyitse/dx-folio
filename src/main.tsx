import { ViteReactSSG } from 'vite-react-ssg'
import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
import './markdown.css'
import { routes, createLoaders } from './router'
import { apiSource } from './data/apiSource'

const USE_API = import.meta.env.VITE_DATA_SOURCE === 'api'

interface RouteLike {
  index?: boolean
  path?: string
  loader?: unknown
  children?: RouteLike[]
}

export const createRoot = ViteReactSSG(
  { routes },
  ({ router, isClient }) => {
    // vite-react-ssg 把每条路由的 loader 换成了「读取构建期 JSON 快照」的版本，
    // api 模式下永远拿不到后端数据。这里在客户端把 router 实际持有的 routes
    // （convertRoutesToDataRoutes 生成的副本）上的 loader 换回真实数据源。
    if (!isClient || !USE_API || !router) return

    const loaders = createLoaders(apiSource)
    const patch = (records: RouteLike[]) => {
      for (const record of records) {
        if (record.index) record.loader = loaders.home
        else if (record.path === 'blog') record.loader = loaders.posts
        else if (record.path === 'blog/:slug') record.loader = loaders.post
        if (Array.isArray(record.children)) patch(record.children)
      }
    }
    patch(router.routes as unknown as RouteLike[])

    router.revalidate()
  },
)
