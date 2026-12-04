import { Link, useLoaderData } from 'react-router-dom'
import type { Post } from '../data/types'
import { SeoHead } from '../components/SeoHead'

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/+$/, '')

interface PostLoaderData {
  post: Post | null
  authorName: string
}

export function BlogPostPage() {
  const { post, authorName } = useLoaderData() as PostLoaderData

  if (!post) {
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

  return (
    <article>
      <SeoHead
        title={`${post.title} · dx-folio`}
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
