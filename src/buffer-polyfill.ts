import { Buffer } from 'buffer'

// 必须在任何使用了 gray-matter 的模块被导入之前执行。
if (!(globalThis as { Buffer?: unknown }).Buffer) {
  ;(globalThis as { Buffer?: typeof Buffer }).Buffer = Buffer
}
