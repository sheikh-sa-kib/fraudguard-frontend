import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ComponentType } from 'react'
import { Outlet, RouterProvider, ScrollRestoration, createBrowserRouter, useLocation } from 'react-router'
import { PageSkeleton, ScreenSkeleton, pageFor } from './components/Skeletons'
import { ToastProvider } from './components/Toast'
import { IS_DEMO } from './config'
import AppLayout from './layouts/AppLayout'
import PublicLayout from './layouts/PublicLayout'
import { DraftProvider } from './lib/draft'
import { t } from './lib/i18n'
import { retry } from './lib/queries'
import { SettingsProvider } from './lib/settings'
import { LanguageProvider, localized } from './lib/useLanguage'
import { usePending } from './lib/usePending'
import { ErrorPage, NotFound } from './pages/ErrorPage'
import Home from './pages/Home'

/** Shown in a page's place while its code downloads on the first visit. */
const HydrateFallback = () => <PageSkeleton pathname={useLocation().pathname} label={t('Loading')} />

const page = (load: () => Promise<{ default: ComponentType }>) => ({
  HydrateFallback,
  lazy: async () => ({ Component: localized((await load()).default) }),
})

const isApp = (pathname: string) => pageFor(pathname)?.shell === 'app'

function Root() {
  const { pathname } = useLocation()
  const pending = usePending()
  // Moving between the public site and the dashboard changes the whole screen.
  const leaving = pending && isApp(pending) !== isApp(pathname)
  return (
    <>
      {leaving ? <ScreenSkeleton pathname={pending} label={t('Loading')} /> : <Outlet />}
      <ScrollRestoration />
    </>
  )
}

const router = createBrowserRouter([
  {
    Component: Root,
    ErrorBoundary: localized(ErrorPage),
    children: [
      {
        Component: localized(PublicLayout),
        children: [
          { index: true, Component: localized(Home) },
          { path: 'explore', ...page(() => import('./pages/Explore')) },
          { path: 'explore/:id', ...page(async () => ({ default: (await import('./pages/Report')).PublicReport })) },
          {
            path: 'how-it-works',
            element: (
              <div className="page pt-10 pb-20">
                <Outlet />
              </div>
            ),
            children: [{ index: true, ...page(() => import('./pages/HowItWorks')) }],
          },
          ...(IS_DEMO ? [{ path: 'demo/evidence/:reportId/:sourceId', ...page(() => import('./pages/DemoEvidence')) }] : []),
          { path: '*', Component: localized(NotFound) },
        ],
      },
      {
        Component: localized(AppLayout),
        children: [
          { path: 'dashboard', ...page(() => import('./pages/Dashboard')) },
          { path: 'checks/new', ...page(() => import('./pages/NewCheck')) },
          { path: 'checks/:id', ...page(() => import('./pages/CheckProgress')) },
          { path: 'reports/:id', ...page(async () => ({ default: (await import('./pages/Report')).PrivateReport })) },
          { path: 'history', ...page(() => import('./pages/History')) },
          { path: 'saved', ...page(() => import('./pages/Saved')) },
          { path: 'help', ...page(() => import('./pages/HowItWorks')) },
          { path: 'settings', ...page(() => import('./pages/Settings')) },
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
          <LanguageProvider>
            <ToastProvider>
              <RouterProvider router={router} />
            </ToastProvider>
          </LanguageProvider>
        </DraftProvider>
      </SettingsProvider>
    </QueryClientProvider>
  )
}
