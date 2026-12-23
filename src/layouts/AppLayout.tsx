import { Bookmark, CircleHelp, History, House, Menu, PanelLeftClose, PanelLeftOpen, Settings, SquarePlus, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { LanguageSwitch } from '../components/LanguageSwitch'
import { Logo } from '../components/Logo'
import { Sheet } from '../components/Sheet'
import { useSettings } from '../lib/settings'
import { PageTransition, SkipLink } from './PageTransition'
import { t } from '../lib/i18n'
import { useMedia } from '../lib/useMedia'

interface Item {
  to: string
  label: string
  icon: LucideIcon
  /** Other paths that belong to this section. */
  also?: string
}

const MAIN: Item[] = [
  { to: '/dashboard', label: 'Dashboard', icon: House },
  { to: '/checks/new', label: 'New check', icon: SquarePlus },
  { to: '/history', label: 'History', icon: History, also: '/reports/' },
  { to: '/saved', label: 'Saved', icon: Bookmark },
]
const SECONDARY: Item[] = [
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/help', label: 'Help', icon: CircleHelp },
]

const ITEM = 'relative isolate flex min-h-12 w-full items-center gap-3.5 rounded-control px-3.5 font-medium transition-colors duration-150'
const IDLE = 'text-[#c3cccf] hover:bg-white/8 hover:text-white'
/** Labels fade as the sidebar narrows. They stay in the page, so screen readers still get them. */
const label = (rail: boolean) => `whitespace-nowrap transition-opacity duration-200 ${rail ? 'opacity-0' : ''}`

function NavItems({ items, rail, onNavigate, indicator }: { items: Item[]; rail: boolean; onNavigate?: () => void; indicator: string }) {
  const { pathname } = useLocation()
  return (
    <ul className="space-y-1">
      {items.map(({ to, label: name, icon: Icon, also }) => {
        const active = pathname === to || (!!also && pathname.startsWith(also))
        return (
          <li key={to}>
            <NavLink
              to={to}
              end
              onClick={onNavigate}
              title={rail ? t(name) : undefined}
              aria-current={active ? 'page' : undefined}
              className={`${ITEM} ${active ? 'text-ink' : IDLE}`}
            >
              {active && <motion.span layoutId={indicator} className="absolute inset-0 -z-10 rounded-control bg-white" />}
              <Icon size={21} className="shrink-0" aria-hidden />
              <span className={label(rail)}>{t(name)}</span>
            </NavLink>
          </li>
        )
      })}
    </ul>
  )
}

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const id = useId()
  const close = () => setOpen(false)
  const { settings, update } = useSettings()
  const isWide = useMedia('(width >= 68.75rem)')
  // Tablets start with the narrow sidebar. On wider screens the choice is remembered.
  const [openOnTablet, setOpenOnTablet] = useState(false)
  const rail = isWide ? settings.sidebarCollapsed : !openOnTablet
  const toggle = () => (isWide ? update({ sidebarCollapsed: !rail }) : setOpenOnTablet(rail))
  const ToggleIcon = rail ? PanelLeftOpen : PanelLeftClose

  return (
    <div className={`min-h-dvh transition-[grid-template-columns] duration-300 ease-out md:grid md:gap-2 md:bg-canvas md:p-2 print:block print:bg-white print:p-0 ${rail ? 'md:grid-cols-[4.75rem_minmax(0,1fr)]' : 'md:grid-cols-[15.25rem_minmax(0,1fr)]'}`}>
      <SkipLink />
      <aside className="no-print on-dark thin-scroll sticky top-2 z-30 hidden h-[calc(100dvh-1rem)] flex-col overflow-x-hidden overflow-y-auto rounded-capsule bg-night p-3 text-white md:flex">
        {/* The button sits beside the name, and drops below the mark when only icons fit. */}
        <div className={`relative mt-2 mb-6 shrink-0 transition-[height] duration-300 ease-out ${rail ? 'h-24' : 'h-10'}`}>
          <Link to="/" title={t('Go to the home page')} className="flex h-10 w-fit max-w-full items-center overflow-hidden rounded-control px-1.5">
            <Logo compact={rail} />
          </Link>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={!rail}
            aria-label={rail ? t('Show sidebar') : t('Hide sidebar')}
            className={`absolute grid size-10 place-items-center rounded-control transition-[top,right,color,background-color] duration-300 ease-out ${IDLE} ${rail ? 'top-13 right-[7.5px]' : 'top-0 right-0'}`}
          >
            <ToggleIcon size={21} aria-hidden />
          </button>
        </div>
        <nav aria-label={t('Main')} className="flex flex-1 flex-col justify-between gap-6">
          <NavItems items={MAIN} rail={rail} indicator={`${id}-side`} />
          <div className="border-t border-white/15 pt-3">
            <LanguageSwitch place="sidebar" dark short={rail} upright={rail} className="mb-2" />
            <NavItems items={SECONDARY} rail={rail} indicator={`${id}-side`} />
          </div>
        </nav>
      </aside>

      <header className="no-print on-dark sticky top-3 z-30 mx-3 mt-3 flex items-center justify-between rounded-capsule bg-night text-white py-1.5 pr-2 pl-4 before:absolute before:-inset-x-3 before:-top-3 before:h-3 before:bg-white shadow-[0_10px_24px_-12px_rgb(17_23_25/0.5)] md:hidden">
        <Link to="/" title={t('Go to the home page')} className="flex min-h-11 items-center rounded-control">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="flex min-h-11 items-center gap-2 rounded-control px-4 font-semibold text-white hover:bg-white/10"
        >
          <Menu size={22} aria-hidden /> {t('Menu')}
        </button>
      </header>
      <Sheet open={open} onClose={close} title={t('Menu')} placement="left" dark>
        <nav aria-label={t('Main')} className="flex flex-1 flex-col justify-between gap-6">
          <NavItems items={MAIN} rail={false} onNavigate={close} indicator={`${id}-drawer`} />
          <div className="border-t border-white/15 pt-3">
            <LanguageSwitch place="menu" dark className="mb-2" />
            <NavItems items={SECONDARY} rail={false} onNavigate={close} indicator={`${id}-drawer`} />
          </div>
        </nav>
      </Sheet>

      <div className="min-w-0 md:rounded-capsule md:bg-white">
        <PageTransition className="page max-w-none pt-6 pb-20 md:pt-9 lg:px-10" />
      </div>
      {/* Keeps the panel's rounded edge in place while the page scrolls behind it, so the window stays the scroller. */}
      <div
        aria-hidden
        className={`no-print pointer-events-none fixed inset-y-2 right-2 z-20 hidden rounded-capsule border border-line shadow-[0_0_0_100vmax_var(--color-canvas)] transition-[left] duration-300 ease-out md:block ${rail ? 'left-[5.75rem]' : 'left-[16.25rem]'}`}
      />
    </div>
  )
}
