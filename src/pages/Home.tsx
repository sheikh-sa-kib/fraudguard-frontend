import { ArrowRight, Link2, Paperclip, MessageSquareText } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '../components/Button'
import { CheckScreen } from '../components/CheckScreen'
import { Compare } from '../components/Compare'
import { HowSteps } from '../components/HowSteps'
import { DemoTag } from '../components/PageHeader'
import { PhotoStrip } from '../components/PublicChecks'
import { ErrorState } from '../components/States'
import { HeroSkeleton, Loading, StripSkeleton } from '../components/Skeletons'
import { HERO_STAGE } from '../components/stages'
import { SubmitFeedback } from '../components/SubmitFeedback'
import { TwoAnswers } from '../components/TwoAnswers'
import { BRAND } from '../config'
import { useDraft } from '../lib/draft'
import { ACCEPT, detectType, fileError, linkError, parseLink, textError } from '../lib/input'
import { usePublicReports, useReport } from '../lib/queries'
import type { CheckSummary } from '../lib/types'
import { useSubmit } from '../lib/useSubmit'
import { t } from '../lib/i18n'
import { useMessage } from '../lib/useLanguage'

function HeroInput() {
  const { draft, update } = useDraft()
  const navigate = useNavigate()
  const state = useSubmit()
  const picker = useRef<HTMLInputElement>(null)
  const [error, setError] = useMessage()
  const [value, setValue] = useState(draft.mode === 'text' ? draft.text : draft.link)
  const [override, setOverride] = useState<'link' | 'text' | null>(null)

  const type = override ?? detectType(value)
  const TypeIcon = type === 'link' ? Link2 : MessageSquareText

  const change = (next: string) => {
    setValue(next)
    setError(null)
    setOverride(null)
    if (state.errorMessage) state.reset()
    update(detectType(next) === 'link' ? { mode: 'link', link: next } : { mode: 'text', text: next })
  }

  return (
    <div className="min-w-0">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          const problem = type === 'link' ? linkError(value) : textError(value)
          setError(problem)
          if (!problem) state.submit({ type, value: type === 'link' ? parseLink(value)! : value.trim(), options: ['claim'] })
        }}
        className="input-line relative flex items-center gap-2 max-sm:flex-wrap max-sm:pb-4 max-sm:after:hidden"
      >
        <TypeIcon size={26} className="shrink-0 text-navy max-sm:hidden" aria-hidden />
        <label htmlFor="hero-input" className="sr-only">
          {t('Link or claim to check')}
        </label>
        <input
          id="hero-input"
          value={value}
          dir="auto"
          autoComplete="off"
          onChange={(event) => change(event.target.value)}
          placeholder={t('Paste a link or type a claim')}
          aria-invalid={!!error}
          aria-describedby={error ? 'hero-error' : undefined}
          className="min-h-18 min-w-0 flex-1 bg-transparent text-xl max-sm:mb-2 max-sm:basis-full max-sm:border-b-3 max-sm:border-navy font-medium text-ink outline-none placeholder:text-ink/75 sm:px-2 sm:text-2xl xl:text-3xl"
        />
        <button
          type="button"
          onClick={() => picker.current?.click()}
          aria-label={t('Upload an image, video, audio file or PDF')}
          title={t('Upload an image, video, audio file or PDF')}
          className="grid size-12 shrink-0 place-items-center rounded-control text-ink max-sm:size-14 max-sm:border-2 max-sm:border-navy max-sm:text-navy transition duration-150 ease-out hover:bg-ink/10 active:scale-95"
        >
          <Paperclip size={22} aria-hidden />
        </button>
        <Button type="submit" variant="sweep" busy={state.busy} className="min-h-14 text-lg max-sm:flex-1 sm:min-h-12 sm:min-w-44">
          {t('Verify')} {!state.busy && <ArrowRight size={18} aria-hidden />}
        </Button>
        <input
          ref={picker}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-label={t('Choose a file to check')}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            const problem = fileError(file)
            setError(problem)
            if (problem) return
            update({ mode: 'upload', file, sampleId: undefined })
            void navigate('/checks/new')
          }}
        />
      </form>
      {error && (
        <p id="hero-error" role="alert" className="mt-3 font-semibold text-bad">
          {error}
        </p>
      )}
      <SubmitFeedback state={state} />
        {value.trim() && (
          <p className="mt-1 text-sm font-medium text-ink">
            {type === 'link' ? t('Checking this as a link.') : t('Checking this as text.')}{' '}
            {(type === 'link' || parseLink(value)) && (
              <button
                type="button"
                onClick={() => setOverride(type === 'link' ? 'text' : 'link')}
                className="min-h-11 font-semibold underline underline-offset-4"
              >
                {type === 'link' ? t('Use text instead') : t('Use link instead')}
              </button>
            )}
          </p>
        )}
    </div>
  )
}

/** A checked photo or clip whose story didn't hold up shows the idea best. */
const pickFeatured = (checks: CheckSummary[] = []) => checks.find((check) => check.thumbnail && check.found && check.verdict !== 'verified')

function Featured({ check }: { check: CheckSummary }) {
  const report = useReport(check.reportId!, 'public')
  const media = report.data?.media
  return (
    <Compare
      // The thumbnail shows until the full-size file is known.
      image={(media?.kind === 'image' ? media.src : media?.poster) ?? check.thumbnail!}
      alt={check.thumbnailAlt}
      shared={check.title}
      found={check.found!}
      verdict={check.verdict}
      sources={report.data?.sources}
      href={`/explore/${check.reportId}`}
      stage={HERO_STAGE}
    />
  )
}

export default function Home() {
  const reports = usePublicReports()
  const featured = pickFeatured(reports.data)
  return (
    <>
      <title>{`${BRAND.name} | ${t('Check before you share')}`}</title>
      <CheckScreen
        hero={
          featured ? (
            <Featured check={featured} />
          ) : (
            <div className={`bg-night ${HERO_STAGE}`}>
              {reports.isPending && (
                <Loading label={t('Loading fact-checks')}>
                  <HeroSkeleton stage={HERO_STAGE} />
                </Loading>
              )}
            </div>
          )
        }
      >
        <HeroInput />
      </CheckScreen>

      <section aria-labelledby="latest">
        <div className="page flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pt-16 pb-8 md:pt-24">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            <h2 id="latest" className="text-4xl md:text-5xl">
              {t('Latest fact-checks')}
            </h2>
            <DemoTag />
          </div>
          <Link to="/explore" className="link flex min-h-11 items-center gap-2">
            {t('Explore all')} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        {reports.isPending && (
          <Loading label={t('Loading fact-checks')}>
            <StripSkeleton />
          </Loading>
        )}
        {reports.isError && <ErrorState error={reports.error} onRetry={() => void reports.refetch()} />}
        {reports.data && <PhotoStrip checks={reports.data.filter((check) => check !== featured && check.thumbnail).slice(0, 3)} />}
      </section>

      <TwoAnswers />

      <HowSteps check={pickFeatured(reports.data?.filter((check) => check !== featured))} />
    </>
  )
}
