import type { ContentSource } from './types'
import { localSource } from './localSource'
import { apiSource } from './apiSource'

const requested = import.meta.env.VITE_DATA_SOURCE

export const dataSource: ContentSource = requested === 'api' ? apiSource : localSource

const activeName = dataSource === apiSource ? 'api' : 'local'
console.info(`[dx-folio] data source: ${activeName}`)
