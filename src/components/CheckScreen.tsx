import { ArrowDown } from 'lucide-react'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { t } from '../lib/i18n'
import { useStill } from '../lib/useMedia'
import { usePlayed } from './Scroll'

const HEADING = 'min-h-[2lh] content-end max-w-[13ch] text-[clamp(2.75rem,8.4vw,8.5rem)] leading-[1.02] font-extrabold tracking-[-0.045em]'

/** The question, with its last words blocked out like a line removed from a document. The block slides off as you scroll. */
function Question({ cover }: { cover?: MotionValue<number> }) {
  const question = t('What did the post leave out?')
  const missing = t('leave out?')
  const start = question.lastIndexOf(missing)
  if (!cover || start < 0) return <h1 className={HEADING}>{question}</h1>
  return (
    <h1 className={HEADING}>
      {question.slice(0, start)}
      <span className="relative inline-block whitespace-nowrap">
        {missing}
        <motion.span aria-hidden style={{ scaleX: cover }} className="absolute -inset-x-[0.06em] -top-[0.1em] bottom-0 origin-right bg-navy" />
      </span>
    </h1>
  )
}

/**
 * The first screen is the photo alone. Scrolling lifts it away from a white screen that was waiting behind it,
 * which fills in, holds for a moment and then scrolls on with the page.
 */
export function CheckScreen({ hero, children }: { hero: ReactNode; children: ReactNode }) {
  const still = useStill()
  const [screen, setScreen] = useState(1)
  const { scrollY } = useScroll()

  useEffect(() => {
    const measure = () => setScreen(innerHeight)
    measure()
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  }, [])

  // Counted in screens: at 1 the photo has just left.
  const at = (from: number, to: number) => [from * screen, to * screen]
  const cue = useTransform(scrollY, at(0.04, 0.22), [1, 0])
  // The white screen fills in from halfway through the photo leaving until just after it has left.
  const progress = usePlayed(1.1, () => Math.min(1, Math.max(0, (scrollY.get() / screen - 0.5) / 0.8)))
  const headingOpacity = useTransform(progress, [0, 0.55], [0, 1])
  const headingY = useTransform(progress, [0, 0.62], [90, 0])
  const formOpacity = useTransform(progress, [0.38, 0.78], [0, 1])
  const formY = useTransform(progress, [0.38, 0.82], [60, 0])
  const cover = useTransform(progress, [0.6, 1], [1, 0])

  const reveal = (smooth: boolean) => {
    const top = still ? innerHeight : innerHeight * 1.32
    if (scrollY.get() < top) window.scrollTo({ top, behavior: smooth && !still ? 'smooth' : 'instant' })
  }

  return (
    <section className="relative">
      <div className="relative z-10">
        {hero}
        {/* Darkens the corner behind the arrow. On phones the photo is already dark there. */}
        <div aria-hidden className="pointer-events-none absolute bottom-0 left-0 h-56 w-96 max-w-full max-md:hidden bg-[radial-gradient(ellipse_at_bottom_left,rgb(0_0_0/0.85),rgb(0_0_0/0.55)_40%,transparent_72%)]" />
        <motion.button
          type="button"
          aria-label={t('Scroll down')}
          onClick={() => reveal(true)}
          style={{ opacity: cue }}
          className="absolute bottom-4 left-4 z-20 -ml-2.5 grid size-11 place-items-center rounded-control text-white md:bottom-6 md:left-(--page)"
        >
          {/* The shadow separates it from a busy photo. */}
          <ArrowDown size={24} strokeWidth={2.5} className="falling drop-shadow-[0_0_3px_rgb(0_0_0/0.9)]" aria-hidden />
        </motion.button>
      </div>
      <div className={still ? '' : '-mt-[100svh] h-[245svh]'}>
        <div className="sticky top-0 flex min-h-svh items-center bg-white">
          <div className="page w-full py-10">
            <motion.div style={still ? undefined : { opacity: headingOpacity, y: headingY }}>
              <Question cover={still ? undefined : cover} />
            </motion.div>
            <motion.div
              // Reached with the keyboard while the photo still covers it: bring it into view.
              onFocus={() => {
                if (scrollY.get() < innerHeight) reveal(true)
              }}
              style={still ? undefined : { opacity: formOpacity, y: formY }}
              className="mt-[clamp(2rem,7svh,5rem)]"
            >
              {children}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
