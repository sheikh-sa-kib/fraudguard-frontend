import { LoaderCircle } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Link } from 'react-router'

type Variant = 'primary' | 'secondary' | 'ghost'

const BASE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-5 font-semibold whitespace-nowrap ' +
  'transition duration-150 ease-out active:scale-[0.985] hover:-translate-y-px ' +
  'disabled:pointer-events-none disabled:opacity-55'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-violet text-white hover:bg-violet-deep',
  secondary: 'border border-violet bg-white text-violet hover:bg-lavender',
  ghost: 'text-violet hover:bg-lavender',
}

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
      {busy && <LoaderCircle size={18} className="animate-spin" aria-hidden />}
    </button>
  )
}

export function ButtonLink({ variant = 'primary', className = '', ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${BASE} ${VARIANTS[variant]} ${className}`} {...props} />
}
