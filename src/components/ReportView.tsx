import { ArrowDown, ChevronDown, ExternalLink, Link2, Lock, Printer, Unlink } from 'lucide-react'
import { motion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'
import { formatDate, formatNumber } from '../lib/format'
import type { Report, Source } from '../lib/types'
import { Button } from './Button'
import { Cited, sourceAnchor } from './Cited'
import { Claim } from './Claim'
import { Compare } from './Compare'
import { TypeLabel } from './InputType'
import { MediaPreview } from './MediaPreview'
import { DemoTag, Title } from './PageHeader'
import { SaveButton } from './SaveButton'
import { REPORT_STAGE } from './stages'
import { useToast } from './Toast'
import { MEDIA_RESULTS, VerdictBadge, verdictStyle } from './Verdict'
import { t, written } from '../lib/i18n'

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
      className="group relative flex scroll-mt-24 gap-5 py-6 transition-colors duration-300 focus:bg-tint focus:outline-none"
    >
      <span className="w-9 shrink-0 text-3xl leading-tight font-extrabold text-ok tabular-nums">{formatNumber(n)}</span>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg" {...written(source.title)}>
          {source.url ? (
            <a href={source.url} target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline hover:underline-offset-4">
              {source.title}
              <span className="sr-only"> {t('(opens in a new tab)')}</span>
            </a>
          ) : (
            source.title
          )}
        </h3>
        <p className="text-sm text-muted">
          {source.publisher}, {source.publishedAt ? formatDate(source.publishedAt) : t('date not given')}
        </p>
        <p className="mt-1.5 max-w-prose">
          <strong className="font-semibold text-ink">{t(STANCE[source.stance])}
            {t('.')}
          </strong> {source.note}
        </p>
      </div>
      {source.url ? (
        <ExternalLink size={20} className="mt-1 shrink-0 text-brand" aria-hidden />
      ) : (
        <span className="mt-1 flex shrink-0 items-start gap-1.5 text-sm font-medium text-muted">
          <Unlink size={18} aria-hidden /> <span className="max-sm:sr-only">{t('No longer online')}</span>
        </span>
      )}
    </li>
  )
}

export function ReportView({ report, back, canSave }: { report: Report; back: ReactNode; canSave: boolean }) {
  const toast = useToast()
  const { icon: Icon, label, text } = verdictStyle(report.verdict)
  const { media, mediaAssessment: assessment } = report
  const still = media?.kind === 'image' ? media.src : media?.poster

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/explore/${encodeURIComponent(report.id)}`)
      toast({ message: t('Public link copied') })
    } catch {
      toast({ message: t('Couldn’t copy the link. Copy it from the address bar.') })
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
              aria-label={t('Print report')}
              title={t('Print')}
              onClick={() => window.print()}
              className="grid size-11 place-items-center rounded-control border border-line text-muted transition-colors hover:bg-tint hover:text-brand"
            >
              <Printer size={20} aria-hidden />
            </button>
            {report.isPublic ? (
              <Button variant="secondary" onClick={copyLink}>
                <Link2 size={18} aria-hidden /> {t('Copy link')}
              </Button>
            ) : (
              <span className="flex items-center gap-1.5 px-2 text-sm font-medium text-muted">
                <Lock size={16} aria-hidden /> {t('Private')}
              </span>
            )}
          </div>
        </div>
        <h1 className="mt-6 max-w-5xl text-4xl wrap-anywhere md:text-5xl">
          <Claim verdict={report.verdict}>{report.claim}</Claim>
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-muted">
          <TypeLabel type={report.input.type} />
          <span>{t('Checked {date}', { date: formatDate(report.checkedAt) })}</span>
          <DemoTag />
        </div>
      </header>

      {report.found && still && (
        <Compare
          className="mt-7"
          image={still}
          alt={media?.alt}
          shared={report.claim}
          found={report.found}
          verdict={report.verdict}
          sources={report.sources}
          stage={REPORT_STAGE}
        />
      )}

      <motion.div
        initial="hidden"
        animate="shown"
        transition={{ staggerChildren: 0.06 }}
        className="mt-12 grid items-start gap-x-14 gap-y-10 lg:grid-cols-[56fr_44fr]"
      >
        <motion.section variants={reveal} aria-label={t('Verdict')} >
          <p className={`flex items-center gap-3 text-5xl leading-none font-extrabold tracking-[-0.04em] md:text-6xl ${text}`}>
            <motion.span
              variants={{ hidden: { scale: 0.7, opacity: 0 }, shown: { scale: 1, opacity: 1, transition: { duration: 0.3 } } }}
              className="shrink-0"
            >
              <Icon className="size-[0.8em]" strokeWidth={2.5} aria-hidden />
            </motion.span>
            {label}
          </p>
          {report.found && !still && <p className="mt-5 text-2xl leading-tight font-bold tracking-tight text-ink">{report.found}</p>}
          <p className="mt-6 max-w-prose text-xl leading-relaxed text-ink">{report.summary}</p>
          {(report.correction || report.notEstablished) && (
            <motion.div variants={reveal} className="mt-6">
              <h2 className="text-xl">{report.correction ? t('What actually happened') : t('What we couldn’t establish')}</h2>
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
              {t('View evidence')} <ArrowDown size={18} aria-hidden />
            </a>
          )}
        </motion.section>

        <motion.section variants={reveal} aria-label={t('What was submitted')} className="min-w-0">
          {media ? (
            <>
              <MediaPreview asset={media} />
              {media.transcript && (
                <blockquote className="mt-3 text-ink" {...written(media.transcript)}>
                  {media.transcript}
                </blockquote>
              )}
              {assessment && (
                <div className="mt-4">
                  <h2 className="text-lg">{t('Media authenticity: {result}', { result: t(MEDIA_RESULTS[assessment.result] ?? 'Unknown result') })}</h2>
                  <p className="mt-1">{assessment.summary}</p>
                </div>
              )}
            </>
          ) : (
            <div className="border-t-2 border-ink pt-5">
              <h2 className="text-lg">{t('You submitted')}</h2>
              <p className="mt-2 text-xl leading-relaxed whitespace-pre-wrap wrap-anywhere text-ink" {...written(report.input.value)}>
                {report.input.value}
              </p>
            </div>
          )}
        </motion.section>
      </motion.div>

      {report.findings.length > 0 && (
        <section className="mt-20" aria-labelledby="claims">
          <h2 id="claims" className="text-3xl md:text-4xl">
            {t('Claim by claim')}
          </h2>
          <ul className="mt-6 divide-y divide-ink/15 border-y border-ink/15">
            {report.findings.map((finding) => (
              <li key={finding.id} className="grid gap-x-6 gap-y-2 py-4 md:grid-cols-[9rem_1fr]">
                <span>
                  <VerdictBadge verdict={finding.verdict} />
                </span>
                <div>
                  <h3 className="text-lg" {...written(finding.claim)}>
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

      <section id="evidence" className="mt-20 scroll-mt-20" aria-labelledby="evidence-title">
        <h2 id="evidence-title" className="text-3xl md:text-4xl">
          {t('Sources and evidence')}
        </h2>
        {report.sources.length ? (
          <ol className="mt-6 divide-y divide-ink/15 border-t border-ink/15">
            {report.sources.map((source, index) => (
              <SourceItem key={source.id} source={source} n={index + 1} />
            ))}
          </ol>
        ) : (
          <p className="mt-2">{t('We didn’t find a source that addresses this claim.')}</p>
        )}
      </section>

      <details className="group border-y border-ink/15 open:pb-8">
        <summary className="flex min-h-18 list-none items-center justify-between text-2xl font-bold tracking-[-0.02em] text-ink [&::-webkit-details-marker]:hidden">
          {t('How we checked')}
          <ChevronDown size={20} className="transition-transform duration-200 ease-out group-open:rotate-180" aria-hidden />
        </summary>
        <div className="grid gap-8 pt-3 md:grid-cols-2">
          <div>
            <h3>{t('Steps')}</h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5">
              {report.method.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div>
            <h3>{t('Limitations')}</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              {report.method.limitations.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </div>
          {!!assessment?.signals.length && (
            <div className="md:col-span-2">
              <h3>{t('Media signals')}</h3>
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
