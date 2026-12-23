import { motion, type HTMLMotionProps } from 'motion/react'
import { useEffect, useRef, type CSSProperties, type RefObject } from 'react'

export interface Place {
  style: CSSProperties
  up: boolean
}

const GAP = 6
const EDGE = 8

/**
 * Lines a panel up with its anchor, below it or above it, whichever has room.
 * With `fit: 'cover'` a panel that fits on neither side stays whole and may overlap the anchor.
 */
export function placeBy(anchor: HTMLElement, height: number, minWidth = 0, fit: 'scroll' | 'cover' = 'scroll'): Place {
  const box = anchor.getBoundingClientRect()
  const page = document.documentElement.clientWidth
  const below = window.innerHeight - box.bottom - GAP - EDGE
  const above = box.top - GAP - EDGE
  const width = Math.min(Math.max(box.width, minWidth), page - EDGE * 2)
  // A wider panel shares the anchor's left edge, or its right edge when it would leave the page.
  const left = Math.max(EDGE, box.left + width > page - EDGE ? box.right - width : box.left)
  const up = below < height && above > below
  const room = up ? above : below
  if (room < height && fit === 'cover') return { up: false, style: { left, width, top: Math.max(EDGE, window.innerHeight - height - EDGE) } }
  return {
    up,
    style: {
      left,
      width,
      ...(room < height && { maxHeight: room, overflowY: 'auto' }),
      ...(up ? { bottom: window.innerHeight - box.top + GAP } : { top: box.bottom + GAP }),
    },
  }
}

/** Animated panel in the browser's top layer, so sheets and scroll areas never clip it. Render inside AnimatePresence. */
export function Popover({
  place,
  anchor,
  panelRef,
  onClose,
  className = '',
  style,
  ...props
}: Omit<HTMLMotionProps<'div'>, 'ref'> & {
  place: Place
  anchor: RefObject<HTMLElement | null>
  panelRef?: RefObject<HTMLDivElement | null>
  onClose: () => void
}) {
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const start = anchor.current?.getBoundingClientRect()
    // Close only if the anchor really moved: stray scroll events also fire while a page is loading.
    const onMove = () => {
      const now = anchor.current?.getBoundingClientRect()
      if (!start || !now || (['top', 'left', 'width'] as const).some((side) => Math.abs(now[side] - start[side]) > 1)) close.current()
    }
    window.addEventListener('scroll', onMove, true)
    window.addEventListener('resize', onMove)
    return () => {
      window.removeEventListener('scroll', onMove, true)
      window.removeEventListener('resize', onMove)
    }
  }, [anchor])

  return (
    <motion.div
      ref={(node) => {
        if (panelRef) panelRef.current = node
        if (node && !node.matches(':popover-open')) node.showPopover()
      }}
      popover="manual"
      initial={{ opacity: 0, y: place.up ? 8 : -8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: place.up ? 4 : -4, scale: 0.98, transition: { duration: 0.13 } }}
      style={{ transformOrigin: place.up ? 'bottom' : 'top', ...place.style, ...style }}
      className={`thin-scroll fixed inset-auto m-0 overflow-hidden overscroll-contain rounded-2xl border border-line bg-white text-ink shadow-[0_18px_40px_-12px_rgb(17_23_25/0.28)] ${className}`}
      {...props}
    />
  )
}
