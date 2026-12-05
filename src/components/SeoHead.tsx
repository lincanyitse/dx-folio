import { Head } from 'vite-react-ssg'
import { useSiteConfig } from '../router/useSiteConfig'
import { SITE_URL } from '../lib/siteUrl'

interface SeoHeadProps {
  /** 页面名。默认拼成「页面名 · 站点名」；fullTitle 时原样使用。 */
  title: string
  fullTitle?: boolean
  description?: string
  jsonLd?: Record<string, unknown>
  /** 站内路径（如 /og/xxx.png）或绝对 URL */
  ogImage?: string
  type?: 'website' | 'article'
}

function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`
}

export function SeoHead({
  title,
  fullTitle = false,
  description,
  jsonLd,
  ogImage = '/og/default.png',
  type = 'website',
}: SeoHeadProps) {
  const { siteName } = useSiteConfig()
  const documentTitle = fullTitle ? title : `${title} · ${siteName}`
  const image = ogImage ? absoluteUrl(ogImage) : undefined

  return (
    <Head>
      <title>{documentTitle}</title>
      {description && <meta name="description" content={description} />}
      <link rel="alternate" type="application/rss+xml" title={`${siteName} RSS`} href="/feed.xml" />
      <meta property="og:title" content={documentTitle} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content={type} />
      {image && <meta property="og:image" content={image} />}
      {image && <meta name="twitter:card" content="summary_large_image" />}
      {image && <meta name="twitter:image" content={image} />}
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Head>
  )
}
