import { ArrowRight, Link2, Paperclip, MessageSquareText } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '../components/Button'
import { ContourLines } from '../components/ContourLines'
import { DemoTag } from '../components/PageHeader'
import { PublicCard, PublicGridSkeleton } from '../components/PublicCard'
import { ErrorState } from '../components/States'
import { SubmitFeedback } from '../components/SubmitFeedback'
import { VerdictBadge } from '../components/Verdict'
import { BRAND } from '../config'
import { useDraft } from '../lib/draft'
import { ACCEPT, detectType, fileError, linkError, parseLink, textError } from '../lib/input'
import { usePublicReports } from '../lib/queries'
import { useSubmit } from '../lib/useSubmit'

function HeroInput() {
  const { draft, update } = useDraft()
  const navigate = useNavigate()
  const state = useSubmit()
  const picker = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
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
    <div className="mx-auto mt-8 max-w-[50rem]">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          const problem = type === 'link' ? linkError(value) : textError(value)
          setError(problem)
          if (!problem) state.submit({ type, value: type === 'link' ? parseLink(value)! : value.trim(), options: ['claim'] })
        }}
        className="flex items-center gap-2 rounded-2xl bg-white p-2 pl-4 max-sm:gap-1 focus-within:ring-4 focus-within:ring-[#A974F5]"
      >
        <TypeIcon size={22} className="shrink-0 text-muted max-sm:hidden" aria-hidden />
        <label htmlFor="hero-input" className="sr-only">
          Link or claim to check
        </label>
        <input
          id="hero-input"
          value={value}
          dir="auto"
          autoComplete="off"
          onChange={(event) => change(event.target.value)}
          placeholder="Paste a link or type a claim"
          aria-invalid={!!error}
          aria-describedby={error ? 'hero-error' : undefined}
          className="min-h-12 min-w-0 flex-1 bg-transparent text-base text-ink sm:text-lg outline-none placeholder:text-muted sm:px-2"
        />
        <button
          type="button"
          onClick={() => picker.current?.click()}
          aria-label="Upload an image, video, audio file or PDF"
          title="Upload an image, video, audio file or PDF"
          className="grid size-12 shrink-0 place-items-center rounded-control text-violet transition duration-150 ease-out hover:bg-lavender active:scale-95"
        >
          <Paperclip size={22} aria-hidden />
        </button>
        <Button type="submit" busy={state.busy} className="min-h-12 sm:px-7">
          Verify {!state.busy && <ArrowRight size={18} className="max-sm:hidden" aria-hidden />}
        </Button>
        <input
          ref={picker}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-label="Choose a file to check"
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
        <p id="hero-error" role="alert" className="mt-3 rounded-control bg-white px-4 py-2.5 text-left text-sm font-medium text-bad">
          {error}
        </p>
      )}
      <SubmitFeedback state={state} />
      <div className="mt-3 flex min-h-11 flex-wrap items-center justify-center gap-x-6 text-[#e6dbf6]">
        {value.trim() && (
          <p className="text-sm">
            Checking this as {type === 'link' ? 'a link' : 'text'}.{' '}
            {(type === 'link' || parseLink(value)) && (
              <button
                type="button"
                onClick={() => setOverride(type === 'link' ? 'text' : 'link')}
                className="min-h-11 font-semibold text-white underline underline-offset-4"
              >
                Use {type === 'link' ? 'text' : 'link'} instead
              </button>
            )}
          </p>
        )}
      </div>
    </div>
  )
}

const STEPS = [
  { title: 'Add what you saw', text: 'Paste a link, type the claim, or upload the photo, clip or PDF.' },
  { title: 'We look for evidence', text: 'We pull out the claim and compare it with official pages and dated news coverage.' },
  { title: 'Read the sources yourself', text: 'You get a verdict, what actually happened, and a link to every source we used.' },
]

export default function Home() {
  const reports = usePublicReports()
  return (
    <>
      <title>{`${BRAND.name} | Check before you share`}</title>
      <section className="on-dark relative overflow-hidden bg-aubergine text-center text-white">
        <ContourLines side="left" />
        <ContourLines side="right" />
        <div className="page relative pt-12 pb-9 md:pt-16 md:pb-12">
          <h1 className="font-serif text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.03em] text-white sm:text-6xl lg:text-[4.75rem]">
            Check before you share.
          </h1>
          <HeroInput />
        </div>
      </section>

      <section className="page py-12 md:py-14" aria-labelledby="latest">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 id="latest" className="text-3xl">
              Latest fact-checks
            </h2>
            <DemoTag />
          </div>
          <Link to="/explore" className="link flex min-h-11 items-center gap-2">
            Explore all <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        {reports.isPending && <PublicGridSkeleton />}
        {reports.isError && <ErrorState error={reports.error} onRetry={() => void reports.refetch()} />}
        {reports.data && (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {reports.data.slice(0, 4).map((check, index) => (
              // The fourth card fills the two-column layout only.
              <div key={check.id} className={index === 3 ? 'max-sm:hidden lg:hidden' : ''}>
                <PublicCard check={check} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-lavender" aria-labelledby="two-answers">
        <div className="page grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 id="two-answers" className="text-3xl md:text-4xl">
              A real video can still tell a false story
            </h2>
            <p className="mt-4 max-w-prose text-lg">
              So we answer two questions separately: is the claim true, and has the media been faked? Mixing them into one score hides the part that
              matters.
            </p>
            <Link to="/explore/tram" className="link mt-4 inline-flex min-h-11 items-center gap-2">
              See the full sample report <ArrowRight size={18} aria-hidden />
            </Link>
          </div>
          <figure className="overflow-hidden rounded-panel bg-white">
            <img src="/demo/tram.webp" alt="Green and white tram on a cobbled street" loading="lazy" className="aspect-[2/1] w-full object-cover" />
            <figcaption className="divide-y divide-line px-5 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                <p>
                  <strong className="block text-ink">Is the claim true?</strong> The free rides were for one day in 2024.
                </p>
                <VerdictBadge verdict="misleading" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
                <p>
                  <strong className="block text-ink">Is the video faked?</strong> Too compressed to say.
                </p>
                <VerdictBadge verdict="inconclusive" />
              </div>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="page grid gap-8 py-14 md:py-20 lg:grid-cols-[1fr_2fr]" aria-labelledby="how">
        <div>
          <h2 id="how" className="text-3xl">
            How it works
          </h2>
          <Link to="/how-it-works" className="link mt-3 inline-flex min-h-11 items-center gap-2">
            Read the method and its limits <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <ol className="divide-y divide-line border-y border-line">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-5 py-6">
              <span className="font-serif text-4xl leading-none font-semibold text-violet tabular-nums" aria-hidden>
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl">{step.title}</h3>
                <p className="mt-1 max-w-prose">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
