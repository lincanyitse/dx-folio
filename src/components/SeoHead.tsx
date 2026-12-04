import { Head } from 'vite-react-ssg'

interface SeoHeadProps {
  title: string
  description?: string
  jsonLd?: Record<string, unknown>
  /** 站内路径（如 /og/xxx.png）或绝对 URL */
  ogImage?: string
}

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/+$/, '')

function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`
}

export function SeoHead({ title, description, jsonLd, ogImage }: SeoHeadProps) {
  const image = ogImage ? absoluteUrl(ogImage) : undefined

  return (
    <Head>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      <link rel="alternate" type="application/rss+xml" title="独阋 Folio RSS" href="/feed.xml" />
      <meta property="og:title" content={title} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content="article" />
      {image && <meta property="og:image" content={image} />}
      {image && <meta name="twitter:card" content="summary_large_image" />}
      {image && <meta name="twitter:image" content={image} />}
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Head>
  )
}
