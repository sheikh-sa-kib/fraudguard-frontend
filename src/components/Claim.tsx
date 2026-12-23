import { useInView } from 'motion/react'
import { useRef } from 'react'
import { written } from '../lib/i18n'
import type { Verdict } from '../lib/types'

/**
 * A claim with its verdict drawn on it: struck through when false, underlined when true,
 * dashed when misleading, dotted when unverified. The verdict is always written nearby too.
 * Draws when it scrolls into view, or when `drawn` says so.
 */
export function Claim({ children, verdict, drawn, light = false }: { children: string; verdict?: Verdict; drawn?: boolean; light?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const mark = { 'data-verdict': verdict, 'data-light': light, 'data-drawn': drawn ?? seen }
  if (verdict !== 'false')
    return (
      <span ref={ref} {...mark} className="claim-mark" {...written(children)}>
        {children}
      </span>
    )
  // A background sits behind the letters. To cross them, the line goes on an invisible copy laid over the text.
  return (
    <span ref={ref} className="relative inline-block" {...written(children)}>
      {children}
      <span aria-hidden className="pointer-events-none absolute inset-0 text-transparent [text-shadow:none] before:content-[attr(data-text)] before:claim-mark" data-text={children} {...mark} />
    </span>
  )
}
