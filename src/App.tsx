import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Layout from './components/Layout'
import Today from './pages/Today'
import Plan from './pages/Plan'
import Book from './pages/Book'
import Problems from './pages/Problems'
import Contests from './pages/Contests'
import Settings from './pages/Settings'
import More from './pages/More'
import NotFound from './pages/NotFound'
import Notebook from './pages/Notebook'

const Chapter = lazy(() => import('./pages/Chapter'))
const Stats = lazy(() => import('./pages/Stats'))

const fallback = <div className="page muted">Loading</div>

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Today /> },
      { path: 'plan', element: <Plan /> },
      { path: 'book', element: <Book /> },
      { path: 'book/:id', element: <Suspense fallback={fallback}><Chapter /></Suspense> },
      { path: 'problems', element: <Problems /> },
      { path: 'contests', element: <Contests /> },
      { path: 'stats', element: <Suspense fallback={fallback}><Stats /></Suspense> },
      { path: 'notebook', element: <Notebook /> },
      { path: 'settings', element: <Settings /> },
      { path: 'more', element: <More /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
