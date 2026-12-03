import react from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'
import contentPlugin from './vite-plugin-content.ts'

export default defineConfig({
  plugins: [react(), UnoCSS(), contentPlugin()],
  ssgOptions: {
    // /blog -> dist/blog/index.html（默认 flat 会生成 dist/blog.html）
    dirStyle: 'nested',
  },
})
