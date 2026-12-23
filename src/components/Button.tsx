import { LoaderCircle } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'

type Variant = 'primary' | 'secondary' | 'ghost' | 'sweep'

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 font-semibold whitespace-nowrap ' +
  'transition duration-150 ease-out active:scale-[0.985] hover:-translate-y-px ' +
  'disabled:pointer-events-none disabled:opacity-55'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-deep',
  secondary: 'border border-brand bg-white text-brand hover:bg-tint',
  ghost: 'text-brand hover:bg-tint',
  sweep: 'group relative border-2 border-navy bg-white text-navy',
}

/** The same button in navy, uncovered from left to right, so each letter turns white as the edge passes it. */
const Sweep = ({ children }: { children: ReactNode }) => (
  <span aria-hidden className="navy-sweep absolute -inset-0.5 flex items-center justify-center gap-2 rounded-control bg-navy text-white">
    {children}
  </span>
)

export function Button({
  variant = 'primary',
  busy = false,
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: Variant; busy?: boolean }) {
  return (
    <button type={type} className={`${BASE} ${VARIANTS[variant]} ${className}`} disabled={disabled || busy} aria-busy={busy} {...props}>
      {children}
      {variant === 'sweep' && !busy && <Sweep>{children}</Sweep>}
      {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
    </button>
  )
}

export function ButtonLink({ variant = 'primary', className = '', children, ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props}>
      {children}
      {variant === 'sweep' && <Sweep>{children}</Sweep>}
    </Link>
  )
}
