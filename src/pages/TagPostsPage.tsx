import { Link, useLoaderData } from 'react-router-dom'
import type { PostSummary } from '../data/types'
import { SeoHead } from '../components/SeoHead'
import { PostList } from '../components/PostList'

interface TagPostsLoaderData {
  tag: string
  posts: PostSummary[]
}

export function TagPostsPage() {
  const { tag, posts } = useLoaderData() as TagPostsLoaderData

  return (
    <div>
      <SeoHead
        title={`标签：${tag} · 独阋 Folio`}
        description={`标签「${tag}」下的全部文章。`}
        ogImage="/og/default.png"
      />

      <p className="text-sm mb-2">
        <Link to="/tags" className="text-blue-600 dark:text-blue-400 hover:underline">
          ← 全部标签
        </Link>
      </p>
      <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-6">
        标签：{tag}
      </h1>

      <PostList posts={posts} emptyText="该标签下还没有文章。" />
    </div>
  )
}
