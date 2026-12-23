import { ArrowRight } from 'lucide-react'
import { useInView, useScroll } from 'motion/react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { BRAND, IS_DEMO } from '../config'
import { t } from '../lib/i18n'
import { useMedia, usePinned, useStill } from '../lib/useMedia'
import { ButtonLink } from './Button'
import { Logo } from './Logo'
import { onScreen, RisingWords, Step, usePlayed } from './Scroll'

const LINKS = [
  { to: '/explore', label: 'Fact-checks', detail: 'Read what we checked, with every source.' },
  { to: '/how-it-works', label: 'How it works', detail: 'What each verdict means, and where checking falls short.' },
  { to: '/dashboard', label: 'Dashboard', detail: 'Your checks, saved reports and history.' },
]

const ROW = 'border-t border-ink/15 last:border-b'

function Row({ to, label, detail }: (typeof LINKS)[number]) {
  return (
    <Link to={to} className="group relative flex items-center justify-between gap-6 py-5 text-ink">
      {/* Draws across the rule above the link. */}
      <span aria-hidden className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-navy transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100" />
      <span>
        <span className="block text-2xl font-bold tracking-[-0.02em] transition-colors duration-200 group-hover:text-navy md:text-3xl">{t(label)}</span>
        <span className="mt-1 block text-body">{t(detail)}</span>
      </span>
      <ArrowRight size={28} className="shrink-0 transition duration-300 ease-out group-hover:translate-x-1.5 group-hover:text-navy" aria-hidden />
    </Link>
  )
}

/**
 * The end of every public page. On the home page it takes the whole screen and, where there is room, stays there
 * while scrolling brings in its links one by one. If scrolling stops, the rest arrive by themselves. Scrolling back up takes them away again, last one first.
 */
export function Closing({ full }: { full: boolean }) {
  const track = useRef<HTMLElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLElement>(null)
  const pinned = usePinned() && full
  const still = useStill()
  // On a very short screen the list may never fit, so it doesn't wait to be seen.
  const fits = useMedia('(min-height: 26rem)')

  const { scrollYProgress } = useScroll({ target: track, offset: ['start 0.6', 'end end'] })
  // Held still, the statement and the links share one timeline. Otherwise each plays when it has been reached.
  const listSeen = useInView(list, { amount: 0.85 })
  const introSeen = useInView(intro, { amount: 0.85 })
  const progress = usePlayed(
    1.2,
    // All there after a little over half of the scroll.
    () => (pinned ? Math.min(1, scrollYProgress.get() * 1.7) : Number(listSeen)),
    () => (pinned ? scrollYProgress.get() > 0 : onScreen(list.current)),
  )
  const ownWords = usePlayed(0.9, () => Number(introSeen), () => onScreen(intro.current))
  const words = pinned ? progress : ownWords

  const plain = still || !fits
  const statement = t('See the evidence. Judge for yourself.')
  const action = (
    <ButtonLink to="/checks/new" variant="sweep" className="min-h-14 px-5 text-lg sm:px-7">
      {t('Check something yourself')} <ArrowRight size={20} aria-hidden />
    </ButtonLink>
  )

  return (
    <footer ref={track} className={`no-print bg-white ${pinned ? 'h-[210vh]' : ''}`}>
      <div className={`flex flex-col ${full ? 'min-h-svh' : ''} ${pinned ? 'sticky top-0' : ''}`}>
        <div
          // Reached with the keyboard: show it all at once.
          onFocus={() => {
            if (pinned) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
            progress.set(1)
            ownWords.set(1)
          }}
          className="page grid w-full flex-1 content-center items-center gap-x-16 gap-y-12 py-14 max-lg:grid-cols-1 lg:grid-cols-[7fr_5fr]">
          <div ref={intro}>
            <p
              className={`leading-[1.02] font-extrabold tracking-[-0.045em] text-balance text-ink ${full ? 'text-[clamp(2.2rem,max(5.8vw,min(11.4vw,2.75rem)),7.5rem)]' : 'text-4xl md:text-6xl'}`}
            >
              {plain ? (
                statement
              ) : (
                <RisingWords progress={words} from={0.08} to={0.84}>
                  {statement}
                </RisingWords>
              )}
            </p>
            {plain ? <div className="mt-8">{action}</div> : <Step progress={words} from={0.76} length={0.2} className="mt-8">{action}</Step>}
          </div>
          <nav
            ref={list}
            aria-label={t('Footer')}
          >
            {LINKS.map((link, index) =>
              plain ? (
                <div key={link.to} className={ROW}>
                  <Row {...link} />
                </div>
              ) : (
                <Step key={link.to} progress={progress} from={0.08 + index * 0.32} length={0.24} className={ROW}>
                  <Row {...link} />
                </Step>
              ),
            )}
          </nav>
        </div>
        <div className="page flex w-full flex-wrap items-center justify-between gap-x-10 gap-y-4 pb-8 text-sm">
          <Logo />
          <p className="max-w-prose lg:text-right">
            {t('{brand} shows its evidence so you can judge for yourself. No automated check is always right.', { brand: BRAND.name })}
            {IS_DEMO && ` ${t('All fact-checks shown here are fictional samples.')}`}
          </p>
        </div>
      </div>
    </footer>
  )
}
