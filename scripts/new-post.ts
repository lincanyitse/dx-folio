import { createInterface } from 'node:readline'
import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tagSlug } from '../shared/tag.ts'

const ROOT = process.cwd()
const POSTS_DIR = join(ROOT, 'content', 'posts')
const TAG_SLUGS_FILE = join(ROOT, 'shared', 'tag-slugs.json')

const rl = createInterface({ input: process.stdin, output: process.stdout })

function question(prompt: string): Promise<string> {
  return new Promise((resolve) => rl.question(prompt, resolve))
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function timestampSlug(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const rand = Math.random().toString(36).slice(2, 6)
  return `post-${y}${m}${d}-${rand}`
}

function isValidSlug(s: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)
}

async function ensureUniqueSlug(base: string): Promise<string> {
  let slug = base
  let n = 2
  while (existsSync(join(POSTS_DIR, `${slug}.md`))) {
    slug = `${base}-${n}`
    n++
  }
  return slug
}

async function registerTagSlugs(tags: string[]): Promise<string[]> {
  const raw = await readFile(TAG_SLUGS_FILE, 'utf-8')
  const map: Record<string, string> = JSON.parse(raw)
  const added: string[] = []

  for (const tag of tags) {
    if (map[tag]) continue
    const slug = tagSlug(tag)
    if (slug.startsWith('tag-')) {
      // 未登记的中文标签，提示用户
      const custom = await question(`  标签「${tag}」未登记 slug，请输入（留空跳过）：`)
      if (custom && isValidSlug(custom)) {
        map[tag] = custom
        added.push(`${tag} → ${custom}`)
      }
    }
  }

  if (added.length > 0) {
    const sorted = Object.fromEntries(
      Object.entries(map).sort(([a], [b]) => a.localeCompare(b, 'zh-CN')),
    )
    await writeFile(TAG_SLUGS_FILE, JSON.stringify(sorted, null, 2) + '\n', 'utf-8')
  }

  return added
}

async function main(): Promise<void> {
  console.log('创建新文章\n')

  const title = await question('标题：')
  if (!title.trim()) {
    console.error('标题不能为空')
    process.exit(1)
  }

  const tagsInput = await question('标签（逗号分隔）：')
  const tags = tagsInput
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean)

  const description = await question('摘要：')

  // Slug：用户可自定义，留空则根据标题生成或退化为时间戳
  let slug = await question('Slug（留空自动生成）：')
  if (!slug) {
    const ascii = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
    slug = ascii || timestampSlug()
  }
  if (!isValidSlug(slug)) {
    console.error('Slug 只能包含小写字母、数字和连字符')
    process.exit(1)
  }
  slug = await ensureUniqueSlug(slug)

  const publish = await question('立即发布？(y/N)：')
  const draft = publish.trim().toLowerCase() !== 'y'

  const frontmatter = `---
title: ${title}
date: ${today()}
tags: [${tags.join(', ')}]
description: ${description}
draft: ${draft}
---

在这里写正文。
`

  const filePath = join(POSTS_DIR, `${slug}.md`)
  await writeFile(filePath, frontmatter, 'utf-8')

  console.log(`\n✓ 已创建 content/posts/${slug}.md`)

  const added = await registerTagSlugs(tags)
  for (const line of added) {
    console.log(`✓ 已登记标签映射：${line}`)
  }

  if (draft) {
    console.log('✓ 草稿模式，发布时把 draft: true 改为 false')
  }

  rl.close()
}

main().catch((err) => {
  console.error(err)
  rl.close()
  process.exit(1)
})
