import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ComponentType } from 'react'
import { Outlet, RouterProvider, ScrollRestoration, createBrowserRouter } from 'react-router'
import { ToastProvider } from './components/Toast'
import { IS_DEMO } from './config'
import AppLayout from './layouts/AppLayout'
import PublicLayout from './layouts/PublicLayout'
import { DraftProvider } from './lib/draft'
import { retry } from './lib/queries'
import { SettingsProvider } from './lib/settings'
import { ErrorPage, NotFound } from './pages/ErrorPage'
import Home from './pages/Home'

const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default })

function Root() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}

const router = createBrowserRouter([
  {
    Component: Root,
    ErrorBoundary: ErrorPage,
    HydrateFallback: () => null,
    children: [
      {
        Component: PublicLayout,
        children: [
          { index: true, Component: Home },
          { path: 'explore', lazy: page(() => import('./pages/Explore')) },
          { path: 'explore/:id', lazy: async () => ({ Component: (await import('./pages/Report')).PublicReport }) },
          {
            path: 'how-it-works',
            element: (
              <div className="page pt-10 pb-20">
                <Outlet />
              </div>
            ),
            children: [{ index: true, lazy: page(() => import('./pages/HowItWorks')) }],
          },
          ...(IS_DEMO ? [{ path: 'demo/evidence/:reportId/:sourceId', lazy: page(() => import('./pages/DemoEvidence')) }] : []),
          { path: '*', Component: NotFound },
        ],
      },
      {
        Component: AppLayout,
        children: [
          { path: 'dashboard', lazy: page(() => import('./pages/Dashboard')) },
          { path: 'checks/new', lazy: page(() => import('./pages/NewCheck')) },
          { path: 'checks/:id', lazy: page(() => import('./pages/CheckProgress')) },
          { path: 'reports/:id', lazy: async () => ({ Component: (await import('./pages/Report')).PrivateReport }) },
          { path: 'history', lazy: page(() => import('./pages/History')) },
          { path: 'saved', lazy: page(() => import('./pages/Saved')) },
          { path: 'help', lazy: page(() => import('./pages/HowItWorks')) },
          { path: 'settings', lazy: page(() => import('./pages/Settings')) },
        ],
      },
    ],
  },
])

const queryClient = new QueryClient({ defaultOptions: { queries: { retry, staleTime: 5000 } } })

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <DraftProvider>
          <ToastProvider>
            <RouterProvider router={router} />
          </ToastProvider>
        </DraftProvider>
      </SettingsProvider>
    </QueryClientProvider>
  )
}
