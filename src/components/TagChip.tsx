import { Link } from 'react-router-dom'
import { tagSlug } from '../../shared/tag.ts'

export function TagChip({ tag, linked = false }: { tag: string; linked?: boolean }) {
  if (linked) {
    return (
      <Link
        to={`/tags/${tagSlug(tag)}`}
        className="tag-chip no-underline hover:bg-neutral-200 dark:hover:bg-neutral-700 hover:text-neutral-800 dark:hover:text-neutral-100"
      >
        {tag}
      </Link>
    )
  }

  return <span className="tag-chip">{tag}</span>
}
