import { ArrowRight } from 'lucide-react'
import { motion, useInView, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { formatNumber } from '../lib/format'
import { t, written } from '../lib/i18n'
import { useReport } from '../lib/queries'
import type { CheckSummary } from '../lib/types'
import { usePinned, useStill } from '../lib/useMedia'
import { Claim } from './Claim'
import { FlowingWater } from './FlowingWater'
import { SourcePins } from './SourcePins'
import { VerdictBadge } from './Verdict'

const STEPS = [
  { title: 'Add what you saw', text: 'Paste a link, type the claim, or upload the photo, clip or PDF.' },
  { title: 'We look for evidence', text: 'We pull out the claim and compare it with official pages and dated news coverage.' },
  { title: 'Read the sources yourself', text: 'You get a verdict, what actually happened, and a link to every source we used.' },
]

const fade = (shown: boolean) => `transition-[opacity,translate] duration-600 ease-out ${shown ? '' : 'translate-y-5 opacity-0'}`

/** The sample as it stands at a step: shared, then its sources, then struck through with what we found. */
function Example({ check, step, className = '' }: { check: CheckSummary; step?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.4 })
  const still = useStill()
  // Without a step, it plays through once it is on screen.
  const at = step ?? (seen || still ? 2 : 0)
  const sources = useReport(check.reportId!, 'public').data?.sources.slice(0, 2) ?? []
  return (
    // It illustrates the steps beside it, so screen readers skip it.
    <div ref={ref} aria-hidden className={`text-white ${className}`}>
      {/* Room for two lines, filled from the bottom, so nothing below moves when the text changes length. */}
      <div className="flex flex-col justify-end md:min-h-36">
        <p className="font-medium text-white/85">{t('What people shared')}</p>
        <p className="mt-2 text-3xl leading-[1.15] font-extrabold tracking-[-0.03em] text-balance md:text-4xl xl:text-5xl">
          <Claim verdict={check.verdict} drawn={at === 2} light>
            {check.title}
          </Claim>
        </p>
      </div>
      {/* The line crosses the claim first, then the verdict and what we found follow. */}
      <div className="mt-5">
        <div className={fade(at === 2)} style={{ transitionDelay: at === 2 ? '1.7s' : undefined }}>
          {check.verdict && <VerdictBadge verdict={check.verdict} onPhoto />}
        </div>
        <p
          className={`mt-1 text-xl font-semibold md:text-2xl ${fade(at === 2)}`}
          style={{ transitionDelay: at === 2 ? '2.4s' : undefined }}
          {...written(check.found!)}
        >
          {check.found}
        </p>
      </div>
      <SourcePins sources={sources} shown={at > 0} className="mt-7" />
    </div>
  )
}

function Photo({ check, dark }: { check: CheckSummary; dark: boolean }) {
  const media = useReport(check.reportId!, 'public').data?.media
  const src = (media?.kind === 'image' ? media.src : media?.poster) ?? check.thumbnail
  const photo = 'absolute inset-0 size-full object-cover'
  return (
    <>
      <img src={src} alt="" className={photo} />
      {/* The fade is on the outside, so the filter is worked out once. */}
      <div className={`absolute inset-0 will-change-[opacity] transition-opacity duration-900 ease-out ${dark ? '' : 'opacity-0'}`}>
        <img src={src} alt="" className={`${photo} brightness-50 grayscale`} />
      </div>
      <FlowingWater src={src} dark={dark} />
    </>
  )
}

const intro = (link: string) => (
  <>
    <h2 id="how" className="text-4xl text-inherit xl:text-5xl">
      {t('How it works')}
    </h2>
    <Link to="/how-it-works" className={`mt-2 inline-flex min-h-11 items-center gap-2 ${link}`}>
      {t('Read the method and its limits')} <ArrowRight size={18} aria-hidden />
    </Link>
  </>
)

/** Fills the screen and stays there while the page scrolls through the steps. */
function Pinned({ check }: { check: CheckSummary }) {
  const track = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12])
  useMotionValueEvent(scrollYProgress, 'change', (progress) => setStep(Math.min(STEPS.length - 1, Math.floor(progress * STEPS.length))))

  return (
    <section ref={track} className="on-dark h-[400vh] bg-night" aria-labelledby="how">
      <div className="sticky top-0 h-dvh overflow-hidden">
        <motion.div style={{ scale }} className="absolute inset-0 will-change-transform">
          <Photo check={check} dark={step > 0} />
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-linear-to-r from-black/85 via-black/60 to-black/45" />
        <div className="page relative grid h-full grid-cols-2 items-center gap-12 text-white xl:gap-20">
          <div>
            {intro('font-semibold underline decoration-white/50 decoration-[1.5px] underline-offset-6 hover:decoration-white')}
            <ol className="relative mt-5">
              <span aria-hidden className="absolute inset-y-3 left-0 w-0.5 bg-white/25" />
              <motion.span aria-hidden style={{ scaleY: scrollYProgress }} className="absolute inset-y-3 left-0 w-0.5 origin-top bg-leaf" />
              {STEPS.map((item, index) => (
                <li key={item.title} data-active={index === step} className="py-3 pl-7 opacity-65 transition-opacity duration-500 data-[active=true]:opacity-100">
                  <h3 className="flex gap-4 text-2xl text-white">
                    <span className="text-leaf tabular-nums" aria-hidden>
                      {formatNumber(index + 1)}
                    </span>
                    {t(item.title)}
                  </h3>
                  <p className="mt-1 min-h-[2lh] max-w-[30rem]">{t(item.text)}</p>
                </li>
              ))}
            </ol>
          </div>
          <Example check={check} step={step} />
        </div>
      </div>
    </section>
  )
}

/** `check` is the sample the steps are shown on. */
export function HowSteps({ check }: { check?: CheckSummary }) {
  const pinned = usePinned()
  if (check && pinned) return <Pinned check={check} />
  return (
    <section aria-labelledby="how">
      <div className="page py-14">
        {intro('link')}
        <ol className="mt-5 border-b border-ink/15 md:grid md:grid-cols-3 md:gap-x-10 md:border-0">
          {STEPS.map((item, index) => (
            <li key={item.title} className="flex gap-5 border-t border-ink/15 py-6">
              <span className="text-3xl leading-none font-extrabold text-ok tabular-nums" aria-hidden>
                {formatNumber(index + 1)}
              </span>
              <div>
                <h3 className="text-xl">{t(item.title)}</h3>
                <p className="mt-1 max-w-prose">{t(item.text)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      {check && (
        <div className="relative flex min-h-[32rem] items-end overflow-hidden bg-night">
          <Photo check={check} dark />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
          <Example check={check} className="page relative py-10" />
        </div>
      )}
    </section>
  )
}
