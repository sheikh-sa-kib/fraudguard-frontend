import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'

/** Fades new pages in and moves focus to the content after navigation. */
export function PageTransition({ className = '' }: { className?: string }) {
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const previous = useRef(pathname)

  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <main id="main" ref={main} tabIndex={-1} className={`outline-none ${className}`}>
      <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <Outlet />
      </motion.div>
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
      className="fixed top-2 left-2 z-50 -translate-y-20 rounded-control bg-white px-4 py-3 font-semibold text-violet shadow-lg focus:translate-y-0"
    >
      Skip to content
    </a>
  )
}
