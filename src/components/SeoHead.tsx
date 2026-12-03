import { Head } from 'vite-react-ssg'

interface SeoHeadProps {
  title: string
  description?: string
}

export function SeoHead({ title, description }: SeoHeadProps) {
  return (
    <Head>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
    </Head>
  )
}
