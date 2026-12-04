import type { RouteRecord } from 'vite-react-ssg'
import { Layout } from '../components/Layout'
import { ErrorPage } from '../components/ErrorPage'
import { dataSource } from '../data'
import type { ContentSource, PostSummary, TagCount } from '../data/types'
import { tagSlug } from '../data/tagSlug'
import { HomePage } from '../pages/HomePage'
import { BlogListPage } from '../pages/BlogListPage'
import { BlogPostPage } from '../pages/BlogPostPage'
import { TagsPage } from '../pages/TagsPage'
import { TagPostsPage } from '../pages/TagPostsPage'
import { AboutPage } from '../pages/AboutPage'
import { NotFoundPage } from '../pages/NotFoundPage'

export function collectTags(posts: PostSummary[]): TagCount[] {
  const counts = new Map<string, number>()
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, slug: tagSlug(tag), count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
}

/** 路由的 loader 定义集中在这里，便于 api 模式下替换掉 SSG 的静态 loader。 */
export function createLoaders(source: ContentSource) {
  return {
    home: () => source.getResume(),
    posts: () => source.getPosts(),
    post: async ({ params }: { params: Record<string, string | undefined> }) => {
      const slug = params.slug ?? ''
      const [post, resume, all] = await Promise.all([
        source.getPostBySlug(slug),
        source.getResume(),
        source.getPosts(),
      ])

      // getPosts 已按日期倒序，因此 index-1 是更新的一篇
      const index = all.findIndex((item) => item.slug === slug)
      const newer = index > 0 ? all[index - 1] : null
      const older = index >= 0 && index < all.length - 1 ? all[index + 1] : null

      return { post, authorName: resume.name, older, newer }
    },
    tags: async () => collectTags(await source.getPosts()),
    tagPosts: async ({ params }: { params: Record<string, string | undefined> }) => {
      const slug = params.tag ?? ''
      const posts = await source.getPosts()
      const tags = collectTags(posts)
      const matched = tags.find((item) => item.slug === slug)
      const tag = matched?.tag ?? slug
      return { tag, posts: posts.filter((post) => post.tags.includes(tag)) }
    },
  }
}

const loaders = createLoaders(dataSource)

export const routes: RouteRecord[] = [
  {
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <HomePage />, loader: loaders.home },
      { path: 'blog', element: <BlogListPage />, loader: loaders.posts },
      {
        path: 'blog/:slug',
        element: <BlogPostPage />,
        loader: loaders.post,
        getStaticPaths: async () => {
          const posts = await dataSource.getPosts()
          return posts.map((post) => `blog/${post.slug}`)
        },
      },
      { path: 'tags', element: <TagsPage />, loader: loaders.tags },
      {
        path: 'tags/:tag',
        element: <TagPostsPage />,
        loader: loaders.tagPosts,
        getStaticPaths: async () => {
          const posts = await dataSource.getPosts()
          return collectTags(posts).map(({ slug }) => `tags/${slug}`)
        },
      },
      { path: 'about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
