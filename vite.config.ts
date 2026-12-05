import react from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'
import contentPlugin from './vite-plugin-content.ts'

const isVitest = process.env.VITEST === 'true'

export default defineConfig({
  // 单测只覆盖纯函数，不需要把内容插件和 UnoCSS 装进 Vitest 的 Vite 服务。
  plugins: isVitest ? [] : [react(), UnoCSS(), contentPlugin()],
  ssgOptions: {
    // /blog -> dist/blog/index.html（默认 flat 会生成 dist/blog.html）
    dirStyle: 'nested',
  },
})
