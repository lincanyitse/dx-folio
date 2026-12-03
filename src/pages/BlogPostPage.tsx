import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dataSource } from '../data'
import type { Post } from '../data/types'
import { SeoHead } from '../components/SeoHead'

type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; post: Post | null }

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>()
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    if (!slug) {
      setState({ status: 'ready', post: null })
      return
    }

    let cancelled = false
    setState({ status: 'loading' })

    dataSource
      .getPostBySlug(slug)
      .then((post) => {
        if (!cancelled) setState({ status: 'ready', post })
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({ status: 'error', message: err instanceof Error ? err.message : String(err) })
        }
      })

    return () => {
      cancelled = true
    }
  }, [slug])

  if (state.status === 'loading') {
    return <p className="text-neutral-500">加载中…</p>
  }

  if (state.status === 'error') {
    return <p className="text-red-600">加载失败：{state.message}</p>
  }

  if (!state.post) {
    return (
      <div>
        <SeoHead title="文章不存在 · dx-folio" />
        <h1 className="text-2xl font-bold text-neutral-900 mb-3">文章不存在</h1>
        <Link to="/blog" className="text-blue-600 hover:underline">
          ← 返回博客列表
        </Link>
      </div>
    )
  }

  const post = state.post

  return (
    <article>
      <SeoHead title={`${post.title} · dx-folio`} description={post.description} />

      <header className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">{post.title}</h1>
        <p className="text-sm text-neutral-500">{post.date}</p>
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {post.tags.map((tag) => (
              <span key={tag} className="text-xs px-2 py-0.5 rounded bg-neutral-100 text-neutral-600">
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      <div
        className="markdown-body"
        dangerouslySetInnerHTML={{ __html: post.html }}
      />

      <p className="mt-10">
        <Link to="/blog" className="text-blue-600 hover:underline">
          ← 返回博客列表
        </Link>
      </p>
    </article>
  )
}
