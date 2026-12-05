import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Resvg } from '@resvg/resvg-js'
import type { ReactNode } from 'react'
import satori from 'satori'

const WIDTH = 1200
const HEIGHT = 630
const FONT_DIR = 'node_modules/@fontsource-variable/noto-sans-sc/files'
const FONT_FAMILY = 'Noto Sans SC'

interface SatoriStyle {
  [key: string]: string | number
}

interface SatoriElement {
  type: string
  props: {
    style: SatoriStyle
    children?: SatoriElement | SatoriElement[] | string
  }
}

interface FontFace {
  name: string
  data: Buffer
  weight: 400
  style: 'normal'
}

let fontsPromise: Promise<FontFace[]> | null = null

/** Noto Sans SC 按 unicode-range 切成 101 个分片，全部作为 fallback 载入。 */
function loadFonts(): Promise<FontFace[]> {
  fontsPromise ??= (async () => {
    const files = (await readdir(FONT_DIR)).filter((file) => file.endsWith('.woff2'))
    return Promise.all(
      files.map(async (file) => ({
        name: FONT_FAMILY,
        data: await readFile(join(FONT_DIR, file)),
        weight: 400 as const,
        style: 'normal' as const,
      })),
    )
  })()
  return fontsPromise
}

function el(
  type: string,
  style: SatoriStyle,
  children: SatoriElement | SatoriElement[] | string,
): SatoriElement {
  // satori 要求每个多子节点容器显式声明 display:flex，否则子节点会被丢弃
  return { type, props: { style: { display: 'flex', ...style }, children } }
}

function buildMarkup({
  title,
  siteName,
  siteUrl,
}: {
  title: string
  siteName: string
  siteUrl: string
}): SatoriElement {
  const footer = el(
    'div',
    { justifyContent: 'space-between', alignItems: 'center', width: '100%' },
    [
      el('div', { fontSize: 26, color: '#a1a1aa' }, siteUrl.replace(/^https?:\/\//, '')),
      el('div', { width: '96px', height: '6px', backgroundColor: '#71717a' }, ''),
    ],
  )

  return el(
    'div',
    {
      flexDirection: 'column',
      justifyContent: 'space-between',
      width: '100%',
      height: '100%',
      boxSizing: 'border-box',
      backgroundColor: '#0f0f10',
      padding: '72px 80px',
      fontFamily: FONT_FAMILY,
    },
    [
      el('div', { fontSize: 30, color: '#a1a1aa', letterSpacing: '0.08em' }, siteName),
      el(
        'div',
        {
          fontSize: 68,
          fontWeight: 700,
          lineHeight: 1.35,
          color: '#f5f5f5',
          maxHeight: '270px',
          overflow: 'hidden',
        },
        title,
      ),
      footer,
    ],
  )
}

/**
 * 生成一张 PNG。任何失败都抛出，由调用方决定是否中断。
 */
export async function renderOgPng({
  title,
  siteName,
  siteUrl,
}: {
  title: string
  siteName: string
  siteUrl: string
}): Promise<Buffer> {
  const fonts = await loadFonts()
  const svg = await satori(buildMarkup({ title, siteName, siteUrl }) as ReactNode, {
    width: WIDTH,
    height: HEIGHT,
    fonts,
  })
  return new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng()
}

/**
 * 批量生成 OG 图。单张失败只记 warn，不影响其余，也不阻断构建。
 * 返回成功生成的数量。
 */
export async function generateOgImages({
  posts,
  siteName,
  siteUrl,
  outDir,
}: {
  posts: { slug: string; title: string }[]
  siteName: string
  siteUrl: string
  outDir: string
}): Promise<number> {
  const ogDir = join(outDir, 'og')
  await mkdir(ogDir, { recursive: true })

  let ok = 0

  const targets = [
    { file: 'default.png', title: siteName },
    ...posts.map((post) => ({ file: `${post.slug}.png`, title: post.title })),
  ]

  for (const target of targets) {
    try {
      const png = await renderOgPng({ title: target.title, siteName, siteUrl })
      await writeFile(join(ogDir, target.file), png)
      ok++
    } catch (error) {
      console.warn(
        `[og] 生成 ${target.file} 失败：${error instanceof Error ? error.message : String(error)}`,
      )
    }
  }

  if (ok === 0) {
    console.warn('[og] 所有 OG 图生成失败，页面将引用不存在的图片')
  }

  console.log(`[static-files] og images generated: ${ok}/${targets.length}`)
  return ok
}
