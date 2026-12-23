import { Bookmark, CircleHelp, History, House, Menu, Settings, SquarePlus, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useId, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { Logo } from '../components/Logo'
import { Sheet } from '../components/Sheet'
import { PageTransition, SkipLink } from './PageTransition'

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

function NavItems({ items, rail, onNavigate, indicator }: { items: Item[]; rail: boolean; onNavigate?: () => void; indicator: string }) {
  const { pathname } = useLocation()
  return (
    <ul className="space-y-1">
      {items.map(({ to, label, icon: Icon, also }) => {
        const active = pathname === to || (!!also && pathname.startsWith(also))
        return (
          <li key={to}>
            <NavLink
              to={to}
              end
              onClick={onNavigate}
              title={rail ? label : undefined}
              aria-current={active ? 'page' : undefined}
              className={`relative isolate flex min-h-12 items-center gap-3.5 rounded-control px-3.5 font-medium transition-colors duration-150 ${active ? 'text-white' : 'text-[#dccff0] hover:bg-white/8 hover:text-white'}`}
            >
              {active && <motion.span layoutId={indicator} className="absolute inset-0 -z-10 rounded-control bg-violet" />}
              <Icon size={21} className="shrink-0" aria-hidden />
              <span className={rail ? 'sr-only lg:not-sr-only' : ''}>{label}</span>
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

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[4.75rem_minmax(0,1fr)] lg:grid-cols-[15.25rem_minmax(0,1fr)]">
      <SkipLink />
      <aside className="no-print on-dark sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-aubergine p-3 md:flex">
        <Link to="/" title="Go to the home page" className="mt-2 mb-8 self-start rounded-control px-1.5">
          <span className="hidden lg:block">
            <Logo />
          </span>
          <span className="lg:hidden">
            <Logo compact />
          </span>
        </Link>
        <nav aria-label="Main" className="flex flex-1 flex-col justify-between gap-6">
          <NavItems items={MAIN} rail indicator={`${id}-side`} />
          <div className="border-t border-white/15 pt-3">
            <NavItems items={SECONDARY} rail indicator={`${id}-side`} />
          </div>
        </nav>
      </aside>

      <header className="no-print on-dark sticky top-0 z-30 flex items-center justify-between bg-aubergine px-4 py-2 md:hidden">
        <Link to="/" title="Go to the home page" className="rounded-control">
          <Logo />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="-mr-2 flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold text-white hover:bg-white/10"
        >
          <Menu size={22} aria-hidden /> Menu
        </button>
      </header>
      <Sheet open={open} onClose={close} title="Menu" placement="left" dark>
        <nav aria-label="Main" className="flex flex-1 flex-col justify-between gap-6">
          <NavItems items={MAIN} rail={false} onNavigate={close} indicator={`${id}-drawer`} />
          <div className="border-t border-white/15 pt-3">
            <NavItems items={SECONDARY} rail={false} onNavigate={close} indicator={`${id}-drawer`} />
          </div>
        </nav>
      </Sheet>

      <PageTransition className="page min-w-0 pt-6 pb-20 md:pt-9 lg:px-10" />
    </div>
  )
}
