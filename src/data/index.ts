import type { ContentSource } from './types'
import { localSource } from './localSource'
import { apiSource } from './apiSource'

const requested = import.meta.env.VITE_DATA_SOURCE

// SSG 预渲染在 Node 中执行（无 window），此时必须用本地内容，
// 保证构建不依赖外部 API；客户端 hydration 后再按配置切换到 api。
const isBrowser = typeof window !== 'undefined'
const useApi = requested === 'api' && isBrowser

export const dataSource: ContentSource = useApi ? apiSource : localSource

const activeName = useApi ? 'api' : 'local'
const reason = requested === 'api' && !isBrowser ? ' (ssg build, forced local)' : ''
console.info(`[duxi-folio] data source: ${activeName}${reason}`)
