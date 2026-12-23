import { Link, NavLink } from 'react-router'
import { Logo } from '../components/Logo'
import { BRAND, IS_DEMO } from '../config'
import { PageTransition, SkipLink } from './PageTransition'

const LINKS = [
  { to: '/explore', label: 'Fact-checks' },
  { to: '/how-it-works', label: 'How it works' },
]

export default function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <header className="no-print on-dark bg-aubergine text-white">
        <div className="page flex flex-wrap items-center justify-between gap-x-4 border-b border-white/15 py-3 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Link to="/" className="justify-self-start rounded-control">
            <Logo />
          </Link>
          <nav aria-label="Main" className="max-md:order-3 max-md:-mx-3 max-md:w-full">
            <ul className="flex md:gap-3">
              {LINKS.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center rounded-control px-3 font-medium underline-offset-8 transition-colors hover:text-white ${isActive ? 'text-white underline decoration-2' : 'text-[#dccff0]'}`
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <Link
            to="/dashboard"
            className="flex min-h-11 items-center justify-self-end rounded-control border border-white/40 px-4 font-semibold transition-colors duration-150 hover:bg-white hover:text-aubergine"
          >
            Dashboard
          </Link>
        </div>
      </header>
      <PageTransition className="flex-1" />
      <footer className="no-print border-t border-line bg-surface">
        <div className="page flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-8 text-sm">
          <p className="max-w-prose">
            {BRAND.name} shows its evidence so you can judge for yourself. No automated check is always right.
            {IS_DEMO && ' All fact-checks shown here are fictional samples.'}
          </p>
          <nav aria-label="Footer" className="flex gap-6">
            {LINKS.map((link) => (
              <Link key={link.to} to={link.to} className="link py-2">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  )
}
