import { realpathSync } from 'node:fs'
import { defineConfig } from 'vitest/config'

// Git Bash 里 cwd 盘符是小写 c:\，Node 解析 ESM 用真实盘符 C:\，
// 不设 root 会导致 @vitest/runner 被加载两次，describe() 抛错。
const root = realpathSync.native(process.cwd())

export default defineConfig({
  root,
  test: {
    root,
    include: ['shared/**/*.test.ts', 'src/**/*.test.ts'],
  },
})
