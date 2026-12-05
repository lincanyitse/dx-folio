import { defineConfig, presetAttributify, presetWind3, transformerDirectives } from 'unocss'

export default defineConfig({
  presets: [
    // dark: 'class' 支持 <html class="dark"> 手动切换，而不是只跟随系统偏好
    presetWind3({ dark: 'class' }),
    presetAttributify(),
  ],
  transformers: [transformerDirectives()],
  shortcuts: {
    'text-strong': 'text-neutral-900 dark:text-neutral-100',
    'text-body': 'text-neutral-700 dark:text-neutral-300',
    'text-muted': 'text-neutral-500 dark:text-neutral-400',
    'border-line': 'border-neutral-200 dark:border-neutral-800',
    'section-title': 'text-xl font-semibold text-strong mb-3',
    'tag-chip':
      'text-xs px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300',
    'link-accent': 'text-blue-600 dark:text-blue-400 hover:underline',
  },
  // Markdown 不走 Vite 的 transform pipeline（以 ?raw 读取），需直接从文件系统提取类名
  content: {
    filesystem: ['content/**/*.md'],
  },
})
