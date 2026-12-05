import { describe, expect, it, vi } from 'vitest'
import { normalizeFrontmatter, toIsoDate } from './frontmatter.ts'

describe('toIsoDate', () => {
  it('解析日期字符串与 Date', () => {
    expect(toIsoDate('2026-03-01')).toBe('2026-03-01')
    expect(toIsoDate(new Date(Date.UTC(2026, 2, 1)))).toBe('2026-03-01')
  })

  it('空值和无法解析的值', () => {
    expect(toIsoDate('')).toBe('')
    expect(toIsoDate(undefined)).toBe('')
    expect(toIsoDate('not-a-date')).toBe('not-a-date')
  })
})

describe('normalizeFrontmatter', () => {
  it('补齐默认值', () => {
    const warn = vi.fn()
    expect(normalizeFrontmatter({ title: '标题', date: '2026-03-01' }, 'slug', warn)).toEqual({
      title: '标题',
      date: '2026-03-01',
      tags: [],
      description: '',
      draft: false,
    })
    expect(warn).not.toHaveBeenCalled()
  })

  it('缺字段时警告并回退', () => {
    const warn = vi.fn()
    const result = normalizeFrontmatter({ tags: '工程', draft: true }, 'my-post', warn)
    expect(result).toEqual({
      title: 'my-post',
      date: '',
      tags: [],
      description: '',
      draft: true,
    })
    expect(warn.mock.calls.map((call) => call[0])).toEqual([
      '[content] my-post: 缺少 title，已回退为文件名',
      '[content] my-post: 缺少 date',
      '[content] my-post: tags 不是字符串数组，已忽略',
    ])
  })
})
