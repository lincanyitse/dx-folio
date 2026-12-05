import { describe, expect, it } from 'vitest'
import { extractToc } from './extractToc.ts'

describe('extractToc', () => {
  it('提取 h2/h3，剥离行内标签并解码实体', () => {
    const html = [
      '<h2 id="简介">简介</h2>',
      '<p>忽略</p>',
      '<h3 class="x" id="code">使用 <code>A &amp; B</code></h3>',
      '<h2>没有 id</h2>',
      '<h1 id="too-high">不收录</h1>',
    ].join('')

    expect(extractToc(html)).toEqual([
      { id: '简介', text: '简介', level: 2 },
      { id: 'code', text: '使用 A & B', level: 3 },
    ])
  })

  it('空标题被跳过', () => {
    expect(extractToc('<h2 id="empty"><code></code></h2>')).toEqual([])
  })
})
