export interface Experience {
  company: string
  role: string
  period: string
  description: string
}

export interface Project {
  name: string
  description: string
  link: string
}

export interface Resume {
  name: string
  title: string
  summary: string
  skills: string[]
  experience: Experience[]
  projects: Project[]
  contacts: Record<string, string>
}

/** 列表页使用的文章摘要，不包含渲染后的 HTML。 */
export interface PostSummary {
  slug: string
  title: string
  date: string
  tags: string[]
  description: string
}

/** 详情页使用的完整文章，包含 markdown-it 渲染后的 HTML。 */
export interface Post extends PostSummary {
  html: string
}

export interface ContentSource {
  getResume(): Promise<Resume>
  getPosts(): Promise<PostSummary[]>
  getPostBySlug(slug: string): Promise<Post | null>
}

/** 标签聚合结果，用于标签云。 */
export interface TagCount {
  tag: string
  slug: string
  count: number
}
