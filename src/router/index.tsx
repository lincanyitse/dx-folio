import type { RouteRecord } from 'vite-react-ssg'
import { Layout } from '../components/Layout'
import { ErrorPage } from '../components/ErrorPage'
import { dataSource } from '../data'
import type { ContentSource } from '../data/types'
import { HomePage } from '../pages/HomePage'
import { BlogListPage } from '../pages/BlogListPage'
import { BlogPostPage } from '../pages/BlogPostPage'
import { AboutPage } from '../pages/AboutPage'
import { NotFoundPage } from '../pages/NotFoundPage'

/** 路由的 loader 定义集中在这里，便于 api 模式下替换掉 SSG 的静态 loader。 */
export function createLoaders(source: ContentSource) {
  return {
    home: () => source.getResume(),
    posts: () => source.getPosts(),
    post: async ({ params }: { params: Record<string, string | undefined> }) => {
      const [post, resume] = await Promise.all([
        source.getPostBySlug(params.slug ?? ''),
        source.getResume(),
      ])
      return { post, authorName: resume.name }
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
      { path: 'about', element: <AboutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
