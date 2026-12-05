import { Link, useLoaderData } from 'react-router-dom'
import type { TagCount } from '../data/types'
import { PageTitle } from '../components/PageTitle'
import { SeoHead } from '../components/SeoHead'

export function TagsPage() {
  const tags = useLoaderData() as TagCount[]

  return (
    <div>
      <SeoHead title="标签" description="按标签浏览全部文章。" ogImage="/og/default.png" />
      <PageTitle>标签</PageTitle>

      {tags.length === 0 && <p className="text-muted">还没有标签。</p>}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {tags.map(({ tag, slug, count }) => (
            <Link
              key={tag}
              to={`/tags/${slug}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-line no-underline text-body hover:border-neutral-400 dark:hover:border-neutral-600 hover:text-strong transition-colors"
            >
              <span>{tag}</span>
              <span className="text-xs text-muted">{count}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
