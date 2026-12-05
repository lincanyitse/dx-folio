import { realpathSync } from 'node:fs'
import { defineConfig } from 'vitest/config'

// 与 scripts/run-vitest.mjs 一致：用真实盘符作为 root，避免 Windows 上
// c:\ 与 C:\ 被 Node ESM 当成两套模块。
const root = realpathSync.native(process.cwd())

export default defineConfig({
  root,
  test: {
    root,
    include: ['shared/**/*.test.ts', 'src/**/*.test.ts'],
  },
})
