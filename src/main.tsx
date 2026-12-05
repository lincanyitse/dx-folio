import { ViteReactSSG } from 'vite-react-ssg'
import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
import './markdown.css'
import { routes, createLoaders, apiLoaderById } from './router'
import { apiSource } from './data/apiSource'

const USE_API = import.meta.env.VITE_DATA_SOURCE === 'api'

interface RouteLike {
  id?: string
  loader?: unknown
  children?: RouteLike[]
}

export const createRoot = ViteReactSSG({ routes }, ({ router, isClient }) => {
  // vite-react-ssg 把每条路由的 loader 换成了「读取构建期 JSON 快照」的版本，
  // api 模式下永远拿不到后端数据。这里在客户端把 router 实际持有的 routes
  // （convertRoutesToDataRoutes 生成的副本）上的 loader 换回真实数据源。
  if (!isClient || !USE_API || !router) return

  const loaders = createLoaders(apiSource)

  const patch = (records: RouteLike[]) => {
    for (const record of records) {
      const loader = apiLoaderById(record.id, loaders)
      if (loader) record.loader = loader
      if (Array.isArray(record.children)) patch(record.children)
    }
  }
  patch(router.routes as unknown as RouteLike[])

  // 这个回调发生在 hydrate 之前。立刻 revalidate 时，本地接口可能在
  // RouterProvider 订阅路由状态之前就返回，那次更新没人接收，页面会停在构建期数据。
  // 推迟到下一帧，等订阅建立后再拉远程数据。
  requestAnimationFrame(() => {
    router.revalidate()
  })
})
