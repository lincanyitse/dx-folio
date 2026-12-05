import { Link, Outlet } from 'react-router-dom'
import { formatFooter } from '../../shared/site.ts'
import { useSiteConfig } from '../router/useSiteConfig'
import { ThemeToggle } from './ThemeToggle'

const YEAR = new Date().getFullYear()

const navItems = [
  { to: '/', label: '首页' },
  { to: '/blog', label: '博客' },
  { to: '/tags', label: '标签' },
  { to: '/about', label: '关于' },
]

export function Layout() {
  const site = useSiteConfig()

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-800 dark:bg-[#0f0f10] dark:text-neutral-300">
      <header className="border-b border-neutral-200 dark:border-neutral-800">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="font-bold tracking-tight text-lg no-underline text-neutral-900 dark:text-neutral-100"
          >
            {site.siteName}
          </Link>
          <div className="flex items-center gap-5">
            <nav className="flex gap-5 text-sm">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="no-underline text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10">
        <Outlet />
      </main>

      <footer className="border-t border-neutral-200 dark:border-neutral-800 text-center text-sm text-neutral-500 dark:text-neutral-400 py-6">
        {formatFooter(site.footerText, YEAR)}
      </footer>
    </div>
  )
}
