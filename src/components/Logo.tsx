import { BRAND } from '../config'

const Tick = ({ className }: { className: string }) => (
  <svg viewBox="0 0 48 40" className={`absolute inset-0 size-full ${className}`}>
    <path d="M3 21.500 12.500 17 21 27 16.500 37z" fill="#1f9d6b" />
    <path d="M16.500 37 21 27 35.500 6.500 46 3 23 35z" fill="currentColor" />
    <path d="M16.500 37 21 27l4.500 4.300L23 35z" fill="#0b6e47" />
  </svg>
)

/** The tick draws itself, rests and sweeps off again. A faint copy stays, so the logo is never missing. */
export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return (
    <span aria-hidden className={`relative block ${className}`}>
      <Tick className="opacity-20" />
      <Tick className="tick-draw" />
    </span>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span lang="en" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
      <LogoMark className="size-9 shrink-0" />
      <span className={`transition-opacity duration-200 ${compact ? 'opacity-0' : ''}`}>{BRAND.name}</span>
    </span>
  )
}
