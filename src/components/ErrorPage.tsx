import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { SeoHead } from './SeoHead'

export function ErrorPage() {
  const error = useRouteError()

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : '未知错误'

  return (
    <div>
      <SeoHead title="加载失败 · dx-folio" />
      <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-3">加载失败</h1>
      <p className="text-neutral-700 dark:text-neutral-300 mb-4">内容暂时无法加载，请稍后重试。</p>
      <pre className="text-sm bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded p-3 mb-6 whitespace-pre-wrap break-all">
        {message}
      </pre>
      <Link to="/" className="text-blue-600 dark:text-blue-400 hover:underline">
        ← 返回首页
      </Link>
    </div>
  )
}
