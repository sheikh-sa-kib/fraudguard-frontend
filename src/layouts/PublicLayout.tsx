import { ArrowRight, Menu } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { Closing } from '../components/Closing'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { Logo } from '../components/Logo'
import { Sheet } from '../components/Sheet'
import { PageTransition, SkipLink } from './PageTransition'
import { t } from '../lib/i18n'
import { useMedia } from '../lib/useMedia'
import { useSmoothWheel } from '../lib/useSmoothWheel'
import { usePending } from '../lib/usePending'

const LINKS = [
  { to: '/explore', label: 'Fact-checks' },
  { to: '/how-it-works', label: 'How it works' },
]

export default function PublicLayout() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const roomy = useMedia('(min-width: 64rem)')
  // The home page opens with a photo that runs under the header.
  const { pathname } = useLocation()
  useSmoothWheel(pathname)
  const over = (usePending() ?? pathname) === '/'
  return (
    <div className="relative flex min-h-dvh flex-col bg-ground">
      <SkipLink />
      <header className={`no-print ${over ? 'on-dark absolute inset-x-0 top-0 z-20 text-white' : 'text-ink'}`}>
        <div className="page flex items-center py-3 md:gap-x-10">
          <Link to="/" className="mr-auto flex min-h-11 items-center rounded-control md:mr-0">
            <Logo />
          </Link>
          <nav aria-label={t('Main')} className="max-md:hidden">
            <ul className="flex items-center">
              {LINKS.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center rounded-control px-3 font-medium md:min-w-31 underline-offset-8 transition-colors ${over ? 'hover:underline' : isActive ? 'text-ink underline decoration-2' : 'text-body hover:text-ink'}`
                    }
                  >
                    {t(link.label)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center md:ml-auto">
            <Link
              to="/dashboard"
              className="flex min-h-11 items-center rounded-control px-3 font-semibold underline-offset-8 hover:underline hover:decoration-2 max-md:hidden"
            >
              {t('Dashboard')}
            </Link>
            <LanguageSwitch place="header" short={!roomy} dark={over} className="ml-3 max-[22.5rem]:hidden" />
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              aria-label={t('Menu')}
              className="-mr-2.5 ml-2 grid size-11 place-items-center rounded-control md:hidden"
            >
              <Menu size={26} aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <Sheet open={open} onClose={close} title={t('Menu')} placement="right" dark>
        <nav aria-label={t('Main')} className="flex flex-1 flex-col justify-between gap-8">
          <ul className="mt-2">
            {[...LINKS, { to: '/dashboard', label: 'Dashboard' }].map((link) => (
              <li key={link.to} className="border-b border-white/15">
                <NavLink to={link.to} onClick={close} className="flex min-h-16 items-center justify-between gap-4 text-2xl font-bold tracking-[-0.02em] text-white aria-[current=page]:text-leaf">
                  {t(link.label)} <ArrowRight size={24} className="shrink-0" aria-hidden />
                </NavLink>
              </li>
            ))}
          </ul>
          <LanguageSwitch place="menu" dark />
        </nav>
      </Sheet>
      <PageTransition className="flex-1" />
      <Closing full={over} />
    </div>
  )
}
