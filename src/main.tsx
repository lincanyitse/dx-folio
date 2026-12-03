import { ViteReactSSG } from 'vite-react-ssg'
import '@unocss/reset/tailwind.css'
import 'virtual:uno.css'
import './markdown.css'
import { routes } from './router'

export const createRoot = ViteReactSSG({ routes })
