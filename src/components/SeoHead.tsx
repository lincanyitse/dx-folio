import { Head } from 'vite-react-ssg'

interface SeoHeadProps {
  title: string
  description?: string
  jsonLd?: Record<string, unknown>
}

export function SeoHead({ title, description, jsonLd }: SeoHeadProps) {
  return (
    <Head>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Head>
  )
}
