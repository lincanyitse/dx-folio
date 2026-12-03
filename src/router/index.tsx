import type { RouteRecord } from 'vite-react-ssg'
import { Layout } from '../components/Layout'
import { dataSource } from '../data'
import { HomePage } from '../pages/HomePage'
import { BlogListPage } from '../pages/BlogListPage'
import { BlogPostPage } from '../pages/BlogPostPage'
import { AboutPage } from '../pages/AboutPage'
import { NotFoundPage } from '../pages/NotFoundPage'

export const routes: RouteRecord[] = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage />, loader: () => dataSource.getResume() },
      { path: 'blog', element: <BlogListPage />, loader: () => dataSource.getPosts() },
      {
        path: 'blog/:slug',
        element: <BlogPostPage />,
        loader: async ({ params }) => {
          const [post, resume] = await Promise.all([
            dataSource.getPostBySlug(params.slug ?? ''),
            dataSource.getResume(),
          ])
          return { post, authorName: resume.name }
        },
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
