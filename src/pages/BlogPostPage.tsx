import { Link, useLoaderData } from 'react-router-dom'
import { normalizeSiteUrl } from '../../shared/site.ts'
import type { Post, PostSummary } from '../data/types'
import { PageTitle } from '../components/PageTitle'
import { SeoHead } from '../components/SeoHead'
import { TableOfContents } from '../components/TableOfContents'
import { TagChip } from '../components/TagChip'
import { extractToc } from '../lib/extractToc'

const SITE_URL = normalizeSiteUrl(import.meta.env.VITE_SITE_URL)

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
        <SeoHead title="文章不存在" />
        <PageTitle className="mb-3">文章不存在</PageTitle>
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
        title={post.title}
        description={post.description}
        ogImage={`/og/${post.slug}.png`}
        type="article"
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
        <PageTitle className="mb-2">{post.title}</PageTitle>
        <p className="text-sm text-muted">{post.date}</p>
        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {post.tags.map((tag) => (
              <TagChip key={tag} tag={tag} />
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
      className={`block rounded border border-line px-4 py-3 no-underline hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors ${align}`}
    >
      <span className="block text-xs text-muted mb-1">{label}</span>
      <span className="block text-sm font-medium text-strong">{post.title}</span>
    </Link>
  )
}
