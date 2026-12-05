import { useLoaderData } from 'react-router-dom'
import type { PostSummary } from '../data/types'
import { SeoHead } from '../components/SeoHead'
import { PostList } from '../components/PostList'

export function BlogListPage() {
  const posts = useLoaderData() as PostSummary[]

  return (
    <div>
      <SeoHead
        title="博客 · 独阋 Folio"
        description="技术随笔与工程实践记录。"
        ogImage="/og/default.png"
      />
      <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-6">博客</h1>
      <PostList posts={posts} />
    </div>
  )
}
