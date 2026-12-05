import { describe, expect, it } from 'vitest'
import { collectTags, tagSlug } from './tag.ts'

describe('tagSlug', () => {
  it('使用登记表里的中文映射', () => {
    expect(tagSlug('工程')).toBe('engineering')
    expect(tagSlug('架构设计')).toBe('architecture-design')
  })

  it('ASCII 标签转小写', () => {
    expect(tagSlug('TypeScript')).toBe('typescript')
    expect(tagSlug('react-router')).toBe('react-router')
  })

  it('未登记的中文标签得到稳定且互不相同的 hash', () => {
    const first = tagSlug('未登记甲')
    const second = tagSlug('未登记乙')
    expect(first).toMatch(/^tag-[0-9a-z]+$/)
    expect(tagSlug('未登记甲')).toBe(first)
    expect(second).not.toBe(first)
  })
})

describe('collectTags', () => {
  it('按数量倒序，数量相同则按标签名排序', () => {
    expect(collectTags([{ tags: ['b', 'z'] }, { tags: ['a', 'z'] }, { tags: ['a'] }])).toEqual([
      { tag: 'a', slug: 'a', count: 2 },
      { tag: 'z', slug: 'z', count: 2 },
      { tag: 'b', slug: 'b', count: 1 },
    ])
  })
})
