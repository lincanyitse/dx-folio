import tagSlugs from '../../shared/tag-slugs.json'

/**
 * 标签转 URL slug。中文标签直接放进路径会被编码成 %E8%AF%AD...，
 * 静态服务器按编码目录查找容易 404，因此映射为稳定的 ASCII slug。
 *
 * 映射表在 shared/tag-slugs.json，构建脚本（scripts/generate-static-files.mjs）
 * 读同一份文件，保证 sitemap 里的 URL 与实际产物路径一致。
 */
const TAG_SLUGS: Record<string, string> = tagSlugs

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
