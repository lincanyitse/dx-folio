import { Link } from 'react-router-dom'
import { SeoHead } from '../components/SeoHead'

export function NotFoundPage() {
  return (
    <div>
      <SeoHead title="404" description="页面不存在。" />
      <h1 className="text-4xl font-bold text-neutral-900 mb-3">404</h1>
      <p className="text-neutral-600 mb-6">你访问的页面不存在。</p>
      <Link to="/" className="text-blue-600 hover:underline">
        ← 返回首页
      </Link>
    </div>
  )
}
