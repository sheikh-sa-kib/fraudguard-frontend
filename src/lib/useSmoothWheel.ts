import { useLayoutEffect } from 'react'
import { useStill } from './useMedia'

/** How long the page takes to settle after a turn of the wheel. */
const GLIDE_MS = 95
const LINE = 40

/** Something under the pointer that scrolls by itself, such as a long text box, keeps its own wheel. */
function scrollsItself(target: EventTarget | null, by: number) {
  for (let at = target instanceof Element ? target : null; at && at !== document.body && at !== document.documentElement; at = at.parentElement) {
    if (at.scrollHeight <= at.clientHeight + 1 || !/auto|scroll/.test(getComputedStyle(at).overflowY)) continue
    if (by < 0 ? at.scrollTop > 0 : at.scrollTop + at.clientHeight < at.scrollHeight - 1) return true
  }
  return false
}

/**
 * Turns the steps of a mouse wheel into one continuous glide. Touch, trackpads, the keyboard and the scrollbar already
 * move smoothly and are left alone. Starts again on every page, so a glide never carries over.
 */
export function useSmoothWheel(page: string) {
  const still = useStill()
  useLayoutEffect(() => {
    if (still) return
    let frame = 0
    let goal = 0
    let at = 0
    let last = 0
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const glide = (now: number) => {
      // Something else moved the page, for example a link to a part of it.
      if (Math.abs(scrollY - at) > 2) return stop()
      // A frame's time can be a little before the turn of the wheel that asked for it.
      const passed = Math.max(0, Math.min(now - last, 50))
      const next = at + (goal - at) * (1 - Math.exp(-passed / GLIDE_MS))
      last = now
      const done = Math.abs(goal - next) < 0.5
      at = done ? goal : next
      window.scrollTo({ top: at, behavior: 'instant' })
      frame = done ? 0 : requestAnimationFrame(glide)
    }
    const wheel = (event: WheelEvent) => {
      const by = event.deltaY * (event.deltaMode === 1 ? LINE : event.deltaMode === 2 ? innerHeight : 1)
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey || !by || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      // Small amounts come from a trackpad.
      if (!frame && Math.abs(by) < 50) return
      if (document.querySelector('dialog[open]') || scrollsItself(event.target, by)) return stop()
      event.preventDefault()
      if (!frame) {
        at = goal = scrollY
        last = performance.now()
        frame = requestAnimationFrame(glide)
      }
      const end = document.documentElement.scrollHeight - innerHeight
      // Turning back answers at once instead of finishing the old direction first.
      if (Math.sign(by) !== Math.sign(goal - at)) goal = at
      goal = Math.max(0, Math.min(end, goal + by))
    }
    addEventListener('wheel', wheel, { passive: false })
    addEventListener('pointerdown', stop)
    addEventListener('keydown', stop)
    return () => {
      stop()
      removeEventListener('wheel', wheel)
      removeEventListener('pointerdown', stop)
      removeEventListener('keydown', stop)
    }
  }, [page, still])
}
