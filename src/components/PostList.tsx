import { Link } from 'react-router-dom'
import type { PostSummary } from '../data/types'
import { tagSlug } from '../data/tagSlug'

interface PostListProps {
  posts: PostSummary[]
  emptyText?: string
}

export function PostList({ posts, emptyText = '还没有文章。' }: PostListProps) {
  if (posts.length === 0) {
    return <p className="text-neutral-500">{emptyText}</p>
  }

  return (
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
                <Link
                  key={tag}
                  to={`/tags/${tagSlug(tag)}`}
                  className="text-xs px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 no-underline hover:bg-neutral-200 hover:text-neutral-800"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
