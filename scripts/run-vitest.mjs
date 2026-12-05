import { realpathSync } from 'node:fs'
import { spawn } from 'node:child_process'

// Git Bash 里的 cwd 盘符是小写 c:\，Node 解析 ESM 时用真实盘符 C:\。
// 两边各加载一份 @vitest/runner，describe() 会在 runner 尚未赋值时抛错。
// 先切到真实路径再启动 Vitest，worker 与测试文件就落在同一份模块上。
const cwd = realpathSync.native(process.cwd())
const args = process.argv.slice(2)
if (args.length === 0) args.push('run')

const child = spawn(process.execPath, ['node_modules/vitest/vitest.mjs', ...args], {
  cwd,
  stdio: 'inherit',
})

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  process.exit(code ?? 1)
})
