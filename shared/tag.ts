import tagSlugs from './tag-slugs.json' with { type: 'json' }

export interface TagCount {
  tag: string
  slug: string
  count: number
}

const TAG_SLUGS: Record<string, string> = tagSlugs

/**
 * 标签转 URL slug。中文标签直接放进路径会被编码成 %E8%AF%AD...，
 * 静态服务器按编码目录查找容易 404，因此映射为稳定的 ASCII slug。
 *
 * 映射表在 shared/tag-slugs.json，页面与构建脚本读同一份实现。
 */
export function tagSlug(tag: string): string {
  if (TAG_SLUGS[tag]) return TAG_SLUGS[tag]
  if (/^[\w.-]+$/.test(tag)) return tag.toLowerCase()

  const ascii = tag
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  // 纯中文且未登记：用稳定的 hash 后缀，避免多个标签塌缩成同一个 slug
  if (!ascii) {
    let hash = 0
    for (let i = 0; i < tag.length; i++) hash = (hash * 31 + tag.charCodeAt(i)) >>> 0
    return `tag-${hash.toString(36)}`
  }
  return ascii
}

export function collectTags(posts: readonly { tags: readonly string[] }[]): TagCount[] {
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, slug: tagSlug(tag), count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}
