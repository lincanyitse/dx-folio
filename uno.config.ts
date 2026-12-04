import { defineConfig, presetAttributify, presetWind3, transformerDirectives } from 'unocss'

export default defineConfig({
  presets: [
    // dark: 'class' 支持 <html class="dark"> 手动切换，而不是只跟随系统偏好
    presetWind3({ dark: 'class' }),
    presetAttributify(),
  ],
  transformers: [transformerDirectives()],
  // Markdown 不走 Vite 的 transform pipeline（以 ?raw 读取），需直接从文件系统提取类名
  content: {
    filesystem: ['content/**/*.md'],
  },
})
