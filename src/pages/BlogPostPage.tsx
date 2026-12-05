import { Link, useLoaderData } from 'react-router-dom'
import type { Post, PostSummary } from '../data/types'
import { SeoHead } from '../components/SeoHead'
import { TableOfContents } from '../components/TableOfContents'
import { extractToc } from '../lib/extractToc'

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/+$/, '')

interface PostLoaderData {
  post: Post | null
  authorName: string
  older: PostSummary | null
  newer: PostSummary | null
}

export function BlogPostPage() {
  const { post, authorName, older, newer } = useLoaderData() as PostLoaderData

  if (!post) {
    return (
      <div>
        <SeoHead title="文章不存在 · 独阋 Folio" />
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-3">
          文章不存在
        </h1>
        <Link to="/blog" className="text-blue-600 dark:text-blue-400 hover:underline">
          ← 返回博客列表
        </Link>
      </div>
    )
  }

  const toc = extractToc(post.html)

  return (
    <article>
      <SeoHead
        title={`${post.title} · 独阋 Folio`}
        description={post.description}
        ogImage={`/og/${post.slug}.png`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          keywords: post.tags.join(', '),
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${SITE_URL}/blog/${post.slug}`,
          },
          author: {
            '@type': 'Person',
            name: authorName,
          },
        }}
      />

      <header className="mb-6">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
          {post.title}
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">{post.date}</p>
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      <TableOfContents items={toc} />

      <div className="markdown-body" dangerouslySetInnerHTML={{ __html: post.html }} />

      {(older || newer) && (
        <nav className="mt-14 grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="相邻文章">
          <PostNavCard post={older} direction="older" />
          <PostNavCard post={newer} direction="newer" />
        </nav>
      )}

      <p className="mt-10">
        <Link to="/blog" className="text-blue-600 dark:text-blue-400 hover:underline">
          ← 返回博客列表
        </Link>
      </p>
    </article>
  )
}

function PostNavCard({
  post,
  direction,
}: {
  post: PostSummary | null
  direction: 'older' | 'newer'
}) {
  const label = direction === 'older' ? '← 上一篇' : '下一篇 →'
  const align = direction === 'older' ? 'text-left' : 'text-left sm:text-right'

  if (!post) {
    return <div className="hidden sm:block" aria-hidden="true" />
  }

  return (
    <Link
      to={`/blog/${post.slug}`}
      className={`block rounded border border-neutral-200 dark:border-neutral-800 px-4 py-3 no-underline hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors ${align}`}
    >
      <span className="block text-xs text-neutral-500 dark:text-neutral-400 mb-1">{label}</span>
      <span className="block text-sm font-medium text-neutral-900 dark:text-neutral-100">
        {post.title}
      </span>
    </Link>
  )
}
