import { useEffect, useState } from 'react'

type Theme = 'light' | 'dark'

function readTheme(): Theme {
  // 以 DOM 上已应用的 class 为准：初始值由 index.html 的内联脚本决定，
  // 这样不会与 hydration 结果冲突。
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    // 主题 class 由 index.html 在首屏写入。初始 state 固定为 light，与 SSG 输出一致，
    // 挂载后再同步，避免在构建期访问 document，也避免 hydration 不一致。
    // oxlint-disable-next-line react/set-state-in-effect
    setTheme(readTheme())

    // 用户没有手动选择过时，跟随系统主题变化
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      try {
        if (localStorage.getItem('theme')) return
      } catch {
        return
      }
      const next: Theme = media.matches ? 'dark' : 'light'
      document.documentElement.classList.toggle('dark', next === 'dark')
      setTheme(next)
    }

    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem('theme', next)
    } catch {
      // 隐私模式下 localStorage 可能不可用，忽略即可
    }
    setTheme(next)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式'}
      title={theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式'}
      className="inline-flex h-8 w-8 items-center justify-center rounded border border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:border-neutral-500 dark:hover:text-neutral-100 transition-colors cursor-pointer bg-transparent"
    >
      <span aria-hidden="true" className="text-sm">
        {theme === 'dark' ? '☀' : '☾'}
      </span>
    </button>
  )
}
