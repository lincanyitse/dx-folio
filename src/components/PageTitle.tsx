import type { ReactNode } from 'react'

export function PageTitle({
  children,
  className = 'mb-6',
}: {
  children: ReactNode
  className?: string
}) {
  return <h1 className={`text-2xl font-bold text-strong ${className}`}>{children}</h1>
}
