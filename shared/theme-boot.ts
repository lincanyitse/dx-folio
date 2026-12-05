/**
 * 首屏主题脚本。必须与 index.html 里的内联脚本逐字一致，
 * 构建 404.html 时复用，并在构建期校验 index.html 仍包含这段代码。
 */
export const THEME_BOOT_SCRIPT = `;(function () {
        try {
          var saved = localStorage.getItem('theme')
          var dark = saved
            ? saved === 'dark'
            : window.matchMedia('(prefers-color-scheme: dark)').matches
          if (dark) document.documentElement.classList.add('dark')
        } catch (e) {}
      })()`
