import { Link } from 'react-router-dom'
import type { PostSummary } from '../data/types'
import { TagChip } from './TagChip'

interface PostListProps {
  posts: PostSummary[]
  emptyText?: string
}

export function PostList({ posts, emptyText = '还没有文章。' }: PostListProps) {
  if (posts.length === 0) {
    return <p className="text-muted">{emptyText}</p>
  }

  return (
    <ul className="space-y-6">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            to={`/blog/${post.slug}`}
            className="text-lg font-medium text-strong no-underline hover:text-blue-600 dark:hover:text-blue-400"
          >
            {post.title}
          </Link>
          <p className="text-sm text-muted mt-0.5">{post.date}</p>
          <p className="text-body leading-relaxed mt-1">{post.description}</p>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {post.tags.map((tag) => (
                <TagChip key={tag} tag={tag} linked />
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}
