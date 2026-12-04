export interface TocItem {
  id: string
  text: string
  level: 2 | 3
}

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
}

function decodeEntities(value: string): string {
  return value.replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (match) => ENTITIES[match] ?? match)
}

/** 从渲染后的 HTML 提取 h2/h3 生成目录。标题内的行内标签（<code> 等）会被剥离。 */
export function extractToc(html: string): TocItem[] {
  const headingRe = /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g
  const items: TocItem[] = []

  for (const match of html.matchAll(headingRe)) {
    const [, levelText, attrs, inner] = match
    const idMatch = attrs.match(/\sid="([^"]*)"/)
    if (!idMatch) continue

    const text = decodeEntities(inner.replace(/<[^>]+>/g, '')).trim()
    if (!text) continue

    items.push({
      id: idMatch[1],
      text,
      level: Number(levelText) as 2 | 3,
    })
  }

  return items
}
