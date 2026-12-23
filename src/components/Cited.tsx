import { formatNumber } from '../lib/format'
import type { CitedText } from '../lib/types'
import { t } from '../lib/i18n'

export const sourceAnchor = (n: number) => `source-${n}`

export function Cited({ text, cites = [] }: CitedText) {
  return (
    <>
      {text}
      {cites.map((n) => (
        <a
          key={n}
          href={`#${sourceAnchor(n)}`}
          aria-label={t('Source {n}', { n: formatNumber(n) })}
          onClick={(event) => {
            event.preventDefault()
            const target = document.getElementById(sourceAnchor(n))
            target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
            target?.focus({ preventScroll: true })
          }}
          className="relative ml-1 inline-grid h-5 min-w-5 place-items-center rounded-md bg-tint-2 px-1 align-[0.1em] text-xs font-bold text-brand no-underline tabular-nums transition-colors duration-150 after:absolute after:-inset-1 hover:bg-brand hover:text-white"
        >
          {formatNumber(n)}
        </a>
      ))}
    </>
  )
}
