import react from '@vitejs/plugin-react'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'
import contentPlugin from './vite-plugin-content.ts'

// TODO: 后续接入 vite-react-ssg 时，在此处替换为 ssgOptions / ViteReactSSG 配置，
// 并把 src/main.tsx 的挂载入口改为 ViteReactSSG({ routes })。当前不启用 SSG。
export default defineConfig({
  plugins: [react(), UnoCSS(), contentPlugin()],
})
