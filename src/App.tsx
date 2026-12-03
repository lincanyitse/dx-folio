import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { routes } from './router'

// TODO: 接入 SSG 时改为 ViteReactSSG({ routes })，由 vite-react-ssg 接管路由与预渲染。
const router = createBrowserRouter(routes)

export function App() {
  return <RouterProvider router={router} />
}
