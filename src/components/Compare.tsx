import { ArrowRight, ChevronsLeftRight } from 'lucide-react'
import { animate, motion, useScroll, useTransform, type AnimationPlaybackControls } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router'
import { formatNumber } from '../lib/format'
import { t, written } from '../lib/i18n'
import type { Source, Verdict } from '../lib/types'
import { useMedia, useStill } from '../lib/useMedia'
import { Claim } from './Claim'
import { SourcePins } from './SourcePins'
import { VerdictBadge } from './Verdict'

interface Props {
  /** The photo, or a still from the video. */
  image: string
  alt?: string
  shared: string
  found: string
  verdict?: Verdict
  sources?: Source[]
  /** Opens the full report. */
  href?: string
  /** Height classes for the photo. `--top` is the space above the text. */
  stage: string
  className?: string
}

const SIDE = 'absolute top-(--top) text-white [text-shadow:0_1px_16px_rgb(0_0_0/0.45)]'
const QUOTE = 'mt-1.5 max-[100rem]:min-h-[2lh] text-4xl leading-[1.15] font-extrabold tracking-[-0.03em] text-balance xl:text-5xl'

/**
 * Shows its content only right of the divider. The window slides one way and its content the other, so the browser
 * moves two finished pictures instead of painting the photo again for every step.
 */
function FoundSide({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`absolute inset-0 overflow-hidden will-change-transform print:will-change-auto ${className}`} style={{ transform: 'translateX(var(--x))' }}>
      <div className="absolute inset-0 will-change-transform print:will-change-auto" style={{ transform: 'translateX(calc(-1 * var(--x)))' }}>
        {children}
      </div>
    </div>
  )
}

/** What people shared against what the evidence shows, on one photo. */
export function Compare(props: Props) {
  const wide = useMedia('(min-width: 48rem)')
  return wide ? <Split {...props} /> : <Stacked {...props} />
}

/** For phones, where half a screen is too narrow for either side: the photo loses its colour on the way down to the findings. */
function Stacked({ image, alt = '', shared, found, verdict, href, stage, className = '' }: Props) {
  const still = useStill()
  const [failed, setFailed] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const shown = still || revealed

  // The photo starts as it was shared, then the findings come up.
  useEffect(() => {
    const timer = setTimeout(() => setRevealed(true), 900)
    return () => clearTimeout(timer)
  }, [])

  const photo = 'absolute inset-0 size-full object-cover object-[50%_45%]'
  const fade = `transition-opacity duration-1200 ease-out ${shown ? '' : 'opacity-0'}`
  const rise = `transition-[opacity,translate] duration-700 ease-out ${shown ? '' : 'translate-y-6 opacity-0'}`
  return (
    <div
      className={`on-dark relative isolate flex flex-col justify-between gap-[clamp(2rem,16svh,8rem)] overflow-hidden bg-night px-(--edge) pt-(--top) pb-(--bottom) text-white ${stage} ${className}`}
    >
      <div className="absolute inset-0 -z-10">
        {!failed && (
          <div className="absolute inset-x-0 top-0 h-[82%]">
            <img src={image} alt={alt} onError={() => setFailed(true)} className={photo} />
            <div className={`absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent_58%,black_84%)] ${fade}`}>
              <img src={image} alt="" className={`${photo} brightness-50 grayscale`} />
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-b from-black/80 via-black/40 via-28% to-transparent to-46%" />
        <div className={`absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-night from-30% via-night/75 via-60% to-transparent ${fade}`} />
      </div>
      <div className="[text-shadow:0_1px_16px_rgb(0_0_0/0.45)]">
        <p className="font-medium text-white/90">{t('What people shared')}</p>
        <p className="mt-1.5 text-4xl leading-[1.15] font-extrabold tracking-[-0.03em] text-balance wrap-anywhere">
          <Claim verdict={verdict} drawn={shown} light>
            {shared}
          </Claim>
        </p>
      </div>
      <div>
        <div className={rise} style={{ transitionDelay: '300ms' }}>
          <p className="flex flex-wrap items-center gap-x-4">
            <span className="font-medium text-white/90">{t('What we found')}</span>
            {verdict && <VerdictBadge verdict={verdict} onPhoto />}
          </p>
          <p className="mt-1.5 text-3xl leading-[1.15] font-extrabold tracking-[-0.03em] text-balance wrap-anywhere" {...written(found)}>
            {found}
          </p>
        </div>
        {href && (
          <div className={rise} style={{ transitionDelay: '550ms' }}>
            <Link
              to={href}
              className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-white/50 decoration-[1.5px] underline-offset-6"
            >
              {t('See the evidence')} <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

/** Both sides next to each other, with a divider to drag. */
function Split({ image, alt = '', shared, found, verdict, sources = [], href, stage, className = '' }: Props) {
  const still = useStill()
  const [failed, setFailed] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start start', 'end start'] })
  // The photo leaves the screen slower than its frame. Both copies move together so the divider still lines up.
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '12%'])
  const drift = still ? undefined : { y }
  const [split, setSplit] = useState(still ? 50 : 100)
  const intro = useRef<AnimationPlaybackControls>(null)

  // The photo starts as it was shared, then the findings slide in.
  useEffect(() => {
    if (still) return
    intro.current = animate(100, 50, { duration: 1.3, delay: 0.5, ease: [0.65, 0, 0.2, 1], onUpdate: setSplit })
    return () => intro.current?.stop()
  }, [still])

  const photo = 'absolute inset-x-0 -top-[14%] h-[114%] w-full will-change-transform object-cover object-[50%_45%]'
  return (
    <div
      ref={frame}
      className={`on-dark relative isolate overflow-hidden bg-night [--gap:3rem] ${stage} ${className}`}
      style={{ '--thumb': '3.5rem', '--x': `calc(var(--thumb) / 2 + (100% - var(--thumb)) * ${split / 100})` } as CSSProperties}
    >
      {!failed && <motion.img style={drift} src={image} alt={alt} onError={() => setFailed(true)} className={photo} />}
      <div aria-hidden className="absolute inset-0 bg-linear-to-b from-black/75 via-black/45 to-transparent to-75%" />
      <div className={`${SIDE} left-(--edge) right-[calc(50%+var(--gap))]`}>
        <p className="font-medium text-white/90">{t('What people shared')}</p>
        <p className={QUOTE} {...written(shared)}>
          {shared}
        </p>
      </div>

      <FoundSide>
        <div className="absolute inset-0 bg-night" />
        {/* The filter sits inside the part that moves, so it is worked out once and not on every frame. */}
        {!failed && (
          <motion.div style={drift} className="absolute inset-x-0 -top-[14%] h-[114%] will-change-transform">
            <img src={image} alt="" className="size-full object-cover object-[50%_45%] brightness-[.36] grayscale" />
          </motion.div>
        )}
        <SourcePins sources={sources.slice(0, 3)} className="absolute right-(--edge) bottom-9 left-[calc(50%+var(--gap))] [@media(max-height:33rem)]:hidden [&>li:nth-child(3)]:[@media(max-height:46rem)]:hidden" />
      </FoundSide>

      <input
        type="range"
        min={0}
        max={100}
        step="any"
        value={split}
        aria-label={t('Compare what people shared with what we found')}
        aria-valuetext={t('{n}% of our findings shown', { n: formatNumber(Math.round(100 - split)) })}
        onPointerDown={() => intro.current?.stop()}
        onKeyDown={(event) => {
          const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[event.key]
          if (!by) return
          event.preventDefault()
          intro.current?.stop()
          setSplit((value) => Math.max(0, Math.min(100, value + by)))
        }}
        onChange={(event) => setSplit(Number(event.target.value))}
        className="compare-range peer absolute inset-0 size-full outline-none"
      />
      {/* Above the slider so its link can be clicked, and clipped by the same divider. */}
      <FoundSide className="pointer-events-none">
        <div className={`${SIDE} right-(--edge) left-[calc(50%+var(--gap))]`}>
          <p className="flex flex-wrap items-center gap-x-4">
            <span className="font-medium text-white/90">{t('What we found')}</span>
            {verdict && <VerdictBadge verdict={verdict} onPhoto />}
          </p>
          <p className={QUOTE} {...written(found)}>
            {found}
          </p>
          {href && (
            <Link
              to={href}
              className="pointer-events-auto mt-2 inline-flex min-h-11 items-center gap-2 font-semibold whitespace-nowrap underline decoration-white/50 decoration-[1.5px] underline-offset-6 transition-colors hover:decoration-white"
            >
              {t('See the evidence')} <ArrowRight size={18} aria-hidden />
            </Link>
          )}
        </div>
      </FoundSide>
      <div
        aria-hidden
        className="no-print pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white *:peer-focus-visible:ring-4 *:peer-focus-visible:ring-leaf"
        style={{ left: 'var(--x)' }}
      >
        <span className="absolute top-[72%] left-1/2 grid size-13 -translate-1/2 place-items-center rounded-full bg-white text-ink">
          <ChevronsLeftRight size={24} />
        </span>
      </div>
    </div>
  )
}
