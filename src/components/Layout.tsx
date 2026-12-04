import { Link, Outlet } from 'react-router-dom'

const navItems = [
  { to: '/', label: '首页' },
  { to: '/blog', label: '博客' },
  { to: '/tags', label: '标签' },
  { to: '/about', label: '关于' },
]

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-800">
      <header className="border-b border-neutral-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="font-bold tracking-tight text-lg no-underline text-neutral-900">
            dx-folio
          </Link>
          <nav className="flex gap-5 text-sm">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="no-underline text-neutral-600 hover:text-neutral-900 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10">
        <Outlet />
      </main>

      <footer className="border-t border-neutral-200 text-center text-sm text-neutral-500 py-6">
        © {new Date().getFullYear()} dx-folio
      </footer>
    </div>
  )
}
