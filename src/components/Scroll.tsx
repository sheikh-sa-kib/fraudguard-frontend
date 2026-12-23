import { cubicBezier, motion, useAnimationFrame, useMotionValue, useScroll, useTransform, type MotionValue } from 'motion/react'
import { Fragment, useRef, type ReactNode } from 'react'
import { useStill } from '../lib/useMedia'

/** Quick to start and gentle to land, for everything that arrives while scrolling. */
const ease = cubicBezier(0.22, 0.8, 0.36, 1)

/** A photo that moves a little slower than its frame as the page scrolls. The parent needs a height and `overflow-hidden`. */
export function DriftPhoto({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const frame = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-7%', '7%'])
  const still = useStill()
  return (
    <div ref={frame} className="relative size-full">
      <motion.img src={src} alt={alt} style={still ? undefined : { y }} className={`absolute inset-x-0 -top-[9%] h-[118%] will-change-transform w-full object-cover ${className}`} />
    </div>
  )
}

/** Raises its content into place the first time it is scrolled to. */
export function Rise({ children, order = 0, className = '' }: { children: ReactNode; order?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay: order * 0.09, ease: [0.22, 1, 0.36, 1] }}
      className={`rise ${className}`}
    >
      {children}
    </motion.div>
  )
}

function Word({ children, at, progress }: { children: string; at: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, at, [0.22, 1])
  return <motion.span style={{ opacity }}>{children} </motion.span>
}

const REST = 140

/**
 * Runs from 0 to 1 as the page is scrolled through something, and back again on the way up.
 * It takes at least `seconds`, so a quick flick doesn't skip it, and when scrolling stops partway it finishes by itself.
 * `position` is how far through the page is, from 0 to 1. `shown` says whether there is anything on screen to finish.
 */
export function usePlayed(seconds: number, position: () => number, shown = () => position() > 0) {
  const played = useMotionValue(0)
  // Trails a little behind, which rounds off every start, stop and turn.
  const smooth = useMotionValue(0)
  const state = useRef({ top: 0, movedAt: 0, goal: 0, turn: null as null | { position: number; played: number } })
  useAnimationFrame((time, delta) => {
    const now = state.current
    if (scrollY !== now.top) {
      const up = scrollY < now.top
      now.top = scrollY
      now.movedAt = time
      const at = position()
      if (up) {
        // Goes back from wherever it had got to, reaching 0 together with the page.
        now.turn ??= { position: at, played: played.get() }
        now.goal = now.turn.position ? now.turn.played * Math.min(1, at / now.turn.position) : 0
      } else {
        now.turn = null
        now.goal = Math.max(now.goal, at)
      }
    } else if (now.goal < 1 && time - now.movedAt > REST && shown()) {
      now.turn = null
      now.goal = 1
    }
    // A tab that was in the background reports one very long frame.
    const passed = Math.min(delta, 50)
    const gap = now.goal - played.get()
    if (gap) {
      const step = (passed / 1000 / seconds) * (gap < 0 ? 2 : 1)
      played.set(Math.abs(gap) <= step ? now.goal : played.get() + Math.sign(gap) * step)
    }
    const behind = played.get() - smooth.get()
    if (behind) smooth.set(Math.abs(behind) < 0.001 ? played.get() : smooth.get() + behind * (1 - Math.exp(-passed / 80)))
  })
  return smooth
}

/** Whether enough of an element is on screen that leaving it empty would look broken. */
export function onScreen(element: Element | null) {
  if (!element) return false
  const { top, bottom } = element.getBoundingClientRect()
  return top < innerHeight * 0.8 && bottom > 0
}

/** Comes up while `progress` goes from `from` to `from + length`, and leaves again when it goes back. */
export function Step({
  progress,
  from,
  length = 0.14,
  className = '',
  children,
}: {
  progress: MotionValue<number>
  from: number
  length?: number
  className?: string
  children: ReactNode
}) {
  const range = [from, from + length]
  const opacity = useTransform(progress, range, [0, 1], { ease })
  const y = useTransform(progress, range, [28, 0], { ease })
  return (
    <motion.div style={{ opacity, y }} className={`rise ${className}`}>
      {children}
    </motion.div>
  )
}

function RisingWord({ children, at, progress }: { children: string; at: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, at, [0, 1], { ease })
  const y = useTransform(progress, at, ['0.35em', '0em'], { ease })
  return (
    <motion.span style={{ opacity, y }} className="inline-block">
      {children}
    </motion.span>
  )
}

/** Words that arrive one after another while `progress` goes from `from` to `to`, and leave in reverse. */
export function RisingWords({ children, progress, from, to }: { children: string; progress: MotionValue<number>; from: number; to: number }) {
  const words = children.split(' ')
  // Each word starts while the one before it is still settling.
  const share = (to - from) / (words.length + 1)
  return words.map((word, index) => (
    <Fragment key={index}>
      <RisingWord progress={progress} at={[from + index * share, from + (index + 2) * share]}>
        {word}
      </RisingWord>{' '}
    </Fragment>
  ))
}

/** Large text whose words come up one by one as it is read down the page, or as `progress` runs from 0 to `until`. */
export function ReadAlong({
  children,
  progress,
  until = 1,
  className = '',
}: {
  children: string
  progress?: MotionValue<number>
  until?: number
  className?: string
}) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'end 0.6'] })
  const own = usePlayed(0.9, () => scrollYProgress.get())
  const words = children.split(' ')
  if (useStill()) return <p className={className}>{children}</p>
  return (
    <p ref={ref} className={className}>
      {words.map((word, index) => (
        <Word key={index} at={[(index / words.length) * until, ((index + 1) / words.length) * until]} progress={progress ?? own}>
          {word}
        </Word>
      ))}
    </p>
  )
}
