import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { dataSource } from '../data'
import type { PostSummary } from '../data/types'
import { SeoHead } from '../components/SeoHead'

export function BlogListPage() {
  const [posts, setPosts] = useState<PostSummary[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    dataSource
      .getPosts()
      .then(setPosts)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)))
  }, [])

  return (
    <div>
      <SeoHead title="博客 · dx-folio" description="技术随笔与工程实践记录。" />
      <h1 className="text-2xl font-bold text-neutral-900 mb-6">博客</h1>

      {error && <p className="text-red-600">加载失败：{error}</p>}
      {!error && !posts && <p className="text-neutral-500">加载中…</p>}
      {posts && posts.length === 0 && <p className="text-neutral-500">还没有文章。</p>}

      {posts && posts.length > 0 && (
        <ul className="space-y-6">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                to={`/blog/${post.slug}`}
                className="text-lg font-medium text-neutral-900 no-underline hover:text-blue-600"
              >
                {post.title}
              </Link>
              <p className="text-sm text-neutral-500 mt-0.5">{post.date}</p>
              <p className="text-neutral-700 leading-relaxed mt-1">{post.description}</p>
              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-xs px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
