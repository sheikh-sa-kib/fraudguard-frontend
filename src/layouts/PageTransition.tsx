import { motion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { PageSkeleton } from '../components/Skeletons'
import { t } from '../lib/i18n'
import { usePending } from '../lib/usePending'

/** Fades new pages in and moves focus to the content after navigation. */
export function PageTransition({ className = '' }: { className?: string }) {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const previous = useRef(pathname)

  const pending = usePending()
  // A page that takes over from its skeleton is already in place, so it doesn't fade in again.
  const [replaced, setReplaced] = useState<string>()
  if (pending && pending !== replaced) setReplaced(pending)

  useLayoutEffect(() => {
    if (pending) window.scrollTo(0, 0)
  }, [pending])

  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <main id="main" ref={main} tabIndex={-1} className={`outline-none ${className}`}>
      {pending ? (
        <PageSkeleton pathname={pending} label={t('Loading')} />
      ) : (
        <motion.div key={pathname} initial={replaced === pathname ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Outlet />
        </motion.div>
      )}
    </main>
  )
}

export function SkipLink() {
  return (
    <a
      href="#main"
      onClick={(event) => {
        event.preventDefault()
        document.getElementById('main')?.focus()
      }}
      className="fixed top-2 left-2 z-50 -translate-y-20 rounded-control bg-white px-4 py-3 font-semibold text-brand shadow-lg focus:translate-y-0"
    >
      {t('Skip to content')}
    </a>
  )
}
