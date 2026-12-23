import { BRAND } from '../config'

export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden>
      <path d="M3 21.500 12.500 17 21 27 16.500 37z" fill="#A974F5" />
      <path d="M16.500 37 21 27 35.500 6.500 46 3 23 35z" fill="#D9C2FF" />
      <path d="M16.500 37 21 27l4.500 4.300L23 35z" fill="#7D3FD6" />
    </svg>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-white">
      <LogoMark className="size-9 shrink-0" />
      <span className={`transition-opacity duration-200 ${compact ? 'opacity-0' : ''}`}>{BRAND.name}</span>
    </span>
  )
}
