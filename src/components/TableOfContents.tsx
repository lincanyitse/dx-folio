import type { TocItem } from '../lib/extractToc'

interface TableOfContentsProps {
  items: TocItem[]
}

export function TableOfContents({ items }: TableOfContentsProps) {
  if (items.length < 2) return null

  return (
    <nav className="mb-10 rounded border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900/60">
      <details open className="group">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-neutral-700 dark:text-neutral-300">
          目录
        </summary>
        <ul className="px-4 pb-4 space-y-1.5 text-sm">
          {items.map((item) => (
            <li key={item.id} className={item.level === 3 ? 'ml-4' : ''}>
              <a
                href={`#${item.id}`}
                className="text-neutral-600 no-underline hover:text-blue-600 dark:text-neutral-400 dark:hover:text-blue-400"
              >
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  )
}
