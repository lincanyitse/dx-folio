import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SITE_CONFIG,
  FALLBACK_SITE_URL,
  formatFooter,
  mergeSiteConfig,
  normalizeSiteUrl,
  resolveSiteConfig,
} from './site.ts'

describe('resolveSiteConfig', () => {
  it('缺省时使用代码默认值', () => {
    expect(resolveSiteConfig({})).toEqual(DEFAULT_SITE_CONFIG)
  })

  it('空字符串视为未设置', () => {
    expect(
      resolveSiteConfig({
        VITE_SITE_NAME: '   ',
        VITE_SITE_DESCRIPTION: '',
        VITE_FOOTER_TEXT: '\n',
      }),
    ).toEqual(DEFAULT_SITE_CONFIG)
  })

  it('环境变量覆盖默认值', () => {
    expect(
      resolveSiteConfig({
        VITE_SITE_NAME: ' 示例站 ',
        VITE_SITE_DESCRIPTION: '一句话',
        VITE_FOOTER_TEXT: '页脚 {year}',
      }),
    ).toEqual({
      siteName: '示例站',
      siteDescription: '一句话',
      footerText: '页脚 {year}',
    })
  })
})

describe('mergeSiteConfig', () => {
  const base = {
    siteName: '环境变量站名',
    siteDescription: '环境变量简介',
    footerText: '环境变量页脚',
  }

  it('只覆盖非空字段', () => {
    expect(mergeSiteConfig(base, { siteName: '远程站名', footerText: '  ' })).toEqual({
      ...base,
      siteName: '远程站名',
    })
  })
})

describe('formatFooter', () => {
  it('替换全部 {year}', () => {
    expect(formatFooter('© {year} / {year}', 2026)).toBe('© 2026 / 2026')
  })
})

describe('normalizeSiteUrl', () => {
  it('去掉末尾斜杠，空值回退', () => {
    expect(normalizeSiteUrl('https://example.com///')).toBe('https://example.com')
    expect(normalizeSiteUrl('  ')).toBe(FALLBACK_SITE_URL)
    expect(normalizeSiteUrl(undefined, 'http://127.0.0.1:8080/')).toBe('http://127.0.0.1:8080')
  })
})
