import { SeoHead } from '../components/SeoHead'

export function AboutPage() {
  return (
    <div>
      <SeoHead
        title="关于 · 独阋 Folio"
        description="关于这个站点和它的作者。"
        ogImage="/og/default.png"
      />
      <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-4">关于</h1>
      <div className="space-y-4 text-neutral-700 dark:text-neutral-300 leading-relaxed">
        <p>
          这里是一个用来放置简历与技术随笔的个人站点。内容以 Markdown 与 JSON 维护，
          由前端在构建期或运行时统一读取，页面本身不关心数据来自本地文件还是后端接口。
        </p>
        <p>
          当前站点只包含可运行的骨架：简历、博客列表、文章详情与关于页。更多能力（静态化、 SEO
          结构化数据）会在后续迭代中逐步补上。
        </p>
      </div>
    </div>
  )
}
