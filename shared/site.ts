export interface SiteConfig {
  siteName: string
  siteDescription: string
  footerText: string
}

export const FALLBACK_SITE_URL = 'http://localhost:5173'

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  siteName: '独阋 Folio',
  siteDescription: '个人简历与技术博客',
  footerText: '© {year} 独阋 Folio',
}

export interface SiteConfigEnv {
  VITE_SITE_NAME?: string
  VITE_SITE_DESCRIPTION?: string
  VITE_FOOTER_TEXT?: string
  VITE_SITE_URL?: string
}

function nonEmpty(value: string | undefined): string | undefined {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

/** 环境变量覆盖代码默认值。空字符串视为未设置。 */
export function resolveSiteConfig(env: SiteConfigEnv): SiteConfig {
  return {
    siteName: nonEmpty(env.VITE_SITE_NAME) ?? DEFAULT_SITE_CONFIG.siteName,
    siteDescription: nonEmpty(env.VITE_SITE_DESCRIPTION) ?? DEFAULT_SITE_CONFIG.siteDescription,
    footerText: nonEmpty(env.VITE_FOOTER_TEXT) ?? DEFAULT_SITE_CONFIG.footerText,
  }
}

/** 只覆盖传入的非空字段。用于把远程 /site 合并到环境变量配置上。 */
export function mergeSiteConfig(base: SiteConfig, patch: Partial<SiteConfig>): SiteConfig {
  return {
    siteName: nonEmpty(patch.siteName) ?? base.siteName,
    siteDescription: nonEmpty(patch.siteDescription) ?? base.siteDescription,
    footerText: nonEmpty(patch.footerText) ?? base.footerText,
  }
}

export function formatFooter(text: string, year: number): string {
  return text.replaceAll('{year}', String(year))
}

export function normalizeSiteUrl(url: string | undefined, fallback = FALLBACK_SITE_URL): string {
  return (nonEmpty(url) ?? fallback).replace(/\/+$/, '')
}
