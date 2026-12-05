import { useLoaderData } from 'react-router-dom'
import type { PostSummary } from '../data/types'
import { PageTitle } from '../components/PageTitle'
import { SeoHead } from '../components/SeoHead'
import { PostList } from '../components/PostList'

export function BlogListPage() {
  const posts = useLoaderData() as PostSummary[]

  return (
    <div>
      <SeoHead title="博客" description="技术随笔与工程实践记录。" ogImage="/og/default.png" />
      <PageTitle>博客</PageTitle>
      <PostList posts={posts} />
    </div>
  )
}
