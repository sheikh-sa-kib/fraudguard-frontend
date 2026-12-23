import { ArrowDown, ChevronDown, ExternalLink, Link2, Lock, Printer, Unlink } from 'lucide-react'
import { motion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'
import { formatDate } from '../lib/format'
import type { Report, Source } from '../lib/types'
import { Button } from './Button'
import { Cited, sourceAnchor } from './Cited'
import { TypeLabel } from './InputType'
import { MediaPreview } from './MediaPreview'
import { DemoTag, Title } from './PageHeader'
import { SaveButton } from './SaveButton'
import { useToast } from './Toast'
import { MEDIA_RESULTS, VerdictBadge, verdictStyle } from './Verdict'

const STANCE: Record<Source['stance'], string> = {
  supports: 'Supports the claim',
  disputes: 'Disputes the claim',
  context: 'Adds context',
}

const reveal: Variants = { hidden: { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0, transition: { duration: 0.26 } } }

function SourceItem({ source, n }: { source: Source; n: number }) {
  return (
    <li
      id={sourceAnchor(n)}
      tabIndex={-1}
      className="group relative flex scroll-mt-24 gap-4 px-3 py-5 transition-colors duration-300 focus:bg-lavender focus:outline-none"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-control bg-lavender font-bold text-violet tabular-nums group-focus:bg-white">{n}</span>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg" dir="auto">
          {source.url ? (
            <a href={source.url} target="_blank" rel="noopener noreferrer" className="hover:text-violet hover:underline hover:underline-offset-4">
              {source.title}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : (
            source.title
          )}
        </h3>
        <p className="text-sm text-muted">
          {source.publisher}, {source.publishedAt ? formatDate(source.publishedAt) : 'date not given'}
        </p>
        <p className="mt-1.5 max-w-prose">
          <strong className="font-semibold text-ink">{STANCE[source.stance]}.</strong> {source.note}
        </p>
      </div>
      {source.url ? (
        <ExternalLink size={20} className="mt-1 shrink-0 text-violet" aria-hidden />
      ) : (
        <span className="mt-1 flex shrink-0 items-start gap-1.5 text-sm font-medium text-muted">
          <Unlink size={18} aria-hidden /> <span className="max-sm:sr-only">No longer online</span>
        </span>
      )}
    </li>
  )
}

export function ReportView({ report, back, canSave }: { report: Report; back: ReactNode; canSave: boolean }) {
  const toast = useToast()
  const { icon: Icon, label, text, bg } = verdictStyle(report.verdict)
  const { media, mediaAssessment: assessment } = report

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/explore/${encodeURIComponent(report.id)}`)
      toast({ message: 'Public link copied' })
    } catch {
      toast({ message: 'Couldn’t copy the link. Copy it from the address bar.' })
    }
  }

  return (
    <article>
      <Title>{report.claim}</Title>
      <header>
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          {back}
          <div className="flex items-center gap-2">
            {canSave && <SaveButton reportId={report.id} saved={report.saved} title={report.claim} outlined />}
            <button
              type="button"
              aria-label="Print report"
              title="Print"
              onClick={() => window.print()}
              className="grid size-11 place-items-center rounded-control border border-line text-muted transition-colors hover:bg-lavender hover:text-violet"
            >
              <Printer size={20} aria-hidden />
            </button>
            {report.isPublic ? (
              <Button variant="secondary" onClick={copyLink}>
                <Link2 size={18} aria-hidden /> Copy link
              </Button>
            ) : (
              <span className="flex items-center gap-1.5 px-2 text-sm font-medium text-muted">
                <Lock size={16} aria-hidden /> Private
              </span>
            )}
          </div>
        </div>
        <h1 className="mt-4 max-w-4xl text-3xl wrap-anywhere md:text-4xl" dir="auto">
          {report.claim}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-muted">
          <TypeLabel type={report.input.type} />
          <span>Checked {formatDate(report.checkedAt)}</span>
          <DemoTag />
        </div>
      </header>

      <motion.div
        initial="hidden"
        animate="shown"
        transition={{ staggerChildren: 0.06 }}
        className="mt-7 grid items-start gap-6 lg:grid-cols-[56fr_44fr]"
      >
        <motion.section variants={reveal} aria-label="Verdict" className={`rounded-panel p-6 md:p-8 ${bg}`}>
          <p className={`flex items-center gap-3 text-3xl font-extrabold tracking-tight md:text-4xl ${text}`}>
            <motion.span
              variants={{ hidden: { scale: 0.7, opacity: 0 }, shown: { scale: 1, opacity: 1, transition: { duration: 0.3 } } }}
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/80"
            >
              <Icon size={30} aria-hidden />
            </motion.span>
            {label}
          </p>
          <p className="mt-4 max-w-prose text-lg text-ink">{report.summary}</p>
          {(report.correction || report.notEstablished) && (
            <motion.div variants={reveal} className="mt-6">
              <h2 className="text-xl">{report.correction ? 'What actually happened' : 'What we couldn’t establish'}</h2>
              <div className="mt-2 max-w-prose space-y-2 text-ink">
                {report.correction?.map((item) => (
                  <p key={item.text}>
                    <Cited {...item} />
                  </p>
                )) ?? <p>{report.notEstablished}</p>}
              </div>
            </motion.div>
          )}
          {report.sources.length > 0 && (
            <a href="#evidence" className="link no-print mt-5 inline-flex min-h-11 items-center gap-2">
              View evidence <ArrowDown size={18} aria-hidden />
            </a>
          )}
        </motion.section>

        <motion.section variants={reveal} aria-label="What was submitted" className="min-w-0">
          {media ? (
            <>
              <MediaPreview asset={media} />
              {media.transcript && (
                <blockquote className="mt-3 text-ink" dir="auto">
                  {media.transcript}
                </blockquote>
              )}
              {assessment && (
                <div className="mt-4">
                  <h2 className="text-lg">Media authenticity: {MEDIA_RESULTS[assessment.result] ?? 'Unknown result'}</h2>
                  <p className="mt-1">{assessment.summary}</p>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-panel border border-line p-6">
              <h2 className="text-lg">You submitted</h2>
              <p className="mt-2 whitespace-pre-wrap wrap-anywhere" dir="auto">
                {report.input.value}
              </p>
            </div>
          )}
        </motion.section>
      </motion.div>

      {report.findings.length > 0 && (
        <section className="mt-12" aria-labelledby="claims">
          <h2 id="claims" className="text-2xl">
            Claim by claim
          </h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {report.findings.map((finding) => (
              <li key={finding.id} className="grid gap-x-6 gap-y-2 py-4 md:grid-cols-[9rem_1fr]">
                <span>
                  <VerdictBadge verdict={finding.verdict} />
                </span>
                <div>
                  <h3 className="text-lg" dir="auto">
                    {finding.claim}
                  </h3>
                  <p>
                    <Cited {...finding.explanation} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="evidence" className="mt-12 scroll-mt-20" aria-labelledby="evidence-title">
        <h2 id="evidence-title" className="text-2xl">
          Sources and evidence
        </h2>
        {report.sources.length ? (
          <ol className="-mx-3 mt-1 divide-y divide-line">
            {report.sources.map((source, index) => (
              <SourceItem key={source.id} source={source} n={index + 1} />
            ))}
          </ol>
        ) : (
          <p className="mt-2">We didn’t find a source that addresses this claim.</p>
        )}
      </section>

      <details className="group mt-8 rounded-panel border border-line open:pb-6">
        <summary className="flex min-h-14 list-none items-center justify-between rounded-panel px-5 text-lg font-bold text-ink hover:bg-surface [&::-webkit-details-marker]:hidden">
          How we checked
          <ChevronDown size={20} className="transition-transform duration-200 ease-out group-open:rotate-180" aria-hidden />
        </summary>
        <div className="grid gap-8 px-5 pt-3 md:grid-cols-2">
          <div>
            <h3>Steps</h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5">
              {report.method.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div>
            <h3>Limitations</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {report.method.limitations.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </div>
          {!!assessment?.signals.length && (
            <div className="md:col-span-2">
              <h3>Media signals</h3>
              <dl className="mt-2 divide-y divide-line">
                {assessment.signals.map((signal) => (
                  <div key={signal.label} className="grid gap-x-6 py-2 sm:grid-cols-[12rem_1fr]">
                    <dt className="font-semibold text-ink">{signal.label}</dt>
                    <dd>{signal.finding}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </details>
    </article>
  )
}

export function ReportSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading report</span>
      <div className="skeleton h-10 w-2/3" />
      <div className="skeleton mt-3 h-5 w-48" />
      <div className="mt-7 grid gap-6 lg:grid-cols-[56fr_44fr]">
        <div className="skeleton h-80 rounded-panel" />
        <div className="skeleton aspect-video rounded-panel" />
      </div>
    </div>
  )
}
