/**
 * 标签转 URL slug。中文标签直接放进路径会被编码成 %E8%AF%AD...，
 * 静态服务器按编码目录查找容易 404，因此映射为稳定的 ASCII slug。
 * 新增中文标签时在 TAG_SLUGS 里补一条即可；未命中的走兜底规则。
 */
const TAG_SLUGS: Record<string, string> = {
  工程: 'engineering',
  工程化: 'tooling',
  工程实践: 'practices',
  随笔: 'notes',
  草稿: 'draft',
  前端: 'frontend',
  后端: 'backend',
  响应式编程: 'reactive',
  物联网: 'iot',
  语音: 'voice',
  架构: 'architecture',
  测试: 'testing',
  架构设计: 'architecture-design',
  性能优化: 'performance',
}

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
