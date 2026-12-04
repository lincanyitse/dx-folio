import { Link, useLoaderData } from 'react-router-dom'
import type { TagCount } from '../data/types'
import { SeoHead } from '../components/SeoHead'

export function TagsPage() {
  const tags = useLoaderData() as TagCount[]

  return (
    <div>
      <SeoHead
        title="标签 · 独阋 Folio"
        description="按标签浏览全部文章。"
        ogImage="/og/default.png"
      />
      <h1 className="text-2xl font-bold text-neutral-900 mb-6">标签</h1>

      {tags.length === 0 && <p className="text-neutral-500 dark:text-neutral-400">还没有标签。</p>}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {tags.map(({ tag, slug, count }) => (
            <Link
              key={tag}
              to={`/tags/${slug}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-neutral-200 dark:border-neutral-800 no-underline text-neutral-700 dark:text-neutral-300 hover:border-neutral-400 dark:hover:border-neutral-600 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
            >
              <span>{tag}</span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">{count}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
