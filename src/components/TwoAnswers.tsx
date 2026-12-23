import { ArrowRight } from 'lucide-react'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { t } from '../lib/i18n'
import { usePinned } from '../lib/useMedia'
import { ReadAlong, Rise, Step, usePlayed } from './Scroll'
import { VerdictBadge } from './Verdict'

const ANSWERS = [
  { question: 'Does the waterfall flow uphill?', answer: 'No. Strong wind lifts the spray.', verdict: 'false' },
  { question: 'Is the photo faked?', answer: 'We found no strong signs of AI or editing.', verdict: 'no strong signs' },
]

const Heading = () => (
  <h2 id="two-answers" className="text-4xl md:text-5xl xl:text-6xl">
    {t('A real photo can still tell a false story')}
  </h2>
)

const statement = () =>
  t('So we answer two questions separately: is the claim true, and has the media been faked? Mixing them into one score hides the part that matters.')
const STATEMENT = 'mt-7 min-h-[4lh] max-w-[38rem] text-xl leading-relaxed font-medium text-ink md:text-2xl'

const Report = () => (
  <Link to="/explore/waterfall" className="link inline-flex min-h-11 items-center gap-2">
    {t('See the full sample report')} <ArrowRight size={18} aria-hidden />
  </Link>
)

function RuleAcross({ progress, from }: { progress: MotionValue<number>; from: number }) {
  const scaleX = useTransform(progress, [from, from + 0.1], [0, 1])
  return <motion.div aria-hidden style={{ scaleX }} className="h-px origin-left bg-ink/25" />
}

/** Stays on screen while the page scrolls: the text is read on the left while the answers arrive on the right. */
function Pinned() {
  const track = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 0.6', 'end end'] })
  const progress = usePlayed(1.5, () => Math.min(1, scrollYProgress.get() * 1.7))
  return (
    <section ref={track} aria-labelledby="two-answers" className="h-[240vh]">
      <div className="sticky top-0 flex h-dvh items-center">
        <div className="page grid w-full grid-cols-[7fr_5fr] items-center gap-x-16">
          <div>
            <Heading />
            <ReadAlong progress={progress} until={0.9} className={STATEMENT}>
              {statement()}
            </ReadAlong>
          </div>
          <div
            // Reached with the keyboard before it has appeared: move on to where it has.
            onFocus={() => {
              const end = track.current!.offsetTop + track.current!.offsetHeight - innerHeight
              if (scrollY < end) window.scrollTo({ top: end, behavior: 'instant' })
            }}
          >
            <dl>
              {ANSWERS.map(({ question, answer, verdict }, index) => {
                const from = 0.02 + index * 0.42
                return (
                  <div key={question}>
                    <RuleAcross progress={progress} from={from} />
                    <div className="py-6">
                      <dt className="text-2xl font-bold tracking-[-0.02em] text-ink">
                        <Step progress={progress} from={from + 0.03}>
                          {t(question)}
                        </Step>
                      </dt>
                      <dd className="mt-1 text-lg">
                        <Step progress={progress} from={from + 0.15}>
                          {t(answer)}
                        </Step>
                      </dd>
                      <dd className="mt-2">
                        <Step progress={progress} from={from + 0.27}>
                          <VerdictBadge verdict={verdict} />
                        </Step>
                      </dd>
                    </div>
                  </div>
                )
              })}
            </dl>
            <RuleAcross progress={progress} from={0.84} />
            <Step progress={progress} from={0.86} className="mt-4">
              <Report />
            </Step>
          </div>
        </div>
      </div>
    </section>
  )
}

export function TwoAnswers() {
  if (usePinned()) return <Pinned />
  return (
    <section className="page grid gap-x-16 gap-y-10 py-20 md:py-32 lg:grid-cols-[7fr_5fr]" aria-labelledby="two-answers">
      <div>
        <Heading />
        <ReadAlong className={STATEMENT}>{statement()}</ReadAlong>
      </div>
      <div className="self-end">
        <dl className="border-b border-ink/15">
          {ANSWERS.map(({ question, answer, verdict }, index) => (
            <Rise key={question} order={index * 4} className="border-t border-ink/15 py-6">
              <dt className="text-2xl font-bold tracking-[-0.02em] text-ink">{t(question)}</dt>
              <dd className="mt-1 text-lg">{t(answer)}</dd>
              <dd className="mt-2">
                <VerdictBadge verdict={verdict} />
              </dd>
            </Rise>
          ))}
        </dl>
        <div className="mt-4">
          <Report />
        </div>
      </div>
    </section>
  )
}
