import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const ROOT = process.cwd()
const CONTENT = join(ROOT, 'content')
const TARBALL = join(ROOT, 'content.tar.gz')
const B64FILE = join(ROOT, 'content.tar.gz.b64')

async function countFiles(dir: string): Promise<number> {
  const entries = await readdir(dir, { withFileTypes: true })
  let n = 0
  for (const e of entries) {
    if (e.isDirectory()) n += await countFiles(join(dir, e.name))
    else n++
  }
  return n
}

async function main(): Promise<void> {
  if (!existsSync(join(CONTENT, 'resume.json'))) {
    console.error('未找到 content/resume.json。')
    console.error('仓库只含脱敏示例，请先执行：cp -r content.example content，再填入你的内容。')
    process.exit(1)
  }

  // 用系统 tar（Git Bash / WSL / Linux / macOS 均可用），Windows 默认没有 zip 命令。
  // cwd 设为项目根，用相对路径避免 Windows tar 对绝对路径 -C 的兼容问题。
  execFileSync('tar', ['-czf', 'content.tar.gz', 'content'], { cwd: ROOT, stdio: 'inherit' })

  const size = (await stat(TARBALL)).size
  const b64 = (await readFile(TARBALL)).toString('base64')
  await writeFile(B64FILE, b64, 'utf-8')

  const files = await countFiles(CONTENT)

  console.log()
  console.log(`✓ 已生成 content.tar.gz（${(size / 1024).toFixed(1)} KB，${files} 个文件）`)
  console.log(`✓ Base64 长度：${b64.length} 字符`)
  console.log(`✓ 已写入 content.tar.gz.b64`)

  if (b64.length > 36_000) {
    console.warn()
    console.warn('⚠ Base64 超过 36000 字符，加上膨胀后可能超出 GitHub Secret 的 48KB 上限。')
    console.warn('  建议改用 api 模式（source_type=api）从后端拉取内容。')
  }

  console.log()
  console.log('下一步：')
  console.log('1. 打开 GitHub → Settings → Secrets and variables → Actions')
  console.log('2. 新建 Secret：CONTENT_ZIP_BASE64')
  console.log('3. 粘贴 content.tar.gz.b64 的全部内容')
  console.log('4. 运行 Actions → Deploy to Aliyun ECS，source_type 选 zip')
  console.log()
  console.log('完成后请删除本地文件（含敏感信息）：')
  console.log(`  rm ${TARBALL}`)
  console.log(`  rm ${B64FILE}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
