export interface NormalizedFrontmatter {
  title: string
  date: string
  tags: string[]
  description: string
  draft: boolean
}

export function toIsoDate(value: unknown): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(String(value))
  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString().slice(0, 10)
}

/**
 * 补齐 frontmatter 默认值。缺 title / date、或 date 无法解析、tags 不是数组时给出警告，
 * 不中断构建。
 */
export function normalizeFrontmatter(
  data: Record<string, unknown>,
  slug: string,
  warn: (message: string) => void = console.warn,
): NormalizedFrontmatter {
  const rawTitle = typeof data.title === 'string' ? data.title.trim() : ''
  if (!rawTitle) warn(`[content] ${slug}: 缺少 title，已回退为文件名`)

  const date = toIsoDate(data.date)
  if (!data.date) warn(`[content] ${slug}: 缺少 date`)
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    warn(`[content] ${slug}: date 无法解析为日期（${String(data.date)}）`)
  }

  let tags: string[] = []
  if (data.tags === undefined) {
    tags = []
  } else if (Array.isArray(data.tags) && data.tags.every((tag) => typeof tag === 'string')) {
    tags = data.tags
  } else {
    warn(`[content] ${slug}: tags 不是字符串数组，已忽略`)
  }

  const description = typeof data.description === 'string' ? data.description : ''

  return {
    title: rawTitle || slug,
    date,
    tags,
    description,
    draft: data.draft === true,
  }
}
